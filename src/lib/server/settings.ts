import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { defaultStylePresets, type StylePreset } from '$lib/creatures';

export type VramMode = 'normal' | 'lowvram' | 'highvram';

export type AppSettings = {
	comfyUrl: string;
	checkpoint: string;
	loraName: string;
	loraStrength: number;
	keepModelLoaded: boolean;
	vramMode: VramMode;
};

const storageDir = path.join(process.cwd(), 'storage');
const settingsPath = path.join(storageDir, 'settings.json');
const checkpointsDirs = [
	path.join(process.cwd(), 'runtime-models', 'checkpoints'),
	path.join(process.cwd(), 'runtime-comfyui', 'ComfyUI', 'models', 'checkpoints')
];
const loraDirs = [
	path.join(process.cwd(), 'runtime-models', 'loras'),
	path.join(process.cwd(), 'runtime-comfyui', 'ComfyUI', 'models', 'loras')
];

export const defaultSettings: AppSettings = {
	comfyUrl: process.env.COMFYUI_URL ?? 'http://127.0.0.1:8188',
	checkpoint: process.env.COMFYUI_CHECKPOINT ?? 'v1-5-pruned-emaonly.safetensors',
	loraName: process.env.COMFYUI_LORA ?? 'printableheroes-paperminis-v1-3.safetensors',
	loraStrength: 0.8,
	keepModelLoaded: false,
	vramMode: 'normal'
};

async function ensureSettingsStorage() {
	await mkdir(storageDir, { recursive: true });
	if (!existsSync(settingsPath)) {
		await writeFile(settingsPath, JSON.stringify(defaultSettings, null, 2), 'utf8');
	}
}

export async function loadSettings(): Promise<AppSettings> {
	await ensureSettingsStorage();
	const settings = JSON.parse(await readFile(settingsPath, 'utf8')) as Partial<AppSettings>;
	return {
		...defaultSettings,
		...settings,
		loraStrength: Number(settings.loraStrength ?? defaultSettings.loraStrength)
	};
}

export async function saveSettings(settings: AppSettings) {
	await ensureSettingsStorage();
	await writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf8');
}

export async function listCheckpoints() {
	return listModelFiles(checkpointsDirs);
}

export async function listLoras() {
	return listModelFiles(loraDirs);
}

async function listModelFiles(dirs: string[]) {
	const found = new Set<string>();
	for (const dir of dirs) {
		if (!existsSync(dir)) continue;
		const entries = await readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			if (entry.isFile() && /\.(safetensors|ckpt)$/i.test(entry.name)) {
				found.add(entry.name);
			}
		}
	}
	return [...found].sort((a, b) => a.localeCompare(b));
}

export function generationPresetFromSettings(settings: AppSettings): StylePreset {
	return {
		...defaultStylePresets[0],
		loraName: settings.loraName || undefined,
		loraStrength: settings.loraStrength
	};
}
