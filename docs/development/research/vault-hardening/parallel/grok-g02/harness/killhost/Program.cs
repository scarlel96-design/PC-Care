using SmartPerformanceDoctor.SecurityLab.VaultV4;

if (args.Length != 4)
{
    Console.Error.WriteLine("usage: G02.KillHost mode vaultRoot password codeFile");
    return 2;
}

var mode = args[0];
var root = args[1];
var password = args[2];
var codeFile = args[3];
using var vault = new LabVaultService(root);
var unlocked = vault.Unlock(password);
if (!unlocked.Success)
{
    Console.Error.WriteLine("unlock failed");
    return 3;
}

var prepared = vault.PrepareRecoveryReissue(password);
if (!prepared.Success || prepared.RecoveryCodes is null || string.IsNullOrEmpty(prepared.RecoveryProposalId))
{
    Console.Error.WriteLine("prepare failed: " + prepared.RecoveryReissueStatus);
    return 4;
}

File.WriteAllLines(codeFile, prepared.RecoveryCodes);
Console.WriteLine("PREPARED");
Console.Out.Flush();
if (mode == "before-confirm")
{
    Thread.Sleep(Timeout.Infinite);
}

var confirmed = vault.ConfirmRecoveryReissue(prepared.RecoveryProposalId, true);
if (confirmed.RecoveryReissueStatus != "Confirmed")
{
    Console.Error.WriteLine("confirm failed: " + confirmed.RecoveryReissueStatus);
    return 5;
}

Console.WriteLine("CONFIRMED");
Console.Out.Flush();
if (mode == "after-confirm")
{
    Thread.Sleep(Timeout.Infinite);
}

if (mode != "after-replace")
{
    Console.Error.WriteLine("unknown mode");
    return 6;
}

vault.CommitRecoveryReissue(prepared.RecoveryProposalId, password, fault: name =>
{
    if (name == "AfterReplace")
    {
        Console.WriteLine("REPLACED");
        Console.Out.Flush();
        Thread.Sleep(Timeout.Infinite);
    }
});
return 0;
