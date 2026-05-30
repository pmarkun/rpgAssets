import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { defaultStylePresets, type StylePreset } from '$lib/creatures';

export type VramMode = 'normal' | 'lowvram' | 'highvram';

export type AppSettings = {
	comfyUrl: string;
	checkpoint: string;
	keepModelLoaded: boolean;
	vramMode: VramMode;
	defaultStyleId: string;
};

const storageDir = path.join(process.cwd(), 'storage');
const stylesPath = path.join(storageDir, 'styles.json');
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
	checkpoint: process.env.COMFYUI_CHECKPOINT ?? 'dreamshaper-8.safetensors',
	keepModelLoaded: false,
	vramMode: 'normal',
	defaultStyleId: defaultStylePresets[0].id
};

async function ensureSettingsStorage() {
	await mkdir(storageDir, { recursive: true });
	if (!existsSync(stylesPath)) {
		await writeFile(stylesPath, JSON.stringify(defaultStylePresets, null, 2), 'utf8');
	}
	if (!existsSync(settingsPath)) {
		await writeFile(settingsPath, JSON.stringify(defaultSettings, null, 2), 'utf8');
	}
}

export async function listStylePresets(): Promise<StylePreset[]> {
	await ensureSettingsStorage();
	const styles = JSON.parse(await readFile(stylesPath, 'utf8')) as StylePreset[];
	const merged = new Map(styles.map((style) => [style.id, style]));
	for (const style of styles) {
		merged.set(style.id, style);
	}
	for (const style of defaultStylePresets) {
		if (!merged.has(style.id) || ['printableheroes-paper-mini', 'dnd-fantasy', 'kawaii', 'sci-fi'].includes(style.id)) {
			merged.set(style.id, style);
		}
	}
	return [...merged.values()];
}

export async function saveStylePresets(styles: StylePreset[]) {
	await ensureSettingsStorage();
	await writeFile(stylesPath, JSON.stringify(styles, null, 2), 'utf8');
}

export async function getStylePreset(id: string) {
	const styles = await listStylePresets();
	return styles.find((style) => style.id === id) ?? styles[0];
}

export async function loadSettings(): Promise<AppSettings> {
	await ensureSettingsStorage();
	const settings = JSON.parse(await readFile(settingsPath, 'utf8')) as Partial<AppSettings>;
	return { ...defaultSettings, ...settings };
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

export function slugifyStyleId(value: string) {
	return value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || crypto.randomUUID();
}

export function parseStylePreset(data: FormData): StylePreset {
	const name = String(data.get('name') ?? '').trim();
	const id = String(data.get('id') ?? '').trim() || slugifyStyleId(name);
	return {
		id,
		name,
		promptMode: data.get('promptMode') === 'printableheroes' ? 'printableheroes' : 'generic',
		basePrompt: String(data.get('basePrompt') ?? '').trim(),
		negativePrompt: String(data.get('negativePrompt') ?? '').trim(),
		width: Number(data.get('width') ?? 512),
		height: Number(data.get('height') ?? 768),
		steps: Number(data.get('steps') ?? 24),
		cfg: Number(data.get('cfg') ?? 7),
		loraName: String(data.get('loraName') ?? '').trim() || undefined,
		loraStrength: Number(data.get('loraStrength') ?? 0.8)
	};
}

export function validStylePreset(style: StylePreset) {
	return (
		style.name.length > 0 &&
		style.basePrompt.length > 0 &&
		style.negativePrompt.length > 0 &&
		Number.isInteger(style.width) &&
		Number.isInteger(style.height) &&
		Number.isInteger(style.steps) &&
		style.width >= 256 &&
		style.height >= 256 &&
		style.steps >= 1 &&
		style.cfg > 0 &&
		(style.loraName === undefined || (style.loraStrength !== undefined && style.loraStrength >= 0 && style.loraStrength <= 2))
	);
}
