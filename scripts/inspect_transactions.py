"""Read-only concise diagnostics for the newest contributor transaction."""
import base64,json,requests,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from gl import make_client,load_secondary_pk
client,account=make_client(load_secondary_pk())
r=requests.get("https://explorer-studio.genlayer.com/api/transactions",params={"search":account.address,"limit":10},headers={"User-Agent":"Mozilla/5.0"},timeout=30); r.raise_for_status()
rows=r.json().get("transactions") or r.json().get("data") or []
target=rows[0]
tx=client.get_transaction(transaction_hash=target["hash"])
out={"hash":target["hash"],"status":tx.get("status"),"result":tx.get("result"),"validators":[]}
for node in (tx.get("consensus_data") or {}).get("validators",[]):
    encoded=node.get("result") or ""
    try: decoded=base64.b64decode(encoded).decode("utf-8",errors="replace")
    except Exception: decoded=encoded
    out["validators"].append({"vote":node.get("vote"),"execution":node.get("execution_result"),"result":decoded,"stderr":(node.get("genvm_result") or {}).get("stderr")})
print(json.dumps(out,indent=2,default=str))
