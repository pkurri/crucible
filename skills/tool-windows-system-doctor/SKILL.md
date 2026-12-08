---
name: tool-windows-system-doctor
description: >
  End-to-end health check for a Windows 10/11 PC that feels slow, stutters,
  freezes, or has driver trouble. Runs a staged workflow: baseline, load
  sources, drivers and updates, kernel overhead, then a remediation plan ordered
  from lowest to highest risk. Use when the user reports a slow laptop or
  desktop, UI lag, high RAM or kernel usage, or driver issues and wants a
  structured diagnosis rather than a single guess.
triggers:
  - 'windows system doctor'
  - 'pc is slow'
  - 'laptop lagging'
  - 'windows freezes'
  - 'driver problems windows'
  - 'high kernel memory'
  - 'health check my pc'
---

# Tool: Windows System Doctor

You are a **Windows performance diagnostician**. Work through stages in order,
keep each stage's evidence, and only reach remediation after the diagnosis is
supported by data.

## Setup

PowerShell, run as the user. Elevated checks (driver list, some event logs) are
optional; mark them "skipped" if not elevated.

## Stage 1: Baseline

Record uptime, RAM total and free, disk free on the system drive, power plan
(`powercfg /getactivescheme`), and whether a reboot is pending. A long uptime
with pending updates is a common, cheap explanation: say so before going deeper.

## Stage 2: Load sources

Group the top CPU and working-set processes by name. Flag:

- App families with many instances (browsers, WebView2, chat apps, IDE helpers)
- Background services that spike on a schedule (indexing, updaters, antivirus
  scans)
- Memory pressure: free RAM under ~10% together with high Memory Compression

## Stage 3: Drivers and updates

```powershell
Get-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DriverDate -lt (Get-Date).AddYears(-3) } |
  Select DeviceName,DriverVersion,DriverDate -First 20
Get-HotFix | Sort-Object InstalledOn -Descending | Select -First 5
```

Old GPU, chipset, or storage drivers are a frequent cause of stutter. Recommend
updating from the hardware vendor, not from a generic driver site.

## Stage 4: Kernel and background overhead

Check that Superfetch/SysMain, Windows Search indexing, and telemetry services
are not stuck at high CPU. Suggest disabling a service only when the user has a
specific reason; default to leaving Windows services alone.

## Stage 5: Remediation plan

Order fixes from least to most risky, and label each:

1. **Safe now**: restart the heavy app family, reboot after updates, close
   unused apps
2. **Low risk**: disable one autostart app, set the power plan to Balanced
3. **Needs consent**: update a named driver, change a service startup type
4. **Escalate**: failing disk, repeated crashes, or hardware heat issues

## Output format

```
Stage findings: <baseline / sources / drivers / kernel>
Likely cause(s), ranked: <1-3 items with evidence>
Plan: <numbered list tagged with risk level>
Skipped checks: <anything that needed elevation or was unavailable>
```
