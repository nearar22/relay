"""Read-only deployed Relay snapshot."""
import json,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from gl import make_client,read_view
root=os.path.dirname(os.path.dirname(__file__))
address=json.load(open(os.path.join(root,"deployment.json"),encoding="utf-8"))["address"]
client,account=make_client()
print(json.dumps({"head":read_view(client,account,address,"get_head"),
 "stats":read_view(client,account,address,"get_stats"),
 "story":read_view(client,account,address,"get_story",[0]),
 "rejected":read_view(client,account,address,"get_rejected",[0])},indent=2,default=str))
