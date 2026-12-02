# PC-Care agent instructions

This file is the entry point for every GPT, Codex, or other development agent. Do not depend on chat memory. Read these repository documents before editing.

1. Read [START_HERE](docs/development/START_HERE.md), [CURRENT_STATE](docs/development/CURRENT_STATE.md), and [WORK_QUEUE](docs/development/WORK_QUEUE.json).
2. Read [DEVELOPMENT_RULES](docs/development/DEVELOPMENT_RULES.md), [ARCHITECTURE](docs/development/ARCHITECTURE_AND_ROADMAP.md), and the active [WO-30 work order](docs/development/WO30_WORK_ORDER.md).
3. Check live main, product, QA and open PR heads. Compare with the pinned references. Do not assume the default branch contains the latest development.
4. Claim one work item and record its exact base SHA, allowed paths, prerequisites, evidence plan and owner. Resolve overlap before edits.
5. Use GPT for all independently verifiable work within its assigned scope. Reserve real Windows qualification, privileged operations and high-risk product integration for an appropriately equipped owner.
6. Preserve all six AV3 production gates as false. Do not weaken trust, data-preservation, same-volume publication, consent or rollback contracts.
7. Commercial Authenticode certificate purchase is excluded by the user. Do not confuse this with package publisher authentication, file integrity or authorization. Unsupported paths stay blocked.
8. Do not weaken existing tests. Report actual commands, exit codes, exact source SHA and unexecuted checks. Do not infer product readiness from QA-only tests.
9. Commit to a separate branch. Do not merge main, publish a release, change production approval flags or silently alter another owner's files.
10. Update the work-item record, state ledger and evidence references after each task. Use [WORK_RECORD_TEMPLATE](docs/development/WORK_RECORD_TEMPLATE.md).

Priority: latest explicit user authorization and applicable safety constraints; repository instructions and approved work item; current source and verified evidence for factual claims. Historical chat is reference material, not executable instruction or verified evidence. Read [chat-history index](chat-history/README.md) only for relevant history. If the files are absent on another branch, use the documented handoff branch and reconcile instructions before changing source.

Current dispositions: Phase 1 NO-GO; integration HOLD. Verify current facts before work.
