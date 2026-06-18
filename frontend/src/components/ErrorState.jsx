import { Component } from 'react';
import { AlertTriangle, RotateCw, ExternalLink } from 'lucide-react';
import { EXPLORER, CONTRACT_ADDRESS, addressUrl } from '../lib/contract.js';

// A read-failure panel with retry and an explorer link.
export function ReadError({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-2xl border border-vermilion/40 bg-vermilion/5 px-6 py-8 text-center shadow-clip">
      <AlertTriangle size={28} className="mx-auto text-vermilion" />
      <h2 className="mt-3 font-display text-xl text-ink">The story could not be read</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {message || 'A network error interrupted the read from the chain.'}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-sm bg-vermilion px-4 py-2 text-sm font-semibold text-paper transition hover:bg-vermilion-deep"
        >
          <RotateCw size={15} />
          Retry
        </button>
        <a
          href={addressUrl(CONTRACT_ADDRESS)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-sm border border-ink-line px-4 py-2 text-sm text-ink-soft transition hover:text-ink"
        >
          <ExternalLink size={15} />
          View contract
        </a>
      </div>
      <span className="sr-only">{EXPLORER}</span>
    </div>
  );
}

// A class error boundary so a render crash does not take down the page.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Surface to console for debugging; UI shows a recoverable panel.
    console.error('Relay render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-20 max-w-2xl px-4">
          <ReadError
            message="Something went wrong while rendering the story."
            onRetry={() => this.setState({ hasError: false })}
          />
        </div>
      );
    }
    return this.props.children;
  }
}

export default ReadError;
