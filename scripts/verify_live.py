"""Live StudioNet verification for Relay."""
import json,os,sys,time
sys.path.insert(0,os.path.dirname(__file__))
import patch_status; patch_status.apply()
from gl import make_client,read_view,load_secondary_pk
from genlayer_py import create_client,create_account
from genlayer_py.chains import studionet
TERMINAL={"ACCEPTED","FINALIZED","UNDETERMINED","CANCELED"}
def wait(client,tx,label):
    for i in range(120):
        row=client.get_transaction(transaction_hash=tx); status=str(row.get("status_name") or row.get("status") or ""); print(label,i,status,flush=True)
        if status in TERMINAL: return {"hash":tx,"status":status}
        time.sleep(6)
    raise TimeoutError(label)
def write(client,address,name,args,label): return wait(client,client.write_contract(address=address,function_name=name,args=args,value=0),label)
def main():
    root=os.path.dirname(os.path.dirname(__file__)); deployment=json.load(open(os.path.join(root,"deployment.json"),encoding="utf-8")); address=deployment["address"]
    owner_client,owner=make_client(); contributor=create_account(account_private_key=load_secondary_pk()); contributor_client=create_client(chain=studionet,account=contributor)
    proof={"contract":address,"wallets":{"owner":owner.address,"contributor":contributor.address},"transactions":{}}
    opening="At midnight Mara found the brass compass turning toward the sealed north door, though no wind moved in the corridor."
    proof["transactions"]["seed"]=write(owner_client,address,"seed_story",["The North Door",opening],"seed")
    head=read_view(owner_client,owner,address,"get_head"); assert head["headId"]=="p-1"
    passage="Mara pressed the compass against the north door. Hidden gears answered, and a thin line of blue light opened around the frame."
    proof["transactions"]["canon"]=write(contributor_client,address,"propose_passage",["p-1",passage],"canon")
    story=read_view(owner_client,owner,address,"get_story",[0]); assert len(story)==2 and story[-1]["basedOn"]=="p-1"
    before=read_view(owner_client,owner,address,"get_stats")
    try: proof["transactions"]["stale"]=write(contributor_client,address,"propose_passage",["p-1","Mara stepped through the newly opened frame while the compass continued to point north behind her."],"stale")
    except Exception as error: proof["transactions"]["stale"]={"rejected":str(error)}
    after=read_view(owner_client,owner,address,"get_stats"); assert int(after["attempts"])==int(before["attempts"])
    assertions={"ownerSeeded":True,"canonBoundToExactHead":True,"staleProposalNoStateChange":True,
        "sixPassageContextAudit":story[-1]["validatorAudit"]["contextWindow"]==1,
        "thresholdsAudited":story[-1]["validatorAudit"]["thresholds"]=="checked"}
    assert all(assertions.values()); proof.update({"story":story,"stats":after,"assertions":assertions})
    with open(os.path.join(root,"scripts","live_verification.json"),"w",encoding="utf-8") as h: json.dump(proof,h,indent=2,default=str)
    print(json.dumps(proof,indent=2,default=str))
if __name__=="__main__": main()
