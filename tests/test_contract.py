import json, sys

OPENING = "At midnight Mara found the brass compass turning toward the sealed north door."

def deploy(vm, factory, owner):
    vm.sender = owner
    return factory("contracts/contract.py")

def consensus(contract, monkeypatch):
    module = sys.modules[contract.__class__.__module__]
    monkeypatch.setattr(module.gl.vm, "run_nondet_unsafe", lambda leader, validator: leader())

def mock(vm, continuity, contradiction):
    vm.mock_llm("RELAY CONTINUITY EDITOR", json.dumps({"continuity":continuity,
        "contradiction":contradiction,"note":"The proposal preserves the established compass and door facts.",
        "thread":"the brass compass"}))

def test_only_owner_seeds(direct_vm, direct_deploy, direct_alice, direct_bob):
    contract = deploy(direct_vm,direct_deploy,direct_alice); direct_vm.sender = direct_bob
    with direct_vm.expect_revert("Only the deployer"): contract.seed_story("North Door",OPENING)

def test_seed_and_stale_head_guard(direct_vm, direct_deploy, direct_alice, direct_bob):
    contract = deploy(direct_vm,direct_deploy,direct_alice); contract.seed_story("North Door",OPENING)
    direct_vm.sender = direct_bob
    with direct_vm.expect_revert("Head changed"): contract.propose_passage("p-0","Mara pressed the compass to the lock and heard gears wake behind the north door.")

def test_canon_uses_expected_head_and_audit(direct_vm, direct_deploy, direct_alice, direct_bob, monkeypatch):
    contract = deploy(direct_vm,direct_deploy,direct_alice); contract.seed_story("North Door",OPENING)
    consensus(contract,monkeypatch); direct_vm.sender = direct_bob; mock(direct_vm,80,10)
    result = contract.propose_passage("p-1","Mara pressed the compass to the lock and heard hidden gears wake behind the north door.")
    assert result["accepted"] and result["passage"]["basedOn"] == "p-1"
    assert result["passage"]["validatorAudit"]["narrativeFacts"] == "validator-reviewed"
    assert result["passage"]["validatorAudit"]["scoreTolerance"] == 15
    assert contract.get_head()["headId"] == "p-2"

def test_bands_and_replay_protection(direct_vm, direct_deploy, direct_alice, direct_bob, monkeypatch):
    contract = deploy(direct_vm,direct_deploy,direct_alice); contract.seed_story("North Door",OPENING)
    consensus(contract,monkeypatch); direct_vm.sender = direct_bob
    passage = "Mara abandoned the compass and claimed the north door had never existed in the empty room."
    mock(direct_vm,70,55); result = contract.propose_passage("p-1",passage)
    assert not result["accepted"] and result["attempt"]["band"] == "broken"
    direct_vm.clear_mocks()
    with direct_vm.expect_revert("already submitted"): contract.propose_passage("p-1",passage)
    assert contract.get_stats()["rejected"] == 1

def test_common_json_field_variants_are_normalized(direct_vm, direct_deploy, direct_alice, direct_bob, monkeypatch):
    contract=deploy(direct_vm,direct_deploy,direct_alice); contract.seed_story("North Door",OPENING)
    consensus(contract,monkeypatch); direct_vm.sender=direct_bob
    direct_vm.mock_llm("RELAY CONTINUITY EDITOR",json.dumps({"continuity_score":88,"contradiction_score":4,
      "explanation":"The compass and north door facts continue directly into the next action.","strongest_thread":"brass compass"}))
    result=contract.propose_passage("p-1","Mara placed the brass compass against the sealed north door and listened as its hidden lock began to turn.")
    assert result["accepted"] is True and result["passage"]["band"]=="canon"

def test_invalid_model_output_fails_closed(direct_vm, direct_deploy, direct_alice, direct_bob, monkeypatch):
    contract=deploy(direct_vm,direct_deploy,direct_alice); contract.seed_story("North Door",OPENING)
    consensus(contract,monkeypatch); direct_vm.sender=direct_bob
    direct_vm.mock_llm("RELAY CONTINUITY EDITOR","not structured output")
    result=contract.propose_passage("p-1","Mara held the compass close and waited beside the sealed north door while the corridor remained still.")
    assert result["accepted"] is False and result["attempt"]["band"]=="broken"
    assert "fails closed" in result["attempt"]["note"]
