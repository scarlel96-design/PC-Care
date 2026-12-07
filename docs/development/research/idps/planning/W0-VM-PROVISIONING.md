# IDPS-W0 — dedicated Windows VM provisioning plan (Option B)

2026-12-07 KST. User selected B and authorized planning and handoff only. No actual host change authorized. W0 PARTIAL, W1 BLOCKED, Phase 1 NO-GO. [Guest review](../evidence/W0-GUEST-INDEPENDENT-REVIEW-20261207.md), [owner acceptance](W0-OWNER-ACCEPTANCE.md), [qualification contract](../evidence/R05A-REPORT-20261207.md), [handoff](W0-VM-CODEX-HANDOFF.md). Preserve existing product c9b84397f0dee2a3dc5f68888a7fa93304913aed and host build evidence d3f51a48fbc437cde52e148011d61e25de99a3d0.

## 1. Provider and resource proposal
Hyper-V first choice. Host report identifies Windows Professional x64 and vmcompute RUNNING, but no vmms or management cmdlets, no qualified VM. Host hardware, free disk, Windows optional feature state, firmware virtualization and compatibility remain unverified. Verify actual CPU/SLAT, RAM, virtualisation and DEP, available storage, WSL2/Docker/other hypervisors, host security and reboot impact. Do not disable VBS, Memory Integrity, Secure Boot, Defender or existing virtualisation to make a provider work. If Hyper-V unavailable, evaluate VirtualBox/VMware only with compatible configuration, current licensing and separate approval. Do not install multiple providers by default. Windows Sandbox is not the checkpoint provider. No cloud costs or purchase approved.

| Property | Proposed initial configuration |
|---|---|
| Name | PC-Care-IDPS-Lab-01; unique name and exact VM GUID required |
| Guest | Windows 11 x64 Pro, using authorized installation media and separate guest rights; Enterprise evaluation optional if terms/setup/expiry fit |
| Generation | 2, UEFI, Secure Boot and vTPM 2.0 |
| CPU | 4 vCPU, adjust after actual host capacity review |
| RAM | 8 GiB fixed for baseline; preserve at least 16 GiB for host if host has 32 GiB; no allocation until verified |
| Disk | Dynamic 100 GiB VHDX on approved local SSD, not NAS/cloud-sync/production data directory |
| Free-space plan | Proposal: at least 150 GiB free before initial provisioning; budget for growth, AVHDX checkpoints, offline export, and host reserve; recalculate before each action |
| Network | No connected vNIC for Q1/Q2; later dedicated private virtual switch for synthetic peer tests only, separate approval |
| Accounts | Dedicated synthetic standard user and guest admin, no personal accounts or host credential reuse |
| Management | Basic VMConnect; optional scoped PowerShell Direct with operator-provided guest credential, no credential logging, no shared clipboard/drives |
| Checkpoints | Explicit named Standard checkpoint on clean powered-off guest; automatic checkpoints off for this VM; no fallback to existing VM |
| Evidence | Separate restricted host-side evidence directory outside guest/checkpoint; redacted report and digests only in GitHub |

These are proposals, not measured host values or approved supported product matrix. Windows guest rights differ from host activation. Use Microsoft official ISO, verify published digest when available and record media origin. Do not bypass setup, activation or hardware requirements. If setup requires connectivity or identity, stop for separately approved provisioning workflow using only dedicated test identity and controlled temporary network; no candidate execution until network detached and isolation reverified. Evaluation media has time limits and edition differences; do not reset evaluation through checkpoints or assume license coverage for production.

## 2. Approval stages
| Gate | Operator action | Required approval / exit |
|---|---|---|
| P0 read-only preparation | Inspect actual host resources, features and existing VM/provider state; propose paths, media and exact commands | Current plan-only permission permits read-only checks under existing access; no elevation unless separately approved; produce approval request |
| P1 host readiness | Enable Hyper-V only if necessary and approved; install management tools; reboot only with explicit approval | Exact changes, affected features, disk budget, expected impact, rollback, reboot window and operator named; record before/after |
| P2 dedicated VM | Create only new approved VM, VHDX and storage path; set generation, vTPM, Secure Boot, resources and offline setup | Separate approval for exact name/path/media/right/resource budget and creation; confirm no collision, record VM GUID |
| P3 isolation and restore | Verify boundaries and create/restore only named checkpoint on exact disposable VM | Separate operator approval for exact VM GUID, checkpoint create/restore, synthetic test directory and evidence transport |
| P4 W0 reconciliation | Record Q1/Q2 results, remaining Q0/Q3/Q4/Q5/Q6 dependencies | Independent review; no W0 PASS or W1 start until all existing gates and scope approval met |

Stop if approval is absent, target identity differs, path exists unexpectedly, insufficient disk, setup needs account/network not approved, host protections would change, or any production data is visible. No blanket administrator approval, automated UAC, broad policy change, deletion or existing VM modification. Do not repeat previous inventory unless new access/configuration or concrete evidence is available.

## 3. Provisioning and rollback procedure (not executed)
1. Record host feature and provider state. Record current VM identities, free space, resource budget and any conflicting workloads.
2. Request approval for any required feature installation, elevation, reboot and setup media. Keep host changes separate from guest creation.
3. Create a new dedicated directory only after checking identity, free space, ACL and absence of reparse points. Do not overwrite existing VHDX or configuration.
4. Create a unique Generation 2 VM. Record its GUID and owned paths. Configure Secure Boot, vTPM, fixed memory and CPU.
5. Install authorized Windows media. Keep network detached except separately approved provisioning access. Use synthetic accounts only.
6. Verify guest build, activation/evaluation status (redact keys), security configuration and resource assignments. Preserve recovery media and a clean offline export or other independently restorable baseline under approved storage budget.
7. Disconnect network and remove ISO/temporary transport. Use Basic VMConnect with no resource redirection. Disable guest file-copy integration only for the dedicated VM if necessary and approved. Do not change global enhanced-session policy unless separately authorized.
8. Verify host-side adapters disconnected, no shared devices/drives/clipboard and no guest route to production. Record guest route/interface state and benign boundary checks against approved synthetic endpoints, never real external services. Verify IPv4/IPv6 and absence of host folder access. A failed ping alone is insufficient. Any unknown boundary remains BLOCKED.
9. Use an operator-managed evidence transport that does not enable guest access to host files. Prefer read-only ISO for input and small sanitized structured results via approved PowerShell Direct or manual console transcription. Record method, provenance, before/after, and limitations. No arbitrary guest output execution.
10. If a step fails, stop dependent work. Preserve evidence. Revert only approved owned resources after rechecking GUID, paths and ownership. Never delete AVHDX files manually. Checkpoint is not independent backup. Host feature removal/reboot requires a separate explicit rollback approval; do not automatically disable Hyper-V or existing infrastructure.

## 4. Q1/Q2 actual qualification
Use existing binary [fixture](../evidence/w0-guest-fixture-v1.bin), exact 256 bytes. Generate inside the isolated guest or import by approved read-only method. Verify SHA-256 before checkpoint: 40aff2e9d2d8922e47afd4648e6967497158785fbd1da870e7110266bf944880. Use a fresh dedicated synthetic test directory. Cleanly shut down guest, then record and create explicit checkpoint on exact approved VM GUID. Start the guest. Reverse the fixture bytes; verify changed SHA-256 cd6816b77f68d70001fc3eaa4d42bdd67cb5973b3151cc5292ecc02a3daac6ab. Create an additional marker file. Save before/mutation evidence independently outside checkpoint. Shut down guest, revalidate GUID and checkpoint ID, restore only this checkpoint. Start guest, independently measure 256-byte length, original digest and absence of marker. Recheck isolation. Record actual commands, exit/exception status, timestamps, VM/checkpoint GUID, source/fixture hashes, guest build, operator approval and evidence hashes. Require observed change and successful restore; checkpoint existence, wrapper exit 0 or expected digest alone cannot PASS. Verify recovery media/export separately; a checkpoint does not prove recovery from host disk loss. Stop on mismatch; preserve original evidence. No candidate product execution until authorized. Hardware GPU/anti-cheat/TPM/physical boot coverage remains separate.

## 5. References — official Microsoft documents checked 2026-12-07
- [Hyper-V installation and Windows editions](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/Install-Hyper-V)
- [Host hardware requirements](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/host-hardware-requirements)
- [Windows 11 requirements, including virtual machines](https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements)
- [Generation 2 security features](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/generation-2-virtual-machine-security-features)
- [VM creation](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/create-a-virtual-machine-in-hyper-v)
- [Checkpoints and their limitations](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/checkpoints)
- [Virtual switch types](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/plan/plan-hyper-v-networking-in-windows-server)
- [Enhanced session device sharing](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/enhanced-session-mode)
- [Windows 11 Enterprise evaluation](https://www.microsoft.com/ko-kr/evalcenter/evaluate-windows-11-enterprise)

No actual VM built, host changes, downloads, guest execution, new qualification case or license acceptance. W0 status unchanged.