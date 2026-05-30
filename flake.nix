{
  description = "Local web app for print-and-play RPG asset generation";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs {
        inherit system;
        config = {
          allowUnfree = true;
        };
      };
      rpgassets-comfyui = pkgs.writeShellApplication {
        name = "rpgassets-comfyui";
        runtimeInputs = [ pkgs.git pkgs.python312 pkgs.uv ];
        text = ''
          set -euo pipefail

          export LD_LIBRARY_PATH="${pkgs.lib.makeLibraryPath [ pkgs.stdenv.cc.cc.lib pkgs.zlib pkgs.glib pkgs.libGL ]}:''${LD_LIBRARY_PATH:-}"
          if [ -d /run/opengl-driver/lib ]; then
            export LD_LIBRARY_PATH="/run/opengl-driver/lib:$LD_LIBRARY_PATH"
          fi

          COMFY_ROOT="$PWD/runtime-comfyui/ComfyUI"
          VENV="$PWD/runtime-comfyui/venv"
          MODEL_DIR="$PWD/runtime-models/checkpoints"
          LORA_DIR="$PWD/runtime-models/loras"

          mkdir -p "$PWD/runtime-comfyui" "$MODEL_DIR" "$LORA_DIR"

          if [ ! -d "$COMFY_ROOT/.git" ]; then
            git clone --depth 1 https://github.com/comfyanonymous/ComfyUI.git "$COMFY_ROOT"
          fi

          mkdir -p "$COMFY_ROOT/models/checkpoints"
          for model in "$MODEL_DIR"/*.safetensors "$MODEL_DIR"/*.ckpt; do
            if [ -f "$model" ]; then
              ln -sf "$model" "$COMFY_ROOT/models/checkpoints/$(basename "$model")"
            fi
          done

          mkdir -p "$COMFY_ROOT/models/loras"
          for lora in "$LORA_DIR"/*.safetensors "$LORA_DIR"/*.ckpt; do
            if [ -f "$lora" ]; then
              ln -sf "$lora" "$COMFY_ROOT/models/loras/$(basename "$lora")"
            fi
          done

          if [ ! -d "$VENV" ]; then
            python -m venv "$VENV"
          fi

          REQ_STAMP="$VENV/.requirements-$(sha256sum "$COMFY_ROOT/requirements.txt" | cut -d ' ' -f 1)"
          if [ ! -f "$REQ_STAMP" ]; then
            uv pip install --python "$VENV/bin/python" -r "$COMFY_ROOT/requirements.txt"
            rm -f "$VENV"/.requirements-*
            touch "$REQ_STAMP"
          fi

          extra_args=()
          if [ -n "''${RPGASSETS_COMFY_ARGS:-}" ]; then
            read -r -a extra_args <<< "''${RPGASSETS_COMFY_ARGS}"
          fi

          exec "$VENV/bin/python" "$COMFY_ROOT/main.py" --listen 127.0.0.1 --port 8188 "''${extra_args[@]}" "$@"
        '';
      };
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = with pkgs; [
          git
          nodejs_22
          pnpm
          rpgassets-comfyui
          sqlite
          uv
          python312
        ];

        shellHook = ''
          export PNPM_HOME="$PWD/.pnpm-home"
          export PATH="$PNPM_HOME:$PATH"
          export COMFYUI_URL="''${COMFYUI_URL:-http://127.0.0.1:8188}"
          export COMFYUI_CHECKPOINT="''${COMFYUI_CHECKPOINT:-v1-5-pruned-emaonly.safetensors}"
        '';
      };
    };
}
