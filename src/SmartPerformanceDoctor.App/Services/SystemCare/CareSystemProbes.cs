using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32;
using SmartPerformanceDoctor.App.Models.SystemCare;

namespace SmartPerformanceDoctor.App.Services.SystemCare;

/// <summary>
/// Additional system probes for PCCare 50.2.2 — disk health, pending reboot,
/// auto-start service anomalies, Downloads bloat, proxy config, EmptyWorkingSet.
/// </summary>
public static class CareSystemProbes
{
    public static void AppendPhysicalDiskHealth(List<CareFinding> findings)
    {
        var json = RunPowerShell(
            "Get-PhysicalDisk -ErrorAction Stop | Select-Object @{n='HealthStatus';e={[string]$_.HealthStatus}} | ConvertTo-Json -Compress",
            20000);
        if (!string.IsNullOrWhiteSpace(json) && json != "[]")
        {
            findings.Add(CareStorageObservation.DiskHealth(json, false));
            return;
        }
        var fallback = RunPowerShell(
            "Get-CimInstance Win32_DiskDrive -ErrorAction Stop | Select-Object Status | ConvertTo-Json -Compress", 15000);
        findings.Add(CareStorageObservation.DiskHealth(fallback, true));
    }

    public static void AppendPendingReboot(List<CareFinding> findings)
    {
        try
        {
            var paths = new[]
            {
                @"SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending",
                @"SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired"
            };

            var hit = false;
            foreach (var path in paths)
            {
                using var key = Registry.LocalMachine.OpenSubKey(path);
                if (key is not null)
                {
                    hit = true;
                    break;
                }
            }

            // Session Manager PendingFileRenameOperations
            using (var sm = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Control\Session Manager"))
            {
                if (sm?.GetValue("PendingFileRenameOperations") is string[] arr && arr.Length > 0)
                {
                    hit = true;
                }
            }

            findings.Add(new CareFinding
            {
                Id = "disk.pending_reboot",
                Title = hit ? "재부팅 대기" : "재부팅 대기 없음",
                Detail = hit
                    ? "Windows 업데이트/구성 변경이 재부팅을 기다리고 있습니다."
                    : "재부팅 대기 플래그가 없습니다.",
                RiskLabel = hit ? "확인 필요" : "안전",
                RiskCode = hit ? "review" : "safe",
                CanAutoApply = false
            });
        }
        catch
        {
            // Skip.
        }
    }

    public static void AppendAutoServiceAnomalies(List<CareFinding> findings)
    {
        try
        {
            var json = RunPowerShell(
                "ConvertTo-Json -Compress -InputObject @(Get-CimInstance Win32_Service -ErrorAction Stop | Where-Object { $_.StartMode -eq 'Auto' -and $_.State -ne 'Running' -and $_.Name -notmatch 'MapsBroker|sppsvc|edgeupdate|GoogleUpdater|DoSvc|CDPSvc|OneSyncSvc|WSearch' } | Select-Object -First 12 Name,State)",
                25000);
            if (string.IsNullOrWhiteSpace(json)) throw new IOException();
            if (json == "[]")
            {
                findings.Add(new CareFinding
                {
                    Id = "opt.service_anomaly",
                    Title = "자동 시작 서비스",
                    Detail = "조회한 범위에서 중지된 자동 시작 서비스를 찾지 못했습니다.",
                    RiskLabel = "안전",
                    RiskCode = "safe",
                    CanAutoApply = false
                });
                return;
            }

            var count = json.Split("\"Name\"", StringSplitOptions.None).Length - 1;
            findings.Add(new CareFinding
            {
                Id = "opt.service_anomaly",
                Title = "중지된 자동 시작 서비스",
                Detail = $"{count}개 관찰(최대 12개). 중지 상태만으로 시작 실패를 판정하지 않습니다.",
                RiskLabel = "확인 필요",
                RiskCode = "review",
                CanAutoApply = false
            });
        }
        catch
        {
            findings.Add(new CareFinding { Id = "opt.service_anomaly.error", Title = "자동 시작 서비스",
                Detail = "서비스 조회를 완료하지 못했습니다.", RiskCode = "unavailable", Confidence = 0 });
        }
    }

    public static void AppendDownloadsFolder(List<CareFinding> findings, CancellationToken ct)
    {
        try
        {
            var downloads = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
                "Downloads");
            if (!Directory.Exists(downloads))
            {
                return;
            }

            var scan = CareFolderScanner.Measure(
                downloads,
                ct,
                maxDepth: 2,
                maxFiles: 2500,
                tempFolder: false);

            // Only surface when >= 1.5 GB
            if (scan.TotalBytes < 1500L * 1024 * 1024)
            {
                return;
            }

            findings.Add(new CareFinding
            {
                Id = "junk.downloads",
                Title = "다운로드 폴더 용량",
                Detail = $"{downloads} · 약 {scan.TotalBytes / 1024 / 1024} MB"
                    + (scan.Estimated ? " · 추정" : "")
                    + " · 수동 정리 권장",
                RiskLabel = scan.TotalBytes > 10L * 1024 * 1024 * 1024 ? "확인 필요" : "안전",
                RiskCode = scan.TotalBytes > 10L * 1024 * 1024 * 1024 ? "review" : "safe",
                CanAutoApply = false,
                TargetPath = downloads
            });
        }
        catch
        {
            // Skip.
        }
    }

    public static void AppendProxyFinding(List<CareFinding> findings)
    {
        try
        {
            using var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Internet Settings");
            var enabled = key?.GetValue("ProxyEnable") is int i && i != 0;
            var server = key?.GetValue("ProxyServer") as string ?? "";
            findings.Add(new CareFinding
            {
                Id = "net.proxy",
                Title = enabled ? "프록시 사용 중" : "프록시 미사용",
                Detail = enabled
                    ? $"ProxyServer={server} · 네트워크 지연 원인일 수 있습니다."
                    : "사용자 프록시가 비활성 상태입니다.",
                RiskLabel = enabled ? "확인 필요" : "안전",
                RiskCode = enabled ? "review" : "safe",
                CanAutoApply = false
            });
        }
        catch
        {
            // Skip.
        }
    }

    public static void AppendDnsFlushReady(List<CareFinding> findings)
    {
        findings.Add(new CareFinding
        {
            Id = "opt.dns_flush",
            Title = "DNS 캐시 정리",
            Detail = "이름 해석이 느릴 때 DNS 캐시를 비울 수 있습니다.",
            RiskLabel = "안전",
            RiskCode = "safe",
            CanAutoApply = true
        });
    }

    public static bool EmptyWorkingSets(out string detail)
    {
        try
        {
            var trimmed = 0;
            foreach (var process in Process.GetProcesses())
            {
                try
                {
                    if (process.Id is 0 or 4)
                    {
                        continue;
                    }

                    if (EmptyWorkingSet(process.Handle))
                    {
                        trimmed++;
                    }
                }
                catch
                {
                    // Access denied / exited.
                }
                finally
                {
                    process.Dispose();
                }
            }

            detail = $"작업 집합 정리 시도 {trimmed}개 프로세스";
            return trimmed > 0;
        }
        catch (Exception ex)
        {
            detail = ex.Message;
            return false;
        }
    }

    public static bool EmptyRecycleBin(out string detail)
    {
        try
        {
            // SHERB_NOCONFIRMATION | SHERB_NOPROGRESSUI | SHERB_NOSOUND
            var hr = SHEmptyRecycleBin(IntPtr.Zero, null, 0x1 | 0x2 | 0x4);
            detail = hr == 0 ? "휴지통을 비웠습니다." : $"휴지통 비우기 결과 코드 {hr}";
            return hr == 0 || hr == -2147418113; // often already empty / cancelled styles
        }
        catch (Exception ex)
        {
            detail = ex.Message;
            return false;
        }
    }

    private static string RunPowerShell(string script, int timeoutMs)
    {
        try
        {
            var start = new ProcessStartInfo
            {
                FileName = Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
                UseShellExecute = false, RedirectStandardOutput = true,
                RedirectStandardError = true, CreateNoWindow = true, StandardOutputEncoding = Encoding.UTF8
            };
            start.ArgumentList.Add("-NoProfile");
            start.ArgumentList.Add("-NonInteractive");
            start.ArgumentList.Add("-Command");
            start.ArgumentList.Add("[Console]::OutputEncoding=[Text.Encoding]::UTF8; $ErrorActionPreference='Stop'; " + script);
            using var process = Process.Start(start);
            if (process is null) return "";
            var output = process.StandardOutput.ReadToEndAsync();
            var errors = process.StandardError.ReadToEndAsync();
            if (!process.WaitForExit(timeoutMs))
            {
                process.Kill(entireProcessTree: true);
                return "";
            }
            return process.ExitCode == 0 && errors.GetAwaiter().GetResult().Length == 0
                ? output.GetAwaiter().GetResult().Trim() : "";
        }
        catch (Exception ex) when (ex is IOException or InvalidOperationException or System.ComponentModel.Win32Exception)
        {
            return "";
        }
    }

    [DllImport("psapi.dll")]
    private static extern bool EmptyWorkingSet(IntPtr hProcess);

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    private static extern int SHEmptyRecycleBin(IntPtr hwnd, string? pszRootPath, int dwFlags);
}
