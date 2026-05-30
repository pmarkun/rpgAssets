export type CreatureSize = 'small' | 'medium' | 'large' | 'huge';
export type CreatureFormat = 'paper-mini';

export type StylePreset = {
	id: string;
	name: string;
	promptMode?: 'generic' | 'printableheroes';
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
		id: 'printableheroes-paper-mini',
		name: 'PrintableHeroes Paper Mini',
		promptMode: 'printableheroes',
		basePrompt:
			'printableheroes, standing on plain ground, Brom, 2 d game art, a character portrait, fantasy art, white background',
		negativePrompt:
			'gradient background, gray background, colorful background, patterned background, sepia background, oversaturated, low quality, worst quality, cropped, token, circle frame, multiple creatures',
		width: 512,
		height: 512,
		steps: 20,
		cfg: 7,
		loraName: 'printableheroes-paperminis-v1-3.safetensors',
		loraStrength: 0.8
	},
	{
		id: 'dnd-fantasy',
		name: 'PrintableHeroes D&D',
		promptMode: 'printableheroes',
		basePrompt:
			'printableheroes, Dungeons and Dragons monster, standing on rocky ground, Brom, 2 d game art, a character portrait, fantasy art, white background',
		negativePrompt:
			'gradient background, gray background, colorful background, patterned background, sepia background, oversaturated, low quality, worst quality, cropped, token, circle frame, multiple creatures, modern clothes, sci-fi',
		width: 512,
		height: 512,
		steps: 20,
		cfg: 7,
		loraName: 'printableheroes-paperminis-v1-3.safetensors',
		loraStrength: 0.8
	},
	{
		id: 'kawaii',
		name: 'PrintableHeroes Kawaii',
		promptMode: 'printableheroes',
		basePrompt:
			'printableheroes, cute friendly small round fantasy creature, adorable chibi proportions, standing on grassy ground, colorful 2 d game art, a character portrait, fantasy art, white background',
		negativePrompt:
			'gradient background, gray background, colorful background, patterned background, sepia background, oversaturated, low quality, worst quality, cropped, token, circle frame, multiple creatures, realistic, horror, scary',
		width: 512,
		height: 512,
		steps: 22,
		cfg: 7,
		loraName: 'printableheroes-paperminis-v1-3.safetensors',
		loraStrength: 0.75
	},
	{
		id: 'sci-fi',
		name: 'PrintableHeroes Sci-Fi',
		promptMode: 'printableheroes',
		basePrompt:
			'printableheroes, science fiction paper miniature character, alien creature or armored robot, standing on metal floor, 2 d game art, a character portrait, sci-fi fantasy art, white background',
		negativePrompt:
			'gradient background, gray background, colorful background, patterned background, sepia background, oversaturated, low quality, worst quality, cropped, token, circle frame, multiple creatures, photorealistic, spaceship background',
		width: 512,
		height: 512,
		steps: 24,
		cfg: 7,
		loraName: 'printableheroes-paperminis-v1-3.safetensors',
		loraStrength: 0.75
	},
	{
		id: 'pixel-art',
		name: 'Pixel Art',
		basePrompt:
			'pixel art RPG monster sprite, 16-bit video game style, full body, front-facing, standing pose, centered single creature, crisp pixel edges, limited palette, white background, paper miniature art, no base, no pedestal, no border',
		negativePrompt:
			'blurry, anti-aliased smooth painting, low quality, cropped, text, watermark, signature, background tiles, multiple creatures, circular token, pedestal, base, shadow platform, nameplate, UI',
		width: 512,
		height: 768,
		steps: 20,
		cfg: 8
	}
];

export function getStylePreset(id: string) {
	return defaultStylePresets.find((preset) => preset.id === id) ?? defaultStylePresets[0];
}

export const stylePresets = defaultStylePresets;

export function buildCreaturePrompt(description: string, preset: StylePreset, _format: CreatureFormat) {
	if (preset.promptMode === 'printableheroes') {
		const trimmed = description.trim();
		const prompt = trimmed.toLowerCase().startsWith('papermini,') ? trimmed : `papermini, ${trimmed}`;
		return `${prompt}, ${preset.basePrompt}`;
	}

	return `${preset.basePrompt}, ${description}, single creature only, full body visible from head to feet, front view, symmetrical standing pose, white background`;
}
