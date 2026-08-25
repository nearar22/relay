import { useState } from 'react';
import { Sprout, Wallet, Loader2 } from 'lucide-react';
import ConfirmDialog from './ui/ConfirmDialog.jsx';

const MAX_TITLE = 100;
const MAX_OPENING = 600;
const MIN_OPENING = 40;

// Shown only when the story has not been seeded. Seeds the single story once.
export default function SeedComposer({ wallet, seed, state, reset, busy }) {
  const [title, setTitle] = useState('');
  const [opening, setOpening] = useState('');
  const [confirm, setConfirm] = useState(false);

  const connected = !!wallet.address;
  const t = title.trim();
  const o = opening.trim();
  const validTitle = t.length > 0 && t.length <= MAX_TITLE;
  const validOpening = o.length >= MIN_OPENING && o.length <= MAX_OPENING;
  const valid = validTitle && validOpening;
  const working = state.phase !== 'idle' && state.phase !== 'error' && state.phase !== 'confirmed';

  const submit = async () => {
    setConfirm(false);
    await seed(wallet.address, { title: t, opening: o });
  };

  return (
    <section className="relative mx-auto max-w-2xl" aria-label="Seed the story">
      <div className="relative border-2 border-dashed border-vermilion/40 bg-paper px-6 py-7 shadow-clip sm:px-8">
        <div className="absolute -top-3 left-12 h-6 w-32 tape" style={{ transform: 'rotate(-3deg)' }} aria-hidden="true" />
        <div className="mb-2 flex items-center gap-2">
          <Sprout size={20} className="text-vermilion" />
          <h2 className="font-display text-2xl text-ink">Seed the story</h2>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-ink-soft">
          The story has not begun. Write its title and opening passage. This happens once. Every
          later passage is judged against what comes before it.
        </p>

        {state.phase === 'error' && (
          <div className="mb-4 flex items-center justify-between gap-3 border border-vermilion/40 bg-vermilion/5 px-4 py-3 text-sm text-ink">
            <span>{state.error}</span>
            <button type="button" onClick={reset} className="font-medium text-vermilion hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {working && (
          <div className="mb-4 flex items-center gap-2 border border-ink-line bg-paper-deep/60 px-4 py-3 text-sm text-ink-soft">
            <Loader2 size={16} className="animate-spin text-vermilion" />
            Seeding the story. Confirming on chain.
            {state.liveStatus && <span className="font-mono text-xs">({state.liveStatus})</span>}
          </div>
        )}

        <label htmlFor="title" className="mb-1 block text-xs font-medium uppercase tracking-widest text-ink-faint">
          Title
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE))}
          disabled={working}
          placeholder="The Long Corridor"
          className="mb-1 w-full border border-ink-line bg-paper-deep/60 px-4 py-2.5 font-display text-xl text-ink outline-none transition placeholder:text-ink-faint focus:border-vermilion/60 disabled:opacity-60"
        />
        <div className="mb-4 text-right font-mono text-xs text-ink-faint">
          {t.length} / {MAX_TITLE}
        </div>

        <label htmlFor="opening" className="mb-1 block text-xs font-medium uppercase tracking-widest text-ink-faint">
          Opening passage
        </label>
        <textarea
          id="opening"
          value={opening}
          onChange={(e) => setOpening(e.target.value.slice(0, MAX_OPENING))}
          rows={5}
          disabled={working}
          placeholder="It began on the morning the clocks ran backward..."
          className="w-full resize-y border border-ink-line bg-paper-deep/60 px-4 py-3 font-display text-lg leading-relaxed text-ink outline-none transition placeholder:text-ink-faint focus:border-vermilion/60 disabled:opacity-60"
        />
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className={o.length > 0 && o.length < MIN_OPENING ? 'text-vermilion' : 'text-ink-faint'}>
            {o.length > 0 && o.length < MIN_OPENING ? `At least ${MIN_OPENING} characters` : 'Set the scene'}
          </span>
          <span className="font-mono text-ink-faint">
            {o.length} / {MAX_OPENING}
          </span>
        </div>

        <div className="mt-5 flex justify-end">
          {connected ? (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              disabled={!valid || working || busy}
              className="inline-flex items-center gap-2 rounded-sm bg-vermilion px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-vermilion-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sprout size={16} />
              {working ? 'Seeding' : 'Seed the story'}
            </button>
          ) : (
            <button
              type="button"
              onClick={wallet.connect}
              className="inline-flex items-center gap-2 rounded-sm border border-vermilion/50 bg-vermilion/10 px-5 py-2.5 text-sm font-semibold text-vermilion transition hover:bg-vermilion/20"
            >
              <Wallet size={16} />
              Connect wallet to seed
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Seed the story?"
        confirmLabel="Sign and seed"
        busy={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={submit}
      >
        <p>
          This sets the one and only opening of the shared story. It cannot be done twice. The
          opening becomes the first canonical passage and the head every later proposal is judged
          against.
        </p>
      </ConfirmDialog>
    </section>
  );
}
