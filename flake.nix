{
  description = "Local web app for print-and-play RPG asset generation";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = with pkgs; [
          nodejs_22
          pnpm
          sqlite
        ];

        shellHook = ''
          export PNPM_HOME="$PWD/.pnpm-home"
          export PATH="$PNPM_HOME:$PATH"
        '';
      };
    };
}
