export type CreatureSize = 'small' | 'medium' | 'large' | 'huge';
export type CreatureFormat = 'round-token' | 'standee';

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
	small: { label: 'Pequena', printMm: 20 },
	medium: { label: 'Media', printMm: 25 },
	large: { label: 'Grande', printMm: 50 },
	huge: { label: 'Enorme', printMm: 75 }
};

export const creatureFormats: Record<CreatureFormat, { label: string }> = {
	'round-token': { label: 'Token circular' },
	standee: { label: 'Standee' }
};

export const stylePresets: StylePreset[] = [
	{
		id: 'old-school-ink',
		name: 'Old School Ink',
		basePrompt:
			'black ink fantasy bestiary illustration, clean silhouette, white background, printable tabletop RPG asset, consistent old school line art style',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, frame, background scenery, multiple creatures, photorealistic',
		width: 768,
		height: 768,
		steps: 24,
		cfg: 7
	},
	{
		id: 'dark-fantasy-token',
		name: 'Dark Fantasy Token',
		basePrompt:
			'dark fantasy creature token art, centered full body, dramatic painterly rendering, transparent-feeling plain background, printable tabletop RPG asset',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, complex background, multiple creatures, UI, border',
		width: 768,
		height: 768,
		steps: 28,
		cfg: 7.5
	},
	{
		id: 'watercolor-bestiary',
		name: 'Watercolor Bestiary',
		basePrompt:
			'watercolor fantasy bestiary creature, centered full body, soft paper texture, readable silhouette, white background, printable tabletop RPG asset',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, heavy background, multiple creatures, harsh digital render',
		width: 768,
		height: 768,
		steps: 24,
		cfg: 6.5
	},
	{
		id: 'paper-miniature',
		name: 'Paper Miniature',
		basePrompt:
			'front-facing paper miniature creature, full body, clean cutout silhouette, bright readable colors, white background, printable standee art',
		negativePrompt:
			'blurry, low quality, cropped, text, watermark, signature, complex background, multiple creatures, side view, top-down view',
		width: 768,
		height: 1024,
		steps: 26,
		cfg: 7
	}
];

export function getStylePreset(id: string) {
	return stylePresets.find((preset) => preset.id === id) ?? stylePresets[0];
}

export function buildCreaturePrompt(description: string, preset: StylePreset, format: CreatureFormat) {
	const formatPrompt =
		format === 'round-token'
			? 'single creature centered for a round token, no border, no shadow'
			: 'single creature centered for a foldable paper standee, full body, symmetrical pose';

	return `${description}, ${formatPrompt}, ${preset.basePrompt}`;
}
