# Project Guidelines

## Product Direction

- Build a local-first web app for creating print-and-play RPG assets.
- Start with creature assets before expanding to maps and handouts.
- Prefer workflows that preserve repeatability: prompts, seeds, dimensions, style presets, and generation settings must be saved with each asset.
- Keep generated assets printable by default: fixed physical sizes, clear cut guides, and predictable A4/Letter export.

## Technical Direction

- Use SvelteKit with TypeScript for the local web app.
- Use ComfyUI as the first image-generation provider.
- Keep model/provider code behind a small interface so other providers can be added later.
- Keep application dependencies in `pnpm`; keep system/toolchain dependencies in `flake.nix`.
- Run commands through `nix develop` when the required tools are not already available.

## Implementation Rules

- Prefer small, focused changes over broad rewrites.
- Commit atomically and frequently; each commit should represent one logical change.
- Preserve print constraints as first-class data, not hardcoded UI-only behavior.
- Store generated files outside source routes, under ignored runtime storage.
- Avoid adding compatibility layers before there is a concrete consumer or persisted format requiring them.

## Verification

- Run `pnpm run check` after TypeScript/Svelte changes.
- Run `pnpm run build` before considering larger feature slices complete.
- If ComfyUI is not running locally, verify provider code via type checks and clear error handling.
