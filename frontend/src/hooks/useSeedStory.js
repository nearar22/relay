import { useCallback, useRef, useState } from 'react';
import { makeWalletClient, CONTRACT_ADDRESS, fetchStats } from '../lib/contract.js';
import { pollUntilDecided } from '../lib/tx.js';

const INITIAL = { phase: 'idle', liveStatus: '', error: null, hash: null };

function friendlyError(e) {
  const s = String(e);
  if (/user rejected|denied/i.test(s)) return 'You declined the signature request.';
  if (/LackOfFundForMaxFee|insufficient/i.test(s))
    return 'Wallet balance is below the write fee reserve. Claim test GEN and retry.';
  if (/already been seeded/i.test(s)) return 'The story has already been seeded.';
  if (/rate limit|429/i.test(s)) return 'The network is busy. Wait a moment and retry.';
  return 'The story could not be seeded. Please retry.';
}

// seed_story is deterministic and fast, but the SDK can still throw on the
// receipt while the tx is live, so success is confirmed by the story becoming
// seeded rather than by the writeContract return alone.
export function useSeedStory(onConfirmed, lifecycle = {}) {
  const { onStart, onSettle } = lifecycle;
  const [state, setState] = useState(INITIAL);
  const busy = useRef(false);

  const reset = useCallback(() => {
    busy.current = false;
    setState(INITIAL);
  }, []);

  const seed = useCallback(
    async (account, { title, opening }) => {
      if (busy.current) return false;
      busy.current = true;
      onStart?.();
      setState({ ...INITIAL, phase: 'wallet' });

      const client = makeWalletClient(account);
      let hash = null;
      try {
        hash = await client.writeContract({
          address: CONTRACT_ADDRESS,
          functionName: 'seed_story',
          args: [title, opening],
          value: 0n,
        });
      } catch (e) {
        if (/user rejected|denied|LackOfFundForMaxFee|insufficient|already been seeded/i.test(String(e))) {
          setState((s) => ({ ...s, phase: 'error', error: friendlyError(e) }));
          busy.current = false;
          onSettle?.();
          return false;
        }
        // Non-fatal: tx may still be live, fall through to state polling.
      }

      setState((s) => ({ ...s, phase: 'submitting', hash }));

      if (hash) {
        await pollUntilDecided(
          client,
          hash,
          (liveStatus) => setState((s) => ({ ...s, liveStatus })),
          { tries: 60, intervalMs: 5000 }
        );
      }

      for (let i = 0; i < 60; i++) {
        try {
          const stats = await fetchStats();
          if (stats.seeded) {
            setState((s) => ({ ...s, phase: 'confirmed' }));
            onConfirmed?.();
            busy.current = false;
            onSettle?.();
            return true;
          }
        } catch {
          /* keep polling */
        }
        await new Promise((r) => setTimeout(r, 5000));
      }

      setState((s) => ({
        ...s,
        phase: 'error',
        error: 'The story did not settle in time. It may still appear shortly.',
      }));
      busy.current = false;
      onSettle?.();
      return false;
    },
    [onConfirmed, onStart, onSettle]
  );

  return { state, seed, reset };
}
