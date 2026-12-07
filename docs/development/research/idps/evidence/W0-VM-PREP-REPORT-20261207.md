# IDPS-W0-VM-PREP — P0 사전 점검과 일괄 승인안

**P0 완료. 구축 보류. W0 PARTIAL · W1 BLOCKED · Phase 1 NO-GO.**

[착수](W0-VM-PREP-PREFLIGHT-20261207.md) · [실측과 명령 결과](W0-VM-PREP-RESULT-20261207.json) · [기존 계획](../planning/W0-VM-PROVISIONING.md)

연구 기준 8971c3a890ace5cd12ecad478ad9c9a0ad7f6315. 제품 기준 c9b84397f0dee2a3dc5f68888a7fa93304913aed의 기존 빌드 증거를 재사용했다.
호스트 조회만 실행했다. 관리자 상승, 다운로드, 기능 활성화, 설치, 재부팅, VM 생성, 네트워크·체크포인트 변경은 미실행이다.

## 호스트 판정

| 항목 | 실제 관찰과 판정 |
|---|---|
| 운영체제 | Windows Professional x64 26H2, 26300.10075. 해당 에디션은 Hyper-V 설치 대상이다. |
| CPU | Intel Core i7-13700T, 16코어·24논리 프로세서. Intel 사양에 VT-x, EPT와 Execute Disable이 명시된다. |
| 가상화 | HypervisorPresent=True, DEP=True, VBS 상태=2. CIM의 VM 모니터, SLAT, 펌웨어 가상화 필드는 False였다. 실행 중인 하이퍼바이저와 별개로 해석한다. 이 값만으로 펌웨어 설정을 확정하지 않는다. |
| Hyper-V 관리 | vmms 조회 종료 1060, Get-VM 미발견. 기능 조회는 권한 상승을 요구했다. 전체 기능 설치 상태는 미확인이다. |
| 메모리 | 설치 31.69 GiB, 조회 시 가용 7.73 GiB. 8 GiB 고정 VM 시작 기준은 여유 포함 14 GiB 가용으로 제안한다. |
| 저장 공간 | C: NTFS NVMe SSD 여유 75.47 GiB. 작업 시작 기준 150 GiB까지 74.53 GiB 부족하다. 적격 두 번째 SSD는 확인되지 않았다. |
| 기존 가상화 | vmcompute, HNS, WslService 실행 중. WSL2 등록 2개이며 Docker Desktop 등록이 있다. 조회 시 Docker 서비스는 정지 상태였다. |

기존 WSL2·Docker Desktop은 Windows 하이퍼바이저와 HNS를 사용한다. 현재 조회는 VM 생성 후의 공존 시험이 아니다.
추가 기능과 재부팅은 기존 작업을 중단할 수 있다. 승인 전에는 WSL/Docker를 시작·중지하거나 네트워크를 변경하지 않는다.
VMware/VirtualBox 서비스와 관리 명령은 확인되지 않았다. 다른 공급자를 설치할 필요성은 확인되지 않았다.
VBS, 메모리 무결성, Secure Boot, Defender, Virtual Machine Platform 및 기존 가상 네트워크를 유지한다.

[Hyper-V 요구사항](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/host-hardware-requirements) · [설치 절차](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v) · [Intel 사양](https://www.intel.com/content/www/us/en/products/sku/230492/intel-core-i713700t-processor-30m-cache-up-to-4-90-ghz/specifications.html)

## 확정 제안 구성

| 항목 | 값 |
|---|---|
| VM | PC-Care-IDPS-Lab-01, Hyper-V Generation 2, x64 Windows 11 Pro |
| CPU·메모리 | 4 vCPU, 고정 8 GiB, 자동 시작 안 함 |
| 가상 디스크 | 동적 100 GiB VHDX, `C:\PC-Care-IDPS-Lab\vhd\PC-Care-IDPS-Lab-01.vhdx` |
| 설치·증거 | `C:\PC-Care-IDPS-Lab\vm` 설정, `C:\PC-Care-IDPS-Lab\media\Windows11-Pro-x64.iso` 설치 미디어, `C:\PC-Care-IDPS-Lab\evidence` 게스트 밖 증거 |
| 체크포인트 | `C:\PC-Care-IDPS-Lab\checkpoints`, 자동 체크포인트 끔, 종료 상태에서 명시적 Standard 체크포인트 1개 |
| 보안·격리 | UEFI, Windows Secure Boot 템플릿, vTPM 2.0, vNIC 미연결, Basic VMConnect, 합성 계정만 사용 |

조회 시 전용 루트는 존재하지 않았다. 승인 직전에 경로·보호 상태·충돌 여부를 다시 확인한다.
시작 전 C: 여유 150 GiB 이상, 가용 RAM 14 GiB 이상을 확인한다. 가능한 경우 작업을 다른 적격 SSD로 이전하는 안을 별도 승인받는다.
동적 디스크는 일괄 사전 할당하지 않지만 커질 수 있다. ISO·VHDX·AVHDX·내보내기의 용량을 합산한다.
호스트에 40 GiB를 남긴다. 체크포인트 전에 최대 100 GiB 차등 디스크 증가분도 계산한다.
필요하면 150 GiB보다 큰 공간을 먼저 확보한다. 여유 공간 확보를 위해 사용자 파일을 자동 삭제하거나 이동하지 않는다.

## 미디어와 사용권

[Microsoft Windows 11 x64 ISO](https://www.microsoft.com/software-download/windows11)의 정확한 버전과 언어를 먼저 선택한다.
같은 언어·버전의 게시 SHA-256과 일치해야 한다. 설치 미디어 다운로드와 라이선스 보유는 별개다.
호스트 Pro 활성화만으로 게스트 사용권을 인정하지 않는다. 소유자가 선택한 라이선스에 게스트 사용권이 있는지 확인한다.
[Microsoft 라이선스 자료](https://www.microsoft.com/en-us/licensing/product-licensing/windows)를 참조한다. 권리와 키는 아직 확인하지 않았다.
[Enterprise 평가판](https://www.microsoft.com/en-us/evalcenter/evaluate-windows-11-enterprise)은 등록과 90일 조건이 있는 별도 대안이다.
개인 환경에서 적합성을 확정하지 않는다. 평가판을 Pro 환경 검증과 합산하지 않는다.
[Windows 11 VM 요구사항](https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements)을 유지한다.
설치가 인터넷, 활성화 또는 계정 로그인을 요구하면 중단한다. 기존 개인 계정과 호스트 계정을 사용하지 않는다.
필요한 통신이나 시험용 계정은 별도로 승인받는다. 설치 요건을 우회하지 않는다.

## 실행 명령 — 계획만 작성, 미실행

다음 블록은 승인된 운영자가 Windows PowerShell 5.1에서 단계별로 실행할 명령이다.
전체 블록을 한 번에 실행하지 않는다. 실행 전 실제 로컬 cmdlet 도움말과 권한을 확인한다.

### P1 — 기능 상태 확인 및 조건부 활성화

```powershell
Get-WindowsOptionalFeature -Online |
  Where-Object FeatureName -match 'Hyper-V|VirtualMachinePlatform|HypervisorPlatform|Subsystem-Linux|Containers'
# 기능이 꺼져 있고 현재 변경 차이와 영향이 승인된 경우에만 실행:
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All -NoRestart
# 결과의 RestartNeeded를 기록한다. 재부팅은 사용자 지정 시간에만 수행한다.
Restart-Computer
# 재부팅 후 기존 WSL/Docker 상태와 아래 결과를 비교한다.
Get-Service vmms,vmcompute,hns,WslService,com.docker.service
Get-VMHost
```

[Windows 클라이언트 Hyper-V 설치 지침](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v)을 참조한다.
기존 기능이 켜져 있으면 추가 활성화를 생략한다. 선택 기능이 Pending 상태라면 변경 없이 운영자 검토를 요청한다.

### P2 — 새 전용 VM만 준비

루트는 새 경로로만 만든다. 표준 사용자 쓰기 가능 상위 폴더나 재분석 경로에서는 중단한다.
보호 ACL을 확인한 뒤 운영자가 승인된 ISO를 media 폴더에 배치한다. 아래 해시 입력은 실제 공식 해시로 바꾼다.

```powershell
$root = 'C:\PC-Care-IDPS-Lab'
$name = 'PC-Care-IDPS-Lab-01'
if (Test-Path -LiteralPath $root) { throw 'Lab path already exists' }
Get-VMHost -ErrorAction Stop | Out-Null
if (Get-VM -ErrorAction Stop | Where-Object Name -eq $name) { throw 'VM name already exists' }
if ((Get-PSDrive -Name C).Free -lt 150GB) { throw 'Insufficient SSD space' }
$acl = New-Object System.Security.AccessControl.DirectorySecurity
$acl.SetSecurityDescriptorSddlForm('D:P(A;OICI;FA;;;SY)(A;OICI;FA;;;BA)')
[IO.Directory]::CreateDirectory($root,$acl) | Out-Null
'vm','vhd','media','evidence','checkpoints' | ForEach-Object {
    New-Item -ItemType Directory -Path (Join-Path $root $_)
}
Get-Acl -LiteralPath $root
# 운영자 중간 확인: ISO 공급자·권리·경로와 ACL.
$iso = Join-Path $root 'media\Windows11-Pro-x64.iso'
$expectedSha256 = '<Microsoft 게시 SHA-256>'
$isoInfo = Get-Item -LiteralPath $iso
if ($isoInfo.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unsafe ISO path' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $iso).Hash -ne $expectedSha256) {
    throw 'ISO digest mismatch'
}
if ((Get-PSDrive -Name C).Free -lt 150GB) { throw 'Insufficient SSD space' }
$vhd = Join-Path $root 'vhd\PC-Care-IDPS-Lab-01.vhdx'
$vm = New-VM -Name $name -Generation 2 -MemoryStartupBytes 8GB -Path "$root\vm" -NoVHD
$vm.Id
New-VHD -Path $vhd -SizeBytes 100GB -Dynamic
Add-VMHardDiskDrive -VM $vm -Path $vhd
Disconnect-VMNetworkAdapter -VMName $name
Set-VMProcessor -VM $vm -Count 4
Set-VMMemory -VM $vm -DynamicMemoryEnabled $false -StartupBytes 8GB
Set-VM -VM $vm -AutomaticStartAction Nothing -AutomaticCheckpointsEnabled $false -CheckpointType Standard -SnapshotFileLocation "$root\checkpoints"
Set-VMKeyProtector -VM $vm -NewLocalKeyProtector
Enable-VMTPM -VM $vm
$dvd = Add-VMDvdDrive -VM $vm -Path $iso -Passthru
Set-VMFirmware -VM $vm -EnableSecureBoot On -SecureBootTemplate MicrosoftWindows -FirstBootDevice $dvd
Get-VMNetworkAdapter -VM $vm | Select-Object Name,SwitchName
if (Get-VMNetworkAdapter -VM $vm | Where-Object SwitchName) { throw 'Connected vNIC' }
if ((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory -lt (14GB / 1KB)) { throw 'Less than 14 GiB available RAM' }
Start-VM -VM $vm
```

위 RAM 조회 값의 단위는 KiB다. PowerShell 식 `14GB / 1KB`로 같은 단위의 기준과 비교한다.
기록한 VM GUID를 재검증한 후 Basic VMConnect에서 설치한다. 전역 Enhanced Session 설정은 변경하지 않는다.
설치 종료 후 정확한 DVD를 `Set-VMDvdDrive -VMDvdDrive $dvd -Path $null`로 분리한다.
승인 전 PowerShell Direct, 클립보드, 공유 드라이브, Guest Service Interface 파일 복사를 사용하지 않는다.
[VM 생성](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/create-a-virtual-machine-in-hyper-v) · [vTPM](https://learn.microsoft.com/powershell/module/hyper-v/enable-vmtpm) · [장치 전달](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/enhanced-session-mode)

### P3 — 격리·체크포인트 시험

정확한 VM GUID와 운영자의 승인을 받은 뒤에만 진행한다. 스위치 미연결과 공유·클립보드·장치 전달 부재를 확인한다.
게스트 경로 및 IPv4/IPv6 상태를 함께 점검한다. 실제 서비스로 통신 시험을 보내지 않는다.
게스트에서 [기존 256바이트 입력](w0-guest-fixture-v1.bin)의 SHA-256을 먼저 기록한다. 게스트를 정상 종료한다.
아래 두 명령 사이에 게스트를 시작해 합성 바이트 순서와 표식 파일만 변경한다. 변경 해시를 기록하고 다시 정상 종료한다.

```powershell
$vm = Get-VM -Id ([guid]'<P2에서 승인·기록한 GUID>')
$tag = 'IDPS-W0-Q2-before-fixture-change'
# 공간·전원 Off·격리·범위 확인 후:
Checkpoint-VM -VM $vm -SnapshotName $tag
$cp = Get-VMSnapshot -VM $vm -Name $tag
$cp.Id
# 합성 변경과 재종료 후, VM GUID와 캡처한 체크포인트 ID를 재검증:
Restore-VMSnapshot -VMSnapshot $cp -Confirm
```

다시 시작한 뒤 원본 SHA-256, 256바이트 및 표식 소거를 비교한다.
별도 승인으로 확보한 복구 매체 또는 독립 복구 사본을 검증한다. 같은 SSD의 체크포인트는 독립 백업이 아니다.
[Hyper-V 체크포인트](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/checkpoints)를 참조한다.

## 원복 계획

- P1: 사전·사후 기능 상태를 비교한다. 새로 활성화된 Hyper-V 기능만 원복 목록에 기재한다.
- 별도 승인 후 `Disable-WindowsOptionalFeature -Online -FeatureName <승인된 항목> -NoRestart`를 사용한다.
- 기존 WSL·VBS 의존성이 공유하는 기능을 원복 목록에서 제외한다. 필요하면 승인된 시간에 다시 시작한다.
- P2: 전용 VM을 정상 종료한다. 승인한 GUID와 경로가 일치하는 경우에만 `Remove-VM -VM $vm -Confirm`으로 등록을 제거한다.
- VHDX와 증거는 먼저 보존한다. 확인된 자기 소유 파일 제거는 별도 승인으로 처리한다.
- P3: 명시적 체크포인트 정리는 `Remove-VMSnapshot -VMSnapshot $cp -Confirm`으로 처리한다.
- AVHDX를 직접 삭제하지 않는다. 병합이 끝나기 전 디렉터리를 변경하지 않는다.
- 복원 실패, GUID 불일치, 공간 부족, 경로 변경 또는 기존 작업 영향이 있으면 실패 상태와 증거를 보존한다.

## 단일 승인 요청

요청 대상: C:에 필요한 여유를 먼저 확보할 운영자와 작업 가능 시간을 확인한다. 현재 상태에서는 P1·P2를 시작하지 않는다.
아래 항목은 한 번에 회신할 수 있다. 각 단계 승인 범위는 독립적으로 적용된다.

| 승인 범위 | 사용자가 확정할 정보 |
|---|---|
| P1 준비 | 운영자, 필요한 Hyper-V 기능만 활성화 허용 여부, 재부팅 시간, WSL/Docker의 중단 허용 범위 |
| P2 구축 | 공간 확보 방식 또는 적격 SSD 경로, 전용 VM 이름과 경로, Windows ISO 버전·언어 및 게스트 사용권 |
| P3 검증 | P2 이후 확인한 전용 VM GUID, 합성 시험 경로, 체크포인트 생성·복원 권한과 증거 전달 방식 |

P3는 실제 GUID가 기록되기 전 포괄 승인으로 처리하지 않는다. 네트워크 연결, 다른 VM, 사용자 파일, 라이선스 구매는 포함하지 않는다.
Q1·Q2와 198개 실제 사례는 NOT RUN이다. 제품 코드, 보안 계약, AV3 게이트, CI, main 변경은 없다.
