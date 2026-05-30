import { fail } from '@sveltejs/kit';
import { buildCreaturePrompts, type CreatureFormat, type CreatureSize } from '$lib/creatures';
import { generateCreatureImage } from '$lib/server/comfyui';
import { listPromptLibrary } from '$lib/server/prompt-library';
import { generationPresetFromSettings, loadSettings } from '$lib/server/settings';
import { assetImagePath, deleteAsset, listAssets, saveAsset } from '$lib/server/storage';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const settings = await loadSettings();
	return {
		assets: await listAssets(),
		promptLibrary: await listPromptLibrary(),
		settings
	};
};

export const actions: Actions = {
	generate: async ({ request }) => {
		const data = await request.formData();
		const name = String(data.get('name') ?? '').trim();
		const description = String(data.get('description') ?? '').trim();
		const size = String(data.get('size') ?? 'medium') as CreatureSize;
		const format = String(data.get('format') ?? 'paper-mini') as CreatureFormat;
		const settings = await loadSettings();
		const seedInput = String(data.get('seed') ?? '').trim();
		const seed = seedInput ? Number(seedInput) : Math.floor(Math.random() * 2_147_483_647);

		if (!name || !description) {
			return fail(400, { error: 'Informe nome e descricao visual da criatura.' });
		}
		if (!Number.isInteger(seed) || seed < 0) {
			return fail(400, { error: 'Seed precisa ser um inteiro positivo.' });
		}

		const preset = generationPresetFromSettings(settings);
		const prompts = buildCreaturePrompts(name, description, preset);

		try {
			const image = await generateCreatureImage(settings.comfyUrl, prompts.positivePrompt, prompts.negativePrompt, preset, seed, settings.checkpoint);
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
					prompt: prompts.positivePrompt,
					negativePrompt: prompts.negativePrompt,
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
