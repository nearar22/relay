"""Seed the story, then propose a passage (the AI consensus write). Confirms the
continuity round judges the proposed passage against the head and either appends
it to the single canonical chain or logs it as rejected."""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(__file__))
import patch_status  # noqa: E402
patch_status.apply()
from gl import make_client, read_view  # noqa: E402

TERMINAL = {"ACCEPTED", "FINALIZED", "UNDETERMINED", "CANCELED"}


def wait(client, tx, label):
    for i in range(160):
        try:
            t = client.get_transaction(transaction_hash=tx)
        except Exception as e:
            print(f"[{label} {i}] err {e}", flush=True)
            time.sleep(8)
            continue
        name = t.get("status_name") or t.get("status") if isinstance(t, dict) else None
        ex = t.get("tx_execution_result_name") if isinstance(t, dict) else None
        print(f"[{label} {i}] status={name} exec={ex}", flush=True)
        if str(name) in TERMINAL:
            return
        time.sleep(8)


def main():
    root = os.path.dirname(os.path.dirname(__file__))
    addr = json.load(open(os.path.join(root, "deployment.json")))["address"]
    client, account = make_client()
    print("addr:", addr)

    opening = "The lighthouse had been dark for forty years when Mara climbed its spiral stair, lantern in hand, to see what the storm had thrown against its door."
    try:
        tx = client.write_contract(address=addr, function_name="seed_story", args=["The Kept Light", opening], value=0)
        print("seed tx:", tx)
        wait(client, tx, "seed")
    except Exception as e:
        print("seed submit note:", e)
    time.sleep(3)
    print("after seed:", json.dumps(read_view(client, account, addr, "get_stats"), default=str))

    nxt = "At the top of the stair Mara set her lantern down and found the great lens intact, and beside it, wrapped in oilcloth, a logbook whose last entry was dated the night the keeper vanished."
    try:
        tx = client.write_contract(address=addr, function_name="propose_passage", args=[nxt], value=0)
        print("propose tx:", tx)
        wait(client, tx, "propose")
    except Exception as e:
        print("propose submit note:", e)

    print("\nstats:", json.dumps(read_view(client, account, addr, "get_stats"), default=str))
    story = read_view(client, account, addr, "get_story", [0])
    print("story length:", len(story))
    if story:
        last = story[-1]
        print("head band:", last.get("band"), "continuity:", last.get("continuity"), "contradiction:", last.get("contradiction"))
        print("thread:", str(last.get("thread"))[:120])
        print("text:", str(last.get("text"))[:200])


if __name__ == "__main__":
    main()
