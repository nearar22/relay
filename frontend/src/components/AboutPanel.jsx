import { AnimatePresence, motion } from 'framer-motion';
import { X, ExternalLink, Droplets, Radio } from 'lucide-react';
import {
  CONTRACT_ADDRESS,
  DEPLOY_TX,
  EXPLORER,
  FAUCET,
  NETWORK_NAME,
  addressUrl,
  txUrl,
} from '../lib/contract.js';
import { shortAddr } from '../lib/format.js';

// Slide-over explaining Relay and carrying the contract identity plus the
// faucet link (one of only two places the faucet appears).
export default function AboutPanel({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            className="relative h-full w-[min(92vw,26rem)] overflow-y-auto border-l border-ink-line bg-paper p-6 shadow-clipraised thin-scroll"
            role="dialog"
            aria-modal="true"
            aria-label="About Relay"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="stamp-ring flex h-9 w-9 items-center justify-center text-vermilion"
                  style={{ transform: 'rotate(-6deg)' }}
                  aria-hidden="true"
                >
                  <Radio size={16} />
                </span>
                <h2 className="font-display text-2xl text-ink">Relay</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close about panel"
                className="rounded p-1 text-ink-faint transition hover:bg-ink/5 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Relay is an on-chain continuity keeper for one shared, growing story. There is exactly
              one manuscript. Anyone proposes the next passage. A GenLayer AI editor reads the
              proposal against the immediately preceding canonical passage and rules it canon,
              strained, or broken.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Only a canon ruling is appended to the chain. Strained and broken attempts are kept in
              a separate rejected margin and never join the story. Validators agree on the verdict
              band rather than on raw subjective numbers.
            </p>

            <h3 className="mt-6 font-display text-lg text-ink">The rulings</h3>
            <ul className="mt-2 space-y-2 text-sm text-ink-soft">
              <li>
                <span className="font-mono font-semibold text-canon">Canon</span>: follows the head
                naturally, joins the story.
              </li>
              <li>
                <span className="font-mono font-semibold text-strained">Strained</span>: a weak link,
                does not join.
              </li>
              <li>
                <span className="font-mono font-semibold text-broken">Broken</span>: contradicts the
                head, does not join.
              </li>
            </ul>

            <h3 className="mt-6 font-display text-lg text-ink">On chain</h3>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-faint">Network</dt>
                <dd className="text-ink">{NETWORK_NAME} testnet</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-faint">Contract</dt>
                <dd>
                  <a
                    href={addressUrl(CONTRACT_ADDRESS)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-ink transition hover:text-vermilion"
                  >
                    {shortAddr(CONTRACT_ADDRESS)}
                    <ExternalLink size={12} />
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-faint">Deploy tx</dt>
                <dd>
                  <a
                    href={txUrl(DEPLOY_TX)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-ink transition hover:text-vermilion"
                  >
                    {shortAddr(DEPLOY_TX)}
                    <ExternalLink size={12} />
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-ink-line pt-5">
              <a
                href={FAUCET}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-ink-line px-4 py-2 text-sm text-ink-soft transition hover:border-vermilion/40 hover:text-ink"
              >
                <Droplets size={15} />
                Claim test GEN from the faucet
              </a>
            </div>

            <p className="mt-6 text-xs text-ink-faint">
              Advisory only. No deposits, no value transfer.
            </p>
            <span className="sr-only">{EXPLORER}</span>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
