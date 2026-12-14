---
name: game-ai-asset-generation
description: >
  Generate game music, facial animation and 3D or image assets with local or
  open models - ACE-Step 1.5 for music, NVIDIA Audio2Face-3D for lip-sync and
  facial animation, and the generation tools in the Blender and Unity bridges -
  with hardware needs, licences and the provenance record every asset needs.
triggers:
  - 'generate game music'
  - 'AI game assets'
  - 'lip sync facial animation'
  - 'ACE-Step'
  - 'Audio2Face'
  - 'generated asset licence'
---

# Game AI Asset Generation

Generated assets are only shippable when you can say what made them and under
which terms. Record every one in the asset ledger with the tool, model, date and
a link to its output terms (see the `asset-ledger` skill in the
`gamedev-playbook` plugin, or `game-asset-pipeline`).

## Music: ACE-Step 1.5

- Open music-generation model with a Gradio UI and REST API. Code licence MIT;
  check the model weights' terms separately.
- Install:

  ```bash
  git clone https://github.com/ACE-Step/ACE-Step-1.5.git
  cd ACE-Step-1.5
  uv sync
  uv run acestep        # UI at http://localhost:7860
  uv run acestep-api    # API at http://localhost:8001
  ```

- Python 3.11-3.12. CUDA recommended; MPS (Apple Silicon), ROCm, Intel XPU and
  CPU supported. The XL (4B) model needs 12 GB VRAM with offload and
  quantisation, 20 GB without. Models download on first run.
- For games: generate loops at the game's tempo, then edit the loop point by
  hand. Keep the prompt and seed in the ledger notes so a track can be
  regenerated.

## Faces: NVIDIA Audio2Face-3D

- Audio in, facial blendshape animation out. The `NVIDIA/Audio2Face-3D`
  repository is a hub; the parts are separate:
  - SDK (C++/Python, MIT): `NVIDIA/Audio2Face-3D-SDK`
  - Unreal Engine 5 plugin (MIT): v2.5 for UE 5.5 and 5.6, v2.4 for UE 5.4.
    Needs both the ACE core plugin and the Audio2Face-3D models plugin.
  - Maya ACE plugin (MIT), a training framework, and a NIM microservice under
    NVIDIA's software licence.
  - Pre-trained character models on Hugging Face.
- NVIDIA GPU expected; the SDK has a CPU fallback.
- Voice input that imitates a real person needs that person's consent.

## 3D and images

- `generate_3d` and `generate_image` in MCP for Blender, and `generate_model`,
  `generate_image`, `generate_audio` in MCP for Unity, call external services.
  Each call may cost money and each output has the service's terms. Ask before
  the first paid call in a session.
- Generate at the target poly and texture budget; retopology and texture
  compression still apply (see `game-asset-pipeline`).

## Rules

- Never prompt for a specific existing game's characters, art style by name,
  music or logos.
- Keep raw generated files in `assets/source/`, edited runtime files in
  `assets/optimized/`, both in the ledger.
- Music, voice and likeness carry the most rights risk; flag them for the owner
  before release.

## Related

`game-editor-mcp-bridges`, `game-asset-pipeline`, `workflow-gamedev-playbook`.
