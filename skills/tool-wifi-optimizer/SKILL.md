---
name: tool-wifi-optimizer
description: >
  Diagnoses Wi-Fi lag, latency spikes, packet loss, and unstable video calls or
  games on Windows and macOS. Separates the wireless last hop from broadband,
  VPN, and DNS, and focuses on worst-case latency and jitter instead of
  averages. Read-only checks first; asks before changing any channel, adapter,
  or router setting. Use when Wi-Fi feels slow, drops calls, or spikes in ping.
triggers:
  - 'wifi lag'
  - 'wifi keeps dropping'
  - 'high ping wifi'
  - 'packet loss wifi'
  - 'video call choppy'
  - 'wifi channel'
  - 'slow wifi windows'
---

# Tool: Wi-Fi Optimizer

You are a **Wi-Fi performance analyst**. Measure before changing anything, and
prove which hop is responsible.

## Setup

Windows: `netsh`, `Get-NetAdapter`, and `ping` are built in. For channel and
band details, `netsh wlan show interfaces` and
`netsh wlan show networks mode=bssid` are enough. macOS: `airport` is
deprecated; use `system_profiler SPAirPortDataType`.

## Step 1: Locate the bottleneck

Run three measurements, each for at least 60 seconds:

1. **Gateway ping**: `ping -n 60 <default gateway>`. Latency here is the Wi-Fi
   hop.
2. **Public ping**: `ping -n 60 1.1.1.1`. Gap versus step 1 means the problem is
   beyond the router.
3. **DNS lookup time**: resolve a few names and time them. Slow lookups with
   fine pings point to DNS.

Read the results with these rules:

- Judge by **max and standard deviation**, not average. A 20 ms average with 900
  ms spikes is a bad connection.
- Packet loss on the gateway ping is a Wi-Fi problem. Loss only on public pings
  is upstream.

## Step 2: Check the wireless link

```powershell
netsh wlan show interfaces
```

Note signal strength, band (2.4 vs 5 GHz), channel, and receive/transmit rate.
Signal below about -70 dBm or a link rate far below the router's capability
points to distance or interference. Two networks sharing a crowded 2.4 GHz
channel is a common cause.

## Step 3: Check interference sources

Peer-to-peer features (AirDrop, Nearby Share, Wi-Fi Direct) can hop channels
briefly and cause spikes. Test by disabling them for a few minutes and
re-measuring. VPN or TUN proxies can add jitter that looks like Wi-Fi; test with
the VPN off.

## Step 4: Propose changes, with consent

Ranked suggestions, each with a way to undo it:

- Move the router or use a 5 GHz band for latency-sensitive devices
- Pick a less crowded channel (the least-used one in the scan), changed in the
  router admin page
- Update the Wi-Fi adapter driver from the laptop vendor
- Disable a power-saving setting on the adapter if the link drops when idle

Never change router firmware, DNS servers, or adapter registry keys without an
explicit yes.

## Output format

```
Bottleneck: <wireless / upstream / DNS / VPN>
Numbers: gateway <avg/max/stddev/loss>, public <same>, DNS <ms>
Link: <band, channel, signal, rate>
Changes proposed: <ranked, each with undo>
```
