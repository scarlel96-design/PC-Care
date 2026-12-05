# WO-30 unsigned deployment

**PARTIAL.** Windows CI built x64 Release. It did not install or launch the unsigned application.

- Treat a digest as evidence of content integrity only.
- Apply the existing executable publisher policy separately from package publisher authentication.
- Keep content-only package inspection separate from permission to apply. The update service inspects the package again and requires apply eligibility.
- Keep existing privileged installation and recovery requirements. Local file selection grants no trust.
- Retain file identity, ACL, hash, and path checks. Keep cross-volume publication blocked before target writes.

A commercial certificate is not a WO-30 development prerequisite. WO-30 adds no unsigned installer or manual apply route.

Verify a checkpoint before running an installer in a disposable Windows VM.
Use separate standard and administrator test accounts. Verify unsigned local start and record the binary hash.
Exercise UAC denial and reboot in the same environment. Reopen the synthetic v5 vault and compare every extracted file by SHA-256.
These deployment and recovery runs are NOT TESTED at the WO-30 source.
