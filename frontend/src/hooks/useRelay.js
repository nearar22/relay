import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchHead, fetchStats, fetchStory, fetchRejected } from '../lib/contract.js';

// Loads the single shared story: head, stats, the canonical chain, and the
// rejected attempts margin. Refreshes on a slow interval. The poll can be
// paused during a write so a long AI tx is not disturbed.
export function useRelay(pollMs = 90000) {
  const [head, setHead] = useState(null);
  const [stats, setStats] = useState(null);
  const [story, setStory] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const mounted = useRef(true);
  const paused = useRef(false);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const [h, s, chain, rej] = await Promise.all([
        fetchHead(),
        fetchStats(),
        fetchStory(),
        fetchRejected(),
      ]);
      if (!mounted.current) return;
      setHead(h);
      setStats(s);
      setStory(chain);
      setRejected(rej);
      setError(null);
      setLastUpdated(Date.now());
    } catch (e) {
      if (!mounted.current) return;
      setError('The story could not be read from the chain.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load(false);
    const id = setInterval(() => {
      if (!paused.current) load(true);
    }, pollMs);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [load, pollMs]);

  const pausePolling = useCallback(() => {
    paused.current = true;
  }, []);
  const resumePolling = useCallback(() => {
    paused.current = false;
  }, []);

  return {
    head,
    stats,
    story,
    rejected,
    loading,
    error,
    lastUpdated,
    refresh: () => load(true),
    pausePolling,
    resumePolling,
  };
}
