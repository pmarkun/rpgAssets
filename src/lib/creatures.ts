export type CreatureSize = 'small' | 'medium' | 'large' | 'huge';
export type CreatureFormat = 'paper-mini';

export type StylePreset = {
	id: string;
	name: string;
	basePrompt: string;
	negativePrompt: string;
	width: number;
	height: number;
	steps: number;
	cfg: number;
	loraName?: string;
	loraStrength?: number;
};

export type CreatureAsset = {
	id: string;
	kind: 'creature';
	name: string;
	description: string;
	size: CreatureSize;
	format: CreatureFormat;
	stylePresetId: string;
	seed: number;
	prompt: string;
	negativePrompt: string;
	width: number;
	height: number;
	imagePath: string;
	createdAt: string;
};

export type CreaturePrompts = {
	positivePrompt: string;
	negativePrompt: string;
};

export const creatureSizes: Record<CreatureSize, { label: string; printMm: number }> = {
	small: { label: 'Pequena', printMm: 21.59 },
	medium: { label: 'Media', printMm: 21.59 },
	large: { label: 'Grande', printMm: 43.18 },
	huge: { label: 'Enorme', printMm: 64.77 }
};

export const creatureFormats: Record<CreatureFormat, { label: string }> = {
	'paper-mini': { label: 'Paper mini tradicional' }
};

export const defaultStylePresets: StylePreset[] = [
	{
		id: 'printableheroes-sd15',
		name: 'PrintableHeroes SD 1.5',
		basePrompt:
			'a character portrait, fantasy art, standing, fullbody, centered single creature, readable silhouette, white background, Brom, Anne Stokes, SOTS art',
		negativePrompt:
			'gradient background, gray background, colorful background, patterned background, sepia background, oversaturated, low quality, worst quality, cropped, token, circle frame, multiple creatures, text, watermark, signature, frame, border, pedestal, base, ui',
		width: 512,
		height: 512,
		steps: 20,
		cfg: 7,
		loraName: 'printableheroes-paperminis-v1-3.safetensors',
		loraStrength: 0.8
	}
];

export function getStylePreset(id: string) {
	return defaultStylePresets.find((preset) => preset.id === id) ?? defaultStylePresets[0];
}

export const stylePresets = defaultStylePresets;

function uniquePromptTags(tags: string[]) {
	const seen = new Set<string>();
	const result: string[] = [];
	for (const tag of tags) {
		const normalized = tag.trim().replace(/\s+/g, ' ');
		if (!normalized) continue;
		const key = normalized.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		result.push(normalized);
	}
	return result.join(', ');
}

export function buildCreaturePrompts(name: string, description: string, preset: StylePreset): CreaturePrompts {
	const userTags = description.split(',');
	const positivePrompt = uniquePromptTags(['papermini', name, ...userTags, ...preset.basePrompt.split(',')]);

	return {
		positivePrompt,
		negativePrompt: preset.negativePrompt
	};
}
