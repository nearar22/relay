import { useState } from 'react';
import { PenLine, Wallet } from 'lucide-react';
import ConfirmDialog from './ui/ConfirmDialog.jsx';
import ConsensusStage from './ConsensusStage.jsx';
import StampResult from './StampResult.jsx';

const MAX_PASSAGE = 600;
const MIN_PASSAGE = 40;

// Pinned at the head of the reel. Composes the next passage. Validation,
// char counter, confirm dialog, and double-submit prevention are all here.
// The consensus stage and the ruling render inline above the field.
export default function ProposeComposer({ wallet, headText, headId, propose, state, reset, busy }) {
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(false);

  const connected = !!wallet.address;
  const trimmed = text.trim();
  const tooShort = trimmed.length > 0 && trimmed.length < MIN_PASSAGE;
  const valid = trimmed.length >= MIN_PASSAGE && trimmed.length <= MAX_PASSAGE;
  const working = state.phase !== 'idle' && state.phase !== 'canon' && state.phase !== 'rejected' && state.phase !== 'error';

  const submit = async () => {
    setConfirm(false);
    const ok = await propose(wallet.address, headId, trimmed);
    if (ok) setText('');
  };

  const dismiss = () => {
    reset();
  };

  return (
    <section className="relative mx-auto max-w-2xl" aria-label="Propose the next passage">
      <div className="relative border-2 border-dashed border-vermilion/40 bg-paper px-6 py-6 shadow-clip sm:px-8">
        <div className="absolute -top-3 left-10 h-6 w-32 tape" style={{ transform: 'rotate(-2deg)' }} aria-hidden="true" />
        <div className="mb-3 flex items-center gap-2">
          <PenLine size={18} className="text-vermilion" />
          <h2 className="font-display text-xl text-ink">Propose the next passage</h2>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-ink-soft">
          Continue from the current head. Validators check the latest six canonical passages, and
          your write is bound to this exact head so a concurrent update cannot silently overtake it.
        </p>

        {(working || state.phase === 'canon' || state.phase === 'rejected') && (
          <div className="mb-4 space-y-4">
            <ConsensusStage phase={state.phase} liveStatus={state.liveStatus} />
            <StampResult
              phase={state.phase}
              passage={state.passage}
              attempt={state.attempt}
              onDismiss={dismiss}
            />
          </div>
        )}

        {state.phase === 'error' && (
          <div className="mb-4 flex items-center justify-between gap-3 border border-vermilion/40 bg-vermilion/5 px-4 py-3 text-sm text-ink">
            <span>{state.error}</span>
            <button type="button" onClick={reset} className="font-medium text-vermilion hover:underline">
              Dismiss
            </button>
          </div>
        )}

        <label htmlFor="passage" className="sr-only">
          Next passage
        </label>
        <textarea
          id="passage"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_PASSAGE))}
          rows={5}
          disabled={working}
          placeholder="The corridor narrowed, and she pressed on regardless..."
          className="w-full resize-y border border-ink-line bg-paper-deep/60 px-4 py-3 font-display text-lg leading-relaxed text-ink outline-none transition placeholder:text-ink-faint focus:border-vermilion/60 disabled:opacity-60"
        />

        <div className="mt-2 flex items-center justify-between text-xs">
          <span className={tooShort ? 'text-vermilion' : 'text-ink-faint'}>
            {tooShort ? `At least ${MIN_PASSAGE} characters` : 'Continue the thread'}
          </span>
          <span className="font-mono text-ink-faint">
            {trimmed.length} / {MAX_PASSAGE}
          </span>
        </div>

        <div className="mt-4 flex justify-end">
          {connected ? (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              disabled={!valid || working || busy}
              className="inline-flex items-center gap-2 rounded-sm bg-vermilion px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-vermilion-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PenLine size={16} />
              {working ? 'Editor reading' : 'Propose passage'}
            </button>
          ) : (
            <button
              type="button"
              onClick={wallet.connect}
              className="inline-flex items-center gap-2 rounded-sm border border-vermilion/50 bg-vermilion/10 px-5 py-2.5 text-sm font-semibold text-vermilion transition hover:bg-vermilion/20"
            >
              <Wallet size={16} />
              Connect wallet to propose
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Propose this passage?"
        confirmLabel="Sign and propose"
        busy={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={submit}
      >
        <p>
          The continuity editor will read your passage against the current head and rule it canon,
          strained, or broken. This is an AI consensus write and can take one to five minutes. Only
          a canon ruling joins the story.
        </p>
        <p className="mt-3 border-l-2 border-ink-line pl-3 text-xs italic text-ink-faint">
          Head: {headText ? headText.slice(0, 160) : 'the opening passage'}
          {headText && headText.length > 160 ? '...' : ''}
        </p>
      </ConfirmDialog>
    </section>
  );
}
