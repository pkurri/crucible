---
name: unreal-performance-optimization
description: >
  Measure and fix Unreal Engine 5 performance against the game's budgets: Unreal
  Insights traces, stat commands, shader-compilation stutter (PSO precaching and
  bundled PSO caches), scalability groups, Lumen and TSR cost, texture
  streaming, and package and patch size (IoStore, Oodle, chunking,
  patch-friendly settings). Every command cited from Epic's docs.
triggers:
  - 'Unreal performance'
  - 'Unreal Insights'
  - 'shader stutter Unreal'
  - 'PSO cache'
  - 'Unreal package size'
  - 'optimize UE5 game'
---

# Unreal Performance Optimization

Facts from dev.epicgames.com/documentation (UE5 pages unless marked) on
2026-12-14. CVar defaults change between versions: confirm with the console
(`<cvar> ?`) on your engine.

## The loop

1. Pick the budget that fails (from `budgets.json`: fps p5, load time, size,
   memory). Measure it on the reference device with a **Shipping or Test
   build**, never in the editor.
2. Capture a trace of the failing scene, driven by the bot so it repeats.
3. Find the biggest cost, change one thing, re-measure the same scene.
4. Record measured value and source in `budgets.json`.

## 1. Measure

- **Trace:** launch with `-trace=cpu,gpu,frame,bookmark` (add `loadtime`,
  `memalloc`, `net`, `iostore` as needed). In game: `Trace.Start`, `Trace.Stop`,
  `Trace.File` (writes to `Saved/Profiling`), `Trace.Status`. Open the `.utrace`
  in Unreal Insights (`Engine/Binaries/<Platform>/UnrealInsights`).
  [Insights reference](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-reference-in-unreal-engine-5)
- **Quick stats:** `stat Unit` (game, draw, GPU thread times: the largest is the
  bottleneck), `stat UnitGraph`, `stat GPU`, `stat SceneRendering`,
  `stat Memory`, `stat Streaming`, `stat FPS`; `stat StartFile` and
  `stat StopFile` record a `.uestats` file.
  [Stat commands](https://dev.epicgames.com/documentation/en-us/unreal-engine/stat-commands-in-unreal-engine)
- **Frame-time CSV** (documented for UE 4.27; verify on UE5): `csvprofile start`
  / `csvprofile stop`, or `-csvCaptureFrames=N`; output in
  `Saved/Profiling/CSV`. Good for p5 fps over a bot run.

Budget arithmetic: 60 fps = 16.6 ms per frame; 30 fps = 33.3 ms. Report p5 (slow
frames), not the average.

## 2. Shader-compilation stutter

The most common reason a UE5 game "feels bad" on first play.

- **PSO precaching** is on by default (`r.PSOPrecaching`). Validate with
  `r.PSOPrecache.Validation=1` (or 2) and `stat PSOPrecache`; misses log
  `PSO PRECACHING MISS`. Hitches above `r.PSO.RuntimeCreationHitchThreshold` (20
  ms) are reported.
- Hold the loading screen until
  `FShaderPipelineCache::NumPrecompilesRemaining()` reaches 0.
- Test cold: `-clearPSODriverCache`; simulate weak CPUs with `-corelimit=n`.
  [PSO precaching](https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine)
- **Bundled PSO cache** for what precaching misses (global shaders):
  1. Enable `NeedsShaderStableKeys=true` under `[DevOptions.Shaders]`, share
     material shader code, `r.ShaderPipelineCache.Enabled=1`.
  2. Play the packaged build with `-logPSO`; collect `Saved/CollectedPSOs`.
  3. Convert, then place the result in `Build/<Platform>/PipelineCaches`:

     ```bash
     UnrealEditor-Cmd <Project> -run=ShaderPipelineCacheTools expand *.rec.upipelinecache *.shk <out>.spc
     ```

  4. Ray-tracing PSOs cannot be bundled.
     [Bundled PSO caches](https://dev.epicgames.com/documentation/en-us/unreal-engine/manually-creating-bundled-pso-caches-in-unreal-engine)

A bot run that plays every level once with `-logPSO` is the cheapest way to
collect a complete cache. Re-collect when materials change.

## 3. Rendering cost

- **Scalability groups** `sg.PostProcessQuality`, `sg.ShadowQuality`,
  `sg.TextureQuality`, `sg.EffectsQuality` (0 Low to 3 Epic). Override defaults
  in `Config/DefaultScalability.ini`, e.g. `[ShadowQuality@1]`. Expose a preset
  menu; default the preset from a quick benchmark.
  [Scalability](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-reference-for-unreal-engine)
- **Lumen:** Epic's High scalability targets 60 fps, Epic targets 30 fps on
  console; Low and Medium disable Lumen. Give low-end players a non-Lumen
  lighting fallback that still reads well.
  [Lumen performance](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine)
- **TSR** is the default upscaler: render below native with `r.ScreenPercentage`
  and let TSR reconstruct. Below 50% only above 4K.
  [TSR FAQ](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-frequently-asked-questions-for-unreal-engine)
- Frame cap and vsync (`t.MaxFPS`, `r.VSync`) are documented for UE4; confirm on
  UE5 and expose both in settings.

## 4. Memory and streaming

- Texture pool: `r.Streaming.PoolSize` (MB; 0 = unlimited),
  `r.Streaming.UseFixedPoolSize`. Watch `stat Streaming` for over-budget pools,
  which show as blurry textures.
  [Texture streaming](https://dev.epicgames.com/documentation/en-us/unreal-engine/texture-streaming-configuration-in-unreal-engine)

## 5. Package and patch size

Project Settings > Packaging (UI labels; confirm the ini keys on your engine):
[Packaging settings](https://dev.epicgames.com/documentation/en-us/unreal-engine/project-section-of-the-unreal-engine-project-settings)

| Setting                             | Use                                                                                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Use Pak File, Use Io Store          | on for shipping builds                                                                                                                                                         |
| Create Compressed Cooked Packages   | on                                                                                                                                                                             |
| Package Compression Format          | Oodle ([Oodle](https://dev.epicgames.com/documentation/en-us/unreal-engine/oodle-data)); higher encoder effort for Distribution                                                |
| Exclude Editor Content When Cooking | on                                                                                                                                                                             |
| Share Material Shader Code          | on (smaller, also needed for PSO caches)                                                                                                                                       |
| Deterministic Shader Code Order     | on: smaller patches                                                                                                                                                            |
| Encrypt All Asset Files             | off unless required: Epic calls it bad for patching                                                                                                                            |
| Generate Chunks                     | split optional content via Primary Asset Labels ([chunking](https://dev.epicgames.com/documentation/en-us/unreal-engine/cooking-content-and-creating-chunks-in-unreal-engine)) |

Disable engine plugins the game does not use; each can add content and code.
Re-measure the archive size after each change.

**Store patches.** On the Epic Games Store, BuildPatchTool diffs any build
against any other, so a small content change should mean a small download.
Before a release, run
`BuildPatchTool -mode=BinaryDeltaOptimise -BuildVersionA=<live> -BuildVersionB=<next>`
several days ahead, as Epic advises (see `epic-games-store-publisher`). Unreal's
own patch flow (`-createreleaseversion=1.0`, then
`-generatepatch -basedonreleaseversion=1.0`, producing `*_p.pak`) is for
platforms without store-side diffing.
[Patching](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-create-a-patch-in-unreal-engine)

## Related

`unreal-game-builder`, `unreal-build-automation`, `game-hardening` (gamedev
playbook), `frontend-performance-a11y` for web builds.
