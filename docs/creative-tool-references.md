# Creative Tool References

Open-source tools for video, graphics, 3D and audio work with Claude. This is a
reading list: nothing here is installed or bundled with Crucible.

Repositories, star counts and code licences were checked on GitHub on
2026-12-22. The tools themselves have not been tried or security-reviewed. Read
a skill or MCP server's code before installing it.

## Check before commercial use

The code licence does not cover model weights. These need care in anything sold
or monetised:

| Tool        | Catch                                                                       |
| ----------- | --------------------------------------------------------------------------- |
| F5-TTS      | Code is MIT, but the pre-trained models are CC-BY-NC (non-commercial)       |
| AudioCraft  | Code is MIT, but the model weights are CC-BY-NC 4.0 (non-commercial)        |
| VoiceStudio | App is AGPL-3.0; its default OmniVoice weights are CC-BY-NC                 |
| Concat      | AGPL-3.0: distributing or hosting a modified version means sharing its code |
| Remotion    | Free for individuals and companies of up to 3; larger ones need a licence   |

Clone a voice only with its owner's permission.

## Video and animation

| Repository                                                                                  | Stars | Licence    | Use it for                                             |
| ------------------------------------------------------------------------------------------- | ----- | ---------- | ------------------------------------------------------ |
| [doorlessai/stickman-video-director](https://github.com/doorlessai/stickman-video-director) | 13.2k | MIT        | Skill: script to animated stickman video               |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills)                         | 7.1k  | MIT        | Skills: Blender modelling, UVs, materials, baking      |
| [tuzhechen2005/opus-video-skills](https://github.com/tuzhechen2005/opus-video-skills)       | 653   | MIT        | Skills: videos drawn and scored in code, one per style |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)                         | 112k  | Apache-2.0 | Video creation and editing with coding agents          |
| [remotion-dev/remotion](https://github.com/remotion-dev/remotion)                           | 81k   | Custom     | Videos written in React                                |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim)                             | 44.7k | MIT        | Mathematical animation in Python                       |
| [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)         | 28.4k | Apache-2.0 | Skill: product promos with Remotion shot recipes       |
| [jub0t/Concat](https://github.com/jub0t/Concat)                                             | 29.2k | AGPL-3.0   | CapCut-style video editor with an MCP server           |

## Graphics and 3D

| Repository                                                                                    | Stars | Licence | Use it for                                        |
| --------------------------------------------------------------------------------------------- | ----- | ------- | ------------------------------------------------- |
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills)                       | 5.5k  | MIT     | Skills: Three.js                                  |
| [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) | 3.9k  | MIT     | Skills: Three.js browser games, graphics, UI, QA  |
| [mrdoob/three.js](https://github.com/mrdoob/three.js)                                         | 122k  | MIT     | 3D in the browser                                 |
| [robbietilton/Compositor](https://github.com/robbietilton/Compositor)                         | 19.4k | MIT     | Photoshop alternative for Mac                     |
| [pascalorg/editor](https://github.com/pascalorg/editor)                                       | 26.7k | MIT     | Architectural 3D in the browser, with MCP and CLI |

## Voice and dictation

| Repository                                                        | Stars | Licence    | Use it for                                          |
| ----------------------------------------------------------------- | ----- | ---------- | --------------------------------------------------- |
| [hexgrad/kokoro](https://github.com/hexgrad/kokoro)               | 11k   | Apache-2.0 | Small, fast text to speech; weights also Apache-2.0 |
| [SWivid/F5-TTS](https://github.com/SWivid/F5-TTS)                 | 15.8k | MIT (code) | Voice cloning from a short sample                   |
| [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) | 134k  | AGPL-3.0   | Local voice cloning, dubbing, transcription         |
| [anomalyco/hex](https://github.com/anomalyco/hex)                 | 11.5k | MIT        | Local voice dictation                               |

## Music, sound and captions

| Repository                                                                    | Stars | Licence    | Use it for                                        |
| ----------------------------------------------------------------------------- | ----- | ---------- | ------------------------------------------------- |
| [ACE-Music/ACE-Step](https://github.com/ACE-Music/ACE-Step)                   | 5.3k  | Apache-2.0 | Music generation (moved from `ACE-Step/ACE-Step`) |
| [facebookresearch/audiocraft](https://github.com/facebookresearch/audiocraft) | 24.1k | MIT (code) | MusicGen and AudioGen                             |
| [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp)               | 56.4k | MIT        | Fast local captions                               |
| [openai/whisper](https://github.com/openai/whisper)                           | 115k  | MIT        | Speech recognition, original Python version       |

## Suggested narrated-video stack

Kokoro narration, ACE-Step music and whisper.cpp captions. Kokoro is the safer
default for monetised videos because its weights are Apache-2.0. Check the
ACE-Step weights' terms separately before publishing.

## Game industry research

Reading sources for market and design research, not tools. Checked on
2026-12-25.

| Source                       | What it is                                   | Use it for                                                         |
| ---------------------------- | -------------------------------------------- | ------------------------------------------------------------------ |
| [Naavik](https://naavik.co/) | Games research, consulting and advisory firm | Genre, company and trend analysis before committing to a game idea |

Naavik's reading sections are the
[Digest newsletter](https://naavik.co/digest/), the
[podcast](https://naavik.co/podcast/),
[Deep Dives](https://naavik.co/deepdives/) and the
[Open Gaming Research Initiative](https://naavik.co/ogri/). Its homepage does
not say which of these are free and which need a subscription. Its articles are
copyrighted: link to them and summarise in your own words, do not copy them into
a repository.
