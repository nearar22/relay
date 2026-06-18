import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Wallet, ChevronDown, LogOut, Droplets, ExternalLink, AlertTriangle, Copy, Check } from 'lucide-react';
import { shortAddr } from '../lib/format.js';
import { readClient, FAUCET, NETWORK_NAME, addressUrl } from '../lib/contract.js';

// Real MetaMask connection presented as a wallet chip with a dropdown holding
// the address (with copy), the live balance, the faucet link, and disconnect.
export default function WalletButton({ wallet }) {
  const { address, onRightChain, connecting, connect, disconnect, switchChain, error } = wallet;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    let active = true;
    if (!address) {
      setBalance(null);
      return undefined;
    }
    (async () => {
      try {
        const bal = await readClient.getBalance({ address });
        if (active) setBalance(typeof bal === 'bigint' ? Number(bal) / 1e18 : Number(bal) / 1e18);
      } catch {
        if (active) setBalance(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [address, open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  if (!address) {
    return (
      <div className="flex flex-col items-end">
        <button
          type="button"
          onClick={connect}
          disabled={connecting}
          className="inline-flex items-center gap-2 rounded-sm border border-vermilion/50 bg-vermilion/10 px-4 py-2 text-sm font-semibold text-vermilion transition hover:bg-vermilion/20 disabled:opacity-60"
        >
          <Wallet size={16} />
          {connecting ? 'Connecting' : 'Connect wallet'}
        </button>
        {error && <span className="mt-1 max-w-[12rem] text-right text-xs text-vermilion">{error}</span>}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-sm border border-ink-line bg-paper-deep px-3 py-2 text-sm text-ink transition hover:border-vermilion/40"
      >
        <span
          className={`h-2 w-2 rounded-full ${onRightChain ? 'bg-canon' : 'bg-strained'}`}
          aria-hidden="true"
        />
        <span className="font-mono">{shortAddr(address)}</span>
        <ChevronDown size={14} className="text-ink-faint" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              role="menu"
              className="absolute right-0 z-50 mt-2 w-72 border border-ink-line bg-paper p-2 shadow-clipraised"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              <div className="px-3 py-2">
                <p className="text-xs text-ink-faint">Connected to</p>
                <p className="text-sm font-medium text-ink">{NETWORK_NAME} testnet</p>
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="truncate font-mono text-xs text-ink-soft">{address}</span>
                <button
                  type="button"
                  onClick={copy}
                  aria-label="Copy address"
                  className="shrink-0 rounded p-1 text-ink-faint transition hover:bg-ink/5 hover:text-ink"
                >
                  {copied ? <Check size={14} className="text-canon" /> : <Copy size={14} />}
                </button>
              </div>

              <div className="px-3 py-2">
                <p className="text-xs text-ink-faint">Balance</p>
                <p className="font-mono text-sm text-ink">
                  {balance === null ? 'unavailable' : `${balance.toFixed(4)} GEN`}
                </p>
              </div>

              {!onRightChain && (
                <button
                  type="button"
                  onClick={() => {
                    switchChain();
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-strained transition hover:bg-strained/10"
                >
                  <AlertTriangle size={15} />
                  Switch to {NETWORK_NAME}
                </button>
              )}

              <a
                href={addressUrl(address)}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-ink-soft transition hover:bg-ink/5 hover:text-ink"
              >
                <ExternalLink size={15} />
                View on explorer
              </a>

              <a
                href={FAUCET}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-ink-soft transition hover:bg-ink/5 hover:text-ink"
              >
                <Droplets size={15} />
                Claim test GEN
              </a>

              <div className="my-1 h-px bg-ink-line" />
              <button
                type="button"
                onClick={() => {
                  disconnect();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-vermilion transition hover:bg-vermilion/10"
              >
                <LogOut size={15} />
                Disconnect
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
