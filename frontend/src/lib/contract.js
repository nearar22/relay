import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

export const CONTRACT_ADDRESS = '0xfA764E0c86cd3A09b2A293f6316bee07428E54aC';
export const DEPLOY_TX = '0xc5e148088766341a9078f4a25ab90d15780ffb00ecf14f0c5fc1366e1e06f5d2';
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';
export const RPC_URL = 'https://rpc-bradbury.genlayer.com';
export const NETWORK_NAME = 'Bradbury';
export const CHAIN_ID = 4221;
export const CHAIN_ID_HEX = '0x107D';

export const addressUrl = (addr) => `${EXPLORER}/address/${addr}`;
export const txUrl = (hash) => `${EXPLORER}/tx/${hash}`;

// Verdict bands map a judged passage to one of three rulings. Colors track the
// art direction: a printer green for canon, an amber for strained, the
// vermilion stamp for broken.
export const BANDS = {
  canon: {
    key: 'canon',
    label: 'Canon',
    color: '#3f6f4a',
    note: 'Joined the story',
  },
  strained: {
    key: 'strained',
    label: 'Strained',
    color: '#b07d24',
    note: 'Did not join, continuity weak',
  },
  broken: {
    key: 'broken',
    label: 'Broken',
    color: '#b3361e',
    note: 'Did not join, contradicts the head',
  },
};

export const bandOf = (band) => BANDS[String(band)] || BANDS.strained;

export const readClient = createClient({ chain: testnetBradbury });
export const makeWalletClient = (account) => createClient({ chain: testnetBradbury, account });

// Reads can hit transient RPC errors; retry with exponential backoff.
export async function withRpcRetry(fn, tries = 5) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|ECONN|503|502|gateway/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
    }
  }
  throw last;
}

// ----- value coercion (the SDK can return Map / bigint shapes) -------------

function asNumber(v) {
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function asString(v) {
  return v === undefined || v === null ? '' : String(v);
}
function asBool(v) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.toLowerCase() === 'true';
  return !!v;
}
function pick(obj, key) {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return obj[key];
  return undefined;
}
function asArray(v) {
  if (Array.isArray(v)) return v;
  if (v instanceof Map) return Array.from(v.values());
  return [];
}

// ----- normalizers ---------------------------------------------------------

// A canonical passage in the single chain.
export function normPassage(raw) {
  return {
    id: asString(pick(raw, 'id')),
    index: asNumber(pick(raw, 'index')),
    text: asString(pick(raw, 'text')),
    band: asString(pick(raw, 'band')) || 'canon',
    continuity: asNumber(pick(raw, 'continuity')),
    contradiction: asNumber(pick(raw, 'contradiction')),
    note: asString(pick(raw, 'note')),
    thread: asString(pick(raw, 'thread')),
    author: asString(pick(raw, 'author')),
  };
}

// A rejected attempt that never joined the story (strained or broken).
export function normAttempt(raw) {
  return {
    id: asString(pick(raw, 'id')),
    text: asString(pick(raw, 'text')),
    band: asString(pick(raw, 'band')) || 'strained',
    continuity: asNumber(pick(raw, 'continuity')),
    contradiction: asNumber(pick(raw, 'contradiction')),
    note: asString(pick(raw, 'note')),
    thread: asString(pick(raw, 'thread')),
    author: asString(pick(raw, 'author')),
  };
}

export function normHead(raw) {
  return {
    seeded: asBool(pick(raw, 'seeded')),
    title: asString(pick(raw, 'title')),
    head: asString(pick(raw, 'head')),
    length: asNumber(pick(raw, 'length')),
  };
}

export function normStats(raw) {
  return {
    canon: asNumber(pick(raw, 'canon')),
    attempts: asNumber(pick(raw, 'attempts')),
    rejected: asNumber(pick(raw, 'rejected')),
    seeded: asBool(pick(raw, 'seeded')),
  };
}

// ----- view reads -----------------------------------------------------------

async function readView(functionName, args = []) {
  return withRpcRetry(() => readClient.readContract({ address: CONTRACT_ADDRESS, functionName, args }));
}

export async function fetchHead() {
  return normHead(await readView('get_head'));
}

export async function fetchStats() {
  return normStats(await readView('get_stats'));
}

// Walk the paged view (PAGE = 20) until the chain returns a short page.
// get_story returns the single ordered canonical chain, in order.
export async function fetchStory() {
  const out = [];
  let start = 0;
  for (let guard = 0; guard < 500; guard++) {
    const page = asArray(await readView('get_story', [start])).map(normPassage);
    out.push(...page);
    if (page.length < 20) break;
    start += page.length;
  }
  return out;
}

// get_rejected returns newest first, paged 20.
export async function fetchRejected() {
  const out = [];
  let start = 0;
  for (let guard = 0; guard < 500; guard++) {
    const page = asArray(await readView('get_rejected', [start])).map(normAttempt);
    out.push(...page);
    if (page.length < 20) break;
    start += page.length;
  }
  return out;
}
