# RPG Assets

Local-first web app for generating print-and-play RPG creature assets with ComfyUI.

## Development

Enter the Nix shell:

```sh
nix develop
```

Start the SvelteKit app:

```sh
pnpm run dev
```

## ComfyUI

The dev shell provides `rpgassets-comfyui`. On first run it:

- clones ComfyUI into `runtime-comfyui/ComfyUI`
- creates `runtime-comfyui/venv`
- installs ComfyUI Python dependencies with `uv`
- links local checkpoints from `runtime-models/checkpoints/`
- links local LoRAs from `runtime-models/loras/`
- starts ComfyUI at `http://127.0.0.1:8188`

Run it in a second terminal:

```sh
nix develop
rpgassets-comfyui
```

Optional VRAM mode arguments can be passed through `RPGASSETS_COMFY_ARGS`:

```sh
RPGASSETS_COMFY_ARGS="--lowvram" rpgassets-comfyui
RPGASSETS_COMFY_ARGS="--highvram" rpgassets-comfyui
```

`--highvram` tries to keep more model data loaded, but can fail on 6 GB GPUs. `--lowvram` is safer but may unload more aggressively.

The default checkpoint expected by the app is:

```sh
runtime-models/checkpoints/v1-5-pruned-emaonly.safetensors
```

The default LoRA expected by the app is:

```sh
runtime-models/loras/printableheroes-paperminis-v1-3.safetensors
```

Override defaults if needed:

```sh
COMFYUI_URL=http://127.0.0.1:8188 COMFYUI_CHECKPOINT=other-model.safetensors COMFYUI_LORA=other-lora.safetensors pnpm run dev
```

## Verification

```sh
pnpm run check
pnpm run build
```
