# RELAY

*A serialized edition. One story, many hands, a single continuity editor who
never sleeps. Printed on-chain.*

## Publisher's preface

There is exactly one story. Anyone may write its next passage, but only passages
that genuinely continue the one before them are bound into the edition. The
editor is a language model running under GenLayer validator consensus, and its
ruling is the act of publication itself, not a suggestion a human later applies.
A passage is judged solely against the current last passage. If it holds, it is
appended to the single canonical chain. If it strains or breaks continuity, it
is filed in the rejects and the story does not move. No deposits, no value
transfer; a contributor pays only the network fee.

This edition is unusual in one structural way worth stating plainly: it is a
SINGLETON. Not a feed of separate posts, not a graph, not a tree. One shared,
ordered manuscript whose head every contributor competes to advance.

## Chapter I. How a passage is offered

```
seed_story(title, opening)       once: establishes the single manuscript
propose_passage(passage)         the AI write: judged against the head
```

`seed_story` runs once and only once; it sets the title and the opening passage
and fails if the story already exists. From then on every contribution goes
through `propose_passage`. Deterministic guards run first, so a too-short or
unseeded submission is rejected cheaply before any model runs.

## Chapter II. How continuity is judged

The proposed passage and the current head passage enter the prompt as untrusted
data. The editor returns two integer readings: `continuity` (how naturally the
passage follows in place, characters, tense, tone, and logic) and `contradiction`
(how much it overturns facts the head established). A passage that tries to
address the editor or declare itself canon is judged on its merits anyway.

## Chapter III. How validators settle the ruling

Validators never compare the raw readings, because two honest model runs never
match them. The contract collapses the readings into a single verdict **band**
by deterministic argmax, and validators agree only on the band.

```python
def _verdict_band(readings):
    continuity = int(readings.get("continuity", 0))
    contradiction = int(readings.get("contradiction", 0))
    canon = max(0, min(100, continuity - contradiction))
    strained = max(0, 100 - abs(continuity - 50) - contradiction)
    scores = {"canon": canon, "broken": contradiction, "strained": strained}
    best, best_val = None, -1
    for b in ("canon", "strained", "broken"):   # fixed order resolves ties identically
        if scores[b] > best_val:
            best_val, best = scores[b], b
    return best

def validator_fn(leaders_res):
    if not isinstance(leaders_res, gl.vm.Return):
        return _handle_leader_error(leaders_res, leader_fn)
    mine = leader_fn()
    theirs = leaders_res.calldata
    if not isinstance(theirs, dict):
        return False
    return _verdict_band(mine["readings"]) == _verdict_band(theirs.get("readings"))

return gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
```

A high contradiction is disqualifying no matter how lovely the prose: a beautiful
passage that resurrects a dead character is still BROKEN.

## Chapter IV. How the edition grows

Only a CANON ruling appends the passage to the chain and advances the head, so
the next contributor writes against the new ending. STRAINED and BROKEN rulings
are preserved in a separate rejected log, visible but never part of the story.
`get_story(start)` reads the canonical chain in order, `get_rejected(start)`
reads the attempts that did not make it, and `get_head()` returns the title, the
current last passage, and the length.

## Chapter V. How the edition is set in type

The reading surface is the manuscript itself, not a landing page: a single
vertical column of canonical passages rendered as torn-paper clippings, taped
and rubber-stamped onto a board, with a propose-next composer pinned at the
head and a rejected-attempts margin clipped to the side. When a passage is ruled
CANON, a fresh clipping settles onto the stack with a stamp. The page reads the
chain directly; an AI write takes a few minutes, and because the installed
client can raise on the submission receipt while the transaction is live, the
edition confirms a result by watching whether the canonical length or the
rejected log grew, not by trusting the write to return.

---

The press is open. Contract at
[`0xfA764E0c86cd3A09b2A293f6316bee07428E54aC`](https://explorer-bradbury.genlayer.com/address/0xfA764E0c86cd3A09b2A293f6316bee07428E54aC),
first impression struck in transaction
[`0xc5e148088766341a9078f4a25ab90d15780ffb00ecf14f0c5fc1366e1e06f5d2`](https://explorer-bradbury.genlayer.com/tx/0xc5e148088766341a9078f4a25ab90d15780ffb00ecf14f0c5fc1366e1e06f5d2).
The full press as the contract runs it is in `contracts/contract.py`.
