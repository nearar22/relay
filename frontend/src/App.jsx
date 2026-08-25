import { useCallback, useEffect, useRef, useState } from 'react';
import PaperGrain from './components/PaperGrain.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AboutPanel from './components/AboutPanel.jsx';
import EmptyState from './components/EmptyState.jsx';
import SeedComposer from './components/SeedComposer.jsx';
import ProposeComposer from './components/ProposeComposer.jsx';
import ManuscriptReel from './components/ManuscriptReel.jsx';
import RejectedMargin from './components/RejectedMargin.jsx';
import { ReadError, ErrorBoundary } from './components/ErrorState.jsx';
import { ReelSkeleton } from './components/ui/Skeleton.jsx';
import { ToastProvider, useToast } from './components/ui/Toast.jsx';
import { useWallet } from './hooks/useWallet.js';
import { useRelay } from './hooks/useRelay.js';
import { useSeedStory } from './hooks/useSeedStory.js';
import { useProposePassage } from './hooks/useProposePassage.js';

function RelayApp() {
  const wallet = useWallet();
  const toast = useToast();
  const relay = useRelay(90000);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [freshId, setFreshId] = useState(null);
  const proposeToastId = useRef(null);
  const seedToastId = useRef(null);

  const { pausePolling, resumePolling, refresh } = relay;
  const writeLifecycle = { onStart: pausePolling, onSettle: resumePolling };

  // ----- seed -----
  const onSeedConfirmed = useCallback(() => {
    if (seedToastId.current) {
      toast.update(seedToastId.current, {
        kind: 'success',
        title: 'Story seeded',
        message: 'The opening passage is now the head of the story.',
      });
      seedToastId.current = null;
    }
    refresh();
  }, [toast, refresh]);

  const seedHook = useSeedStory(onSeedConfirmed, writeLifecycle);

  const seed = useCallback(
    async (account, payload) => {
      seedToastId.current = toast.push({
        kind: 'loading',
        title: 'Seeding the story',
        message: 'Confirm in your wallet, then the write settles on chain.',
        duration: 0,
      });
      const ok = await seedHook.seed(account, payload);
      if (!ok && seedToastId.current) {
        toast.update(seedToastId.current, {
          kind: 'error',
          title: 'Seed failed',
          message: seedHook.state.error || 'The story could not be seeded.',
        });
        seedToastId.current = null;
      }
      return ok;
    },
    [seedHook, toast]
  );

  // ----- propose -----
  const onProposeSettled = useCallback(
    (outcome, record) => {
      if (proposeToastId.current) {
        if (outcome === 'canon') {
          toast.update(proposeToastId.current, {
            kind: 'success',
            title: 'Ruled canon',
            message: 'Your passage joined the story.',
          });
          setFreshId(record?.id || null);
          setTimeout(() => setFreshId(null), 2000);
        } else {
          toast.update(proposeToastId.current, {
            kind: 'error',
            title: `Ruled ${record?.band || 'strained'}`,
            message: 'The passage did not join. See the rejected margin.',
          });
        }
        proposeToastId.current = null;
      }
      refresh();
    },
    [toast, refresh]
  );

  const proposeHook = useProposePassage(onProposeSettled, writeLifecycle);

  const propose = useCallback(
    async (account, headId, passage) => {
      proposeToastId.current = toast.push({
        kind: 'loading',
        title: 'Editor reading your passage',
        message: 'Consensus can take one to five minutes. You can keep watching the reel.',
        duration: 0,
      });
      const ok = await proposeHook.propose(account, headId, passage);
      if (!ok && proposeToastId.current) {
        toast.update(proposeToastId.current, {
          kind: 'error',
          title: 'Proposal failed',
          message: proposeHook.state.error || 'The passage could not be proposed.',
        });
        proposeToastId.current = null;
      }
      return ok;
    },
    [proposeHook, toast]
  );

  const seeded = relay.head?.seeded;
  const showLoading = relay.loading && !relay.head;
  const showError = relay.error && !relay.head;

  return (
    <div className="relative flex min-h-screen flex-col">
      <PaperGrain />
      <Header wallet={wallet} onAbout={() => setAboutOpen(true)} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {showLoading && (
          <div className="space-y-10">
            <div className="mx-auto h-24 max-w-2xl animate-pulse rounded-sm bg-ink/5" />
            <ReelSkeleton />
          </div>
        )}

        {showError && (
          <ReadError message={relay.error} onRetry={refresh} />
        )}

        {!showLoading && !showError && (
          <>
            {!seeded ? (
              <>
                <EmptyState />
                <SeedComposer
                  wallet={wallet}
                  seed={seed}
                  state={seedHook.state}
                  reset={seedHook.reset}
                  busy={seedHook.state.phase !== 'idle' && seedHook.state.phase !== 'error'}
                />
              </>
            ) : (
              <>
                <StoryHeading head={relay.head} stats={relay.stats} />
                <div className="mt-8">
                  <ProposeComposer
                    wallet={wallet}
                    headText={relay.head?.head}
                    headId={relay.head?.headId}
                    propose={propose}
                    state={proposeHook.state}
                    reset={proposeHook.reset}
                    busy={
                      proposeHook.state.phase !== 'idle' &&
                      proposeHook.state.phase !== 'error' &&
                      proposeHook.state.phase !== 'canon' &&
                      proposeHook.state.phase !== 'rejected'
                    }
                  />
                </div>
                <div className="mt-12">
                  <ManuscriptReel story={relay.story} freshId={freshId} />
                </div>
                <RejectedMargin rejected={relay.rejected} />
              </>
            )}
          </>
        )}
      </main>

      <Footer />
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

// The title plate of the shared story, stamped at the top of the reel.
function StoryHeading({ head, stats }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink-faint">
        one shared, growing story
      </p>
      <h2 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">
        {head?.title || 'Untitled'}
      </h2>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-xs text-ink-soft">
        <span>{head?.length ?? 0} canonical passages</span>
        {stats && <span>{stats.attempts} attempts</span>}
        {stats && <span>{stats.rejected} rejected</span>}
      </div>
    </div>
  );
}

export default function App() {
  // Re-confirm provider availability surfaces only in dropdown messaging.
  useEffect(() => {
    document.title = 'Relay, an on-chain continuity keeper';
  }, []);
  return (
    <ToastProvider>
      <ErrorBoundary>
        <RelayApp />
      </ErrorBoundary>
    </ToastProvider>
  );
}
