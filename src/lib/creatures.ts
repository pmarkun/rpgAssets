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
		basePrompt:
			'papermini, printableheroes, a character portrait of the creature, fantasy art, standing on plain ground, by Brom, white background, full body, centered single creature',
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
		name: 'D&D Fantasy',
		basePrompt:
			'Dungeons and Dragons inspired fantasy monster illustration, heroic tabletop RPG bestiary art, full body, front-facing, standing pose, centered single creature, readable silhouette, white background, paper miniature art, no base, no pedestal, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, frame, background scenery, multiple creatures, circular token, pedestal, base, shadow platform, nameplate, UI',
		width: 512,
		height: 768,
		steps: 24,
		cfg: 7.5
	},
	{
		id: 'kawaii',
		name: 'Kawaii',
		basePrompt:
			'kawaii chibi fantasy creature, cute rounded shapes, colorful sticker-like paper miniature art, full body, front-facing, standing pose, centered single character, clean white background, no base, no pedestal, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, complex background, multiple creatures, realistic horror, circular token, pedestal, base, shadow platform, nameplate, UI',
		width: 512,
		height: 768,
		steps: 22,
		cfg: 7
	},
	{
		id: 'sci-fi',
		name: 'Sci-Fi',
		basePrompt:
			'science fiction tabletop miniature character, alien creature or armored robot, clean concept art, full body, front-facing, standing pose, centered single character, white background, paper miniature art, no base, no pedestal, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, starship background, multiple creatures, circular token, pedestal, base, shadow platform, nameplate, UI',
		width: 512,
		height: 768,
		steps: 24,
		cfg: 7.5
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
	return `${preset.basePrompt}, ${description}, single creature only, full body visible from head to feet, front view, symmetrical standing pose, white background`;
}
