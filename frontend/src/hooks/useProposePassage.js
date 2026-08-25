import { useCallback, useRef, useState } from 'react';
import {
  makeWalletClient,
  CONTRACT_ADDRESS,
  fetchStats,
  fetchStory,
  fetchRejected,
} from '../lib/contract.js';
import { pollUntilDecided } from '../lib/tx.js';

const INITIAL = {
  phase: 'idle', // idle | wallet | submitting | examining | canon | rejected | error
  liveStatus: '',
  error: null,
  hash: null,
  passage: null, // the accepted canonical passage
  attempt: null, // the rejected attempt
};

function friendlyError(e) {
  const s = String(e);
  if (/user rejected|denied/i.test(s)) return 'You declined the signature request.';
  if (/LackOfFundForMaxFee|insufficient/i.test(s))
    return 'Wallet balance is below the write fee reserve. Claim test GEN and retry.';
  if (/not been seeded/i.test(s)) return 'The story has not been seeded yet.';
  if (/at least 40/i.test(s)) return 'A passage must be at least 40 characters.';
  if (/Head changed/i.test(s)) return 'The story advanced. Refresh and review the new head before retrying.';
  if (/rate limit|429/i.test(s)) return 'The network is busy. Wait a moment and retry.';
  return 'The passage could not be proposed. Please retry.';
}

// propose_passage is the AI consensus write. It can take 1 to 5 minutes. The
// writeContract return is NOT trusted. Instead we record a baseline of the
// stats and poll: when attempts rises, we compare story length and rejected
// count against the baseline to learn whether the passage was ruled CANON
// (joined the chain) or STRAINED / BROKEN (clipped to the rejected margin).
export function useProposePassage(onSettled, lifecycle = {}) {
  const { onStart, onSettle } = lifecycle;
  const [state, setState] = useState(INITIAL);
  const busy = useRef(false);

  const reset = useCallback(() => {
    busy.current = false;
    setState(INITIAL);
  }, []);

  const propose = useCallback(
    async (account, expectedHeadId, passage) => {
      if (busy.current) return false;
      busy.current = true;
      onStart?.();
      setState({ ...INITIAL, phase: 'wallet' });

      // Baseline counts before the write.
      let base = { canon: 0, attempts: 0, rejected: 0 };
      try {
        base = await fetchStats();
      } catch {
        /* default baseline */
      }

      const client = makeWalletClient(account);
      let hash = null;
      try {
        hash = await client.writeContract({
          address: CONTRACT_ADDRESS,
          functionName: 'propose_passage',
          args: [expectedHeadId, passage],
          value: 0n,
        });
      } catch (e) {
        if (/user rejected|denied|LackOfFundForMaxFee|insufficient|not seeded|at least 40|Head changed|already submitted/i.test(String(e))) {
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
          (liveStatus) => setState((s) => ({ ...s, liveStatus, phase: 'examining' })),
          { tries: 80, intervalMs: 6000 }
        );
      }

      // Poll state for up to ~7 minutes. The editor is reading the passage.
      setState((s) => ({ ...s, phase: 'examining' }));
      for (let i = 0; i < 70; i++) {
        try {
          const stats = await fetchStats();
          if (stats.attempts > base.attempts) {
            if (stats.canon > base.canon) {
              // CANON: the freshly appended head is the new passage.
              const chain = await fetchStory();
              const newest = chain[chain.length - 1] || null;
              setState((s) => ({ ...s, phase: 'canon', passage: newest }));
              onSettled?.('canon', newest);
              busy.current = false;
              onSettle?.();
              return true;
            }
            if (stats.rejected > base.rejected) {
              // STRAINED / BROKEN: newest rejected attempt is first in the list.
              const rej = await fetchRejected();
              const newest = rej[0] || null;
              setState((s) => ({ ...s, phase: 'rejected', attempt: newest }));
              onSettled?.('rejected', newest);
              busy.current = false;
              onSettle?.();
              return true;
            }
          }
        } catch {
          /* keep polling */
        }
        await new Promise((r) => setTimeout(r, 6000));
      }

      setState((s) => ({
        ...s,
        phase: 'error',
        error: 'The editor did not return a ruling in time. The result may still appear shortly.',
      }));
      busy.current = false;
      onSettle?.();
      return false;
    },
    [onSettled, onStart, onSettle]
  );

  return { state, propose, reset };
}
