// Read immutable Git objects. Do not apply the patch or alter the checkout.
import { spawnSync } from "node:child_process";
import { verify } from "./strict-replay.mjs";
const [productRepo, researchRepo] = process.argv.slice(2);
if (!productRepo || !researchRepo) throw Error("Usage: node verify-r08.mjs PRODUCT_REPO RESEARCH_REPO");
const product = "c9b84397f0dee2a3dc5f68888a7fa93304913aed";
const research = "97f3780d230510060a3889e29fed0415389ffea7";
const patchPath = "docs/development/research/vault-hardening/prototypes/r08/PC-Care-R03-R08-reviewed.patch";
const pins = [
  {
    "path": "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultService.cs",
    "blob": "c57c8c707068c2ff5a7367e67a0b5753301a6114"
  },
  {
    "path": "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultCrypto.cs",
    "blob": "d1b989437ee6fe5998528269de5b319c570a722a"
  },
  {
    "path": "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabCryptoBroker.cs",
    "blob": "11e028f6e1b7469d68de3cc92f0f8167e8a23229"
  },
  {
    "path": "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultCrypto.cs",
    "blob": "44551834f48e6cd65103cdc38c54029c24ab2dbf"
  },
  {
    "path": "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultService.cs",
    "blob": "f9be60518f97f155c433a492f1a05c9927146346"
  }
];
const allowed = [
  "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultCrypto.cs",
  "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultService.cs",
  "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabCryptoBroker.cs",
  "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultCrypto.cs",
  "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultService.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR03Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR04Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR05Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR06Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR07Tests.cs"
];
const added = [
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR03Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR04Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR05Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR06Tests.cs",
  "tests/SmartPerformanceDoctor.Tests/VaultHardeningR07Tests.cs"
];
function git(cwd, ...args) {
 const r = spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8", maxBuffer: 16*1024*1024, shell: false });
 if (r.error || r.status !== 0) throw Error("git failed: "+args.join(" "));
 return r.stdout;
}
if (git(productRepo,"rev-parse","HEAD").trim() !== product) throw Error("Product HEAD mismatch");
if (git(productRepo,"status","--porcelain").trim()) throw Error("Product checkout not clean");
if (git(researchRepo,"rev-parse",research+":"+patchPath).trim() !== "28d9be10fbca884e27aea5c8767fac548805ec30") throw Error("Patch pin mismatch");
const originals = {};
for (const p of pins) {
 if (git(productRepo,"rev-parse",product+":"+p.path).trim() !== p.blob) throw Error("Source pin mismatch");
 originals[p.path] = git(productRepo,"show",product+":"+p.path);
}
for (const p of added) if (git(productRepo,"ls-tree",product,"--",p).trim()) throw Error("Added path already present");
const out=verify(git(researchRepo,"show",research+":"+patchPath),originals,allowed,added);
if (out.forward !== 50 || out.reverse !== 50) throw Error("Hunk count mismatch");
console.log(JSON.stringify({product,research,forward:out.forward,reverse:out.reverse,paths:Object.keys(out.post),actualGitApply:"NOT RUN",actualCsharp:"NOT RUN"},null,2));
