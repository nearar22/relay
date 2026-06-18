import { Radio, Info } from 'lucide-react';
import { NETWORK_NAME } from '../lib/contract.js';
import WalletButton from './WalletButton.jsx';

// The masthead: brand wordmark stamped on the page, a network badge, an about
// trigger, and the wallet chip. The faucet lives only inside the wallet menu.
export default function Header({ wallet, onAbout }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className="stamp-ring flex h-10 w-10 items-center justify-center text-vermilion"
            style={{ transform: 'rotate(-6deg)' }}
            aria-hidden="true"
          >
            <Radio size={18} />
          </span>
          <div className="leading-tight">
            <h1 className="font-display text-2xl text-ink">Relay</h1>
            <p className="-mt-1 text-[11px] uppercase tracking-[0.2em] text-ink-faint">
              continuity keeper
            </p>
          </div>
        </div>

        <span className="ml-2 hidden items-center gap-1.5 rounded-sm border border-ink-line px-2.5 py-1 text-xs font-medium text-ink-soft sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-canon" aria-hidden="true" />
          {NETWORK_NAME} testnet
        </span>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onAbout}
            aria-label="About Relay"
            className="inline-flex items-center gap-1.5 rounded-sm border border-ink-line px-3 py-2 text-sm text-ink-soft transition hover:border-vermilion/40 hover:text-ink"
          >
            <Info size={15} />
            <span className="hidden sm:inline">About</span>
          </button>
          <WalletButton wallet={wallet} />
        </div>
      </div>
    </header>
  );
}
