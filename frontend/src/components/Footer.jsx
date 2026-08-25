import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, NETWORK_NAME, addressUrl, txUrl } from '../lib/contract.js';
import { shortAddr } from '../lib/format.js';

// Footer carries the contract identity and explorer links.
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-ink-line bg-paper-deep/60">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <h2 className="font-display text-lg text-ink">Relay</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              One shared, growing story. Anyone proposes the next passage. A GenLayer continuity
              editor reads it against the head and rules it canon, strained, or broken. Only canon
              joins the chain.
            </p>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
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
            <div className="flex items-center gap-2">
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
            <div className="flex items-center gap-2">
              <dt className="text-ink-faint">Explorer</dt>
              <dd>
                <a
                  href={EXPLORER}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-ink transition hover:text-vermilion"
                >
                  {NETWORK_NAME}
                  <ExternalLink size={12} />
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <p className="mt-8 text-xs text-ink-faint">
          Advisory only. No deposits, no value transfer. Built on GenLayer.
        </p>
      </div>
    </footer>
  );
}
