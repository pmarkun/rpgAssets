import { fail } from '@sveltejs/kit';
import {
	listCheckpoints,
	listLoras,
	loadSettings,
	saveSettings,
	type VramMode
} from '$lib/server/settings';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	settings: await loadSettings(),
	checkpoints: await listCheckpoints(),
	loras: await listLoras()
});

export const actions: Actions = {
		saveSettings: async ({ request }) => {
		const data = await request.formData();
		const comfyUrl = String(data.get('comfyUrl') ?? '').trim();
		const checkpoint = String(data.get('checkpoint') ?? '').trim();
		const loraName = String(data.get('loraName') ?? '').trim();
		const loraStrength = Number(data.get('loraStrength') ?? 0.8);
		const vramMode = String(data.get('vramMode') ?? 'normal') as VramMode;

		if (!comfyUrl || !checkpoint || !Number.isFinite(loraStrength) || loraStrength < 0 || loraStrength > 2) {
			return fail(400, { error: 'Preencha URL do ComfyUI, modelo e forca da LoRA entre 0 e 2.' });
		}

		await saveSettings({
			comfyUrl,
			checkpoint,
			loraName,
			loraStrength,
			vramMode: ['normal', 'lowvram', 'highvram'].includes(vramMode) ? vramMode : 'normal',
			keepModelLoaded: data.get('keepModelLoaded') === 'on'
		});
	}
};
