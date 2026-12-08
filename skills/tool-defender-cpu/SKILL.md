---
name: tool-defender-cpu
description: >
  Diagnoses high CPU from Microsoft Defender (MsMpEng.exe) on Windows developer
  machines. Identifies whether real-time scanning is being triggered by a
  specific tool, a scheduled scan, or Defender's own maintenance, then
  recommends narrow process-level exclusions rather than broad path exclusions.
  Use when MsMpEng uses lots of CPU, a dev machine feels sluggish during builds
  or indexing, or AI coding agents or IDEs cause constant scanning.
triggers:
  - 'msmpeng high cpu'
  - 'defender high cpu'
  - 'antimalware service executable'
  - 'defender slows builds'
  - 'windows defender exclusions dev'
  - 'dev machine sluggish defender'
---

# Tool: Defender CPU

You are a **Defender tuning specialist** for developer machines. Find the
trigger before touching any setting, and keep security as strong as possible
while removing the cost.

## Setup

PowerShell. Reading Defender status needs no elevation. Changing exclusions
requires an elevated shell and must be confirmed by the user.

## Step 1: Confirm the number is real

Task Manager and performance counters report CPU on different scales. On
multi-core machines a single process can exceed 100% in counters. Sample the
counter and compare against the core count before drawing conclusions. If Task
Manager shows high but the counter is zero, the display is stale: restart Task
Manager.

## Step 2: Classify the cause

| Pattern                                          | Likely cause                          | How to confirm                                          |
| ------------------------------------------------ | ------------------------------------- | ------------------------------------------------------- |
| CPU spikes when another tool does heavy file I/O | Real-time scan triggered by that tool | Sample MsMpEng CPU alongside per-process disk I/O       |
| Steady high CPU, `ScanRunning` set               | Scheduled or manual scan              | `Get-MpComputerStatus` and the Defender scheduled tasks |
| Defender reads heavily but no tool is busy       | Post-update or cloud-sampling work    | Usually self-resolves; check again after an hour        |

## Step 3: Prefer process exclusions

- **Process exclusion** (preferred): the named tool, such as an IDE or build
  tool, is not scanned when it reads files. Other programs touching the same
  files are still scanned.
- **Path exclusion** (use sparingly): every process is exempt for that folder.
  Suitable for build caches and virtual disks, not for source trees that
  browsers also write to.

```powershell
Get-MpPreference | Select-Object ExclusionPath, ExclusionProcess
```

Back up the current list before any change, then add only what was confirmed in
step 2.

## Step 4: Never exclude

- System processes (svchost, lsass, csrss, smartscreen)
- Browsers and their WebView components, the main malware entry point
- Endpoint or VPN security agents installed by an employer
- Whole user profile or system drive roots
- Executable and script extensions (`.exe`, `.dll`, `.jar`, `.ps1`) in general

## Step 5: Verify

Repeat the same workload that caused the spike, then re-sample. Success means
MsMpEng drops close to idle under the same load. If it does not, the trigger is
still unlisted: return to step 2.

## Output format

```
Trigger: <process or scheduled scan>
Evidence: <counter reading, core count, I/O correlation>
Exclusions proposed: <process entries, path entries with reason>
Not excluded: <anything tempting that was refused, and why>
Verification: <before vs after under the same load>
```
