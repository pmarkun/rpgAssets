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
- starts ComfyUI at `http://127.0.0.1:8188`

Run it in a second terminal:

```sh
nix develop
rpgassets-comfyui
```

The default checkpoint expected by the app is:

```sh
runtime-models/checkpoints/dreamshaper-8.safetensors
```

Override defaults if needed:

```sh
COMFYUI_URL=http://127.0.0.1:8188 COMFYUI_CHECKPOINT=other-model.safetensors pnpm run dev
```

## Verification

```sh
pnpm run check
pnpm run build
```
