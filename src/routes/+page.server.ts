import { fail } from '@sveltejs/kit';
import { buildCreaturePrompt, getStylePreset, stylePresets, type CreatureFormat, type CreatureSize } from '$lib/creatures';
import { generateCreatureImage } from '$lib/server/comfyui';
import { assetImagePath, deleteAsset, listAssets, saveAsset } from '$lib/server/storage';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	assets: await listAssets(),
	stylePresets
});

export const actions: Actions = {
	generate: async ({ request }) => {
		const data = await request.formData();
		const name = String(data.get('name') ?? '').trim();
		const description = String(data.get('description') ?? '').trim();
		const size = String(data.get('size') ?? 'medium') as CreatureSize;
		const format = String(data.get('format') ?? 'round-token') as CreatureFormat;
		const stylePresetId = String(data.get('stylePresetId') ?? stylePresets[0].id);
		const seedInput = String(data.get('seed') ?? '').trim();
		const seed = seedInput ? Number(seedInput) : Math.floor(Math.random() * 2_147_483_647);

		if (!name || !description) {
			return fail(400, { error: 'Informe nome e descricao visual da criatura.' });
		}
		if (!Number.isInteger(seed) || seed < 0) {
			return fail(400, { error: 'Seed precisa ser um inteiro positivo.' });
		}

		const preset = getStylePreset(stylePresetId);
		const prompt = buildCreaturePrompt(description, preset, format);

		try {
			const image = await generateCreatureImage(prompt, preset.negativePrompt, preset, seed);
			const id = crypto.randomUUID();
			await saveAsset(
				{
					id,
					kind: 'creature',
					name,
					description,
					size,
					format,
					stylePresetId: preset.id,
					seed,
					prompt,
					negativePrompt: preset.negativePrompt,
					width: preset.width,
					height: preset.height,
					imagePath: assetImagePath(id),
					createdAt: new Date().toISOString()
				},
				image
			);
		} catch (error) {
			return fail(502, { error: error instanceof Error ? error.message : 'Falha ao gerar imagem.' });
		}
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		await deleteAsset(String(data.get('id') ?? ''));
	}
};
