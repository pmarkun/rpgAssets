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

export const stylePresets: StylePreset[] = [
	{
		id: 'old-school-ink',
		name: 'Old School Ink',
		basePrompt:
			'black ink fantasy bestiary illustration, full body, front-facing, standing pose, centered single creature, clean silhouette, white background, paper miniature art, no base, no pedestal, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, frame, background scenery, multiple creatures, photorealistic, circular token, pedestal, base, shadow platform',
		width: 512,
		height: 768,
		steps: 22,
		cfg: 7
	},
	{
		id: 'dark-fantasy-mini',
		name: 'Dark Fantasy Mini',
		basePrompt:
			'dark fantasy paper miniature art, full body, front-facing, standing pose, centered single creature, readable silhouette, plain white background, no base, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, complex background, multiple creatures, UI, border, circular token, pedestal, base, shadow platform',
		width: 512,
		height: 768,
		steps: 24,
		cfg: 7.5
	},
	{
		id: 'watercolor-bestiary',
		name: 'Watercolor Bestiary',
		basePrompt:
			'watercolor fantasy bestiary creature, full body, front-facing, standing pose, centered single creature, soft paper texture, readable silhouette, white background, paper miniature art, no base',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, heavy background, multiple creatures, harsh digital render, circular token, pedestal, base, shadow platform',
		width: 512,
		height: 768,
		steps: 22,
		cfg: 6.5
	},
	{
		id: 'paper-miniature',
		name: 'Paper Miniature',
		basePrompt:
			'front-facing paper miniature creature art, full body, standing pose, centered single creature, clean cutout silhouette, bright readable colors, white background, no base, no border',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, complex background, multiple creatures, side view, top-down view, circular token, pedestal, base, shadow platform',
		width: 512,
		height: 768,
		steps: 24,
		cfg: 7
	}
];

export function getStylePreset(id: string) {
	return stylePresets.find((preset) => preset.id === id) ?? stylePresets[0];
}

export function buildCreaturePrompt(description: string, preset: StylePreset, _format: CreatureFormat) {
	return `${description}, single creature only, full body visible from head to feet, front view, symmetrical standing pose, white background, ${preset.basePrompt}`;
}
