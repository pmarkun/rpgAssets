import { fail } from '@sveltejs/kit';
import {
	listCheckpoints,
	listLoras,
	listStylePresets,
	loadSettings,
	parseStylePreset,
	saveSettings,
	saveStylePresets,
	slugifyStyleId,
	validStylePreset,
	type VramMode
} from '$lib/server/settings';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	settings: await loadSettings(),
	styles: await listStylePresets(),
	checkpoints: await listCheckpoints(),
	loras: await listLoras()
});

export const actions: Actions = {
	saveSettings: async ({ request }) => {
		const data = await request.formData();
		const comfyUrl = String(data.get('comfyUrl') ?? '').trim();
		const checkpoint = String(data.get('checkpoint') ?? '').trim();
		const defaultStyleId = String(data.get('defaultStyleId') ?? '').trim();
		const vramMode = String(data.get('vramMode') ?? 'normal') as VramMode;

		if (!comfyUrl || !checkpoint || !defaultStyleId) {
			return fail(400, { error: 'Preencha URL do ComfyUI, modelo e estilo padrao.' });
		}

		await saveSettings({
			comfyUrl,
			checkpoint,
			defaultStyleId,
			vramMode: ['normal', 'lowvram', 'highvram'].includes(vramMode) ? vramMode : 'normal',
			keepModelLoaded: data.get('keepModelLoaded') === 'on'
		});
	},
	saveStyle: async ({ request }) => {
		const data = await request.formData();
		const style = parseStylePreset(data);
		if (!validStylePreset(style)) {
			return fail(400, { error: 'Estilo invalido. Verifique nome, prompts, dimensoes, steps e CFG.' });
		}

		const styles = await listStylePresets();
		const existingIndex = styles.findIndex((item) => item.id === style.id);
		if (existingIndex >= 0) {
			styles[existingIndex] = style;
		} else {
			styles.push(style);
		}
		await saveStylePresets(styles);
	},
	duplicateStyle: async ({ request }) => {
		const data = await request.formData();
		const id = String(data.get('id') ?? '');
		const styles = await listStylePresets();
		const style = styles.find((item) => item.id === id);
		if (!style) return fail(404, { error: 'Estilo nao encontrado.' });

		const copyName = `${style.name} Copy`;
		styles.push({ ...style, id: `${slugifyStyleId(copyName)}-${crypto.randomUUID().slice(0, 8)}`, name: copyName });
		await saveStylePresets(styles);
	},
	deleteStyle: async ({ request }) => {
		const data = await request.formData();
		const id = String(data.get('id') ?? '');
		const styles = await listStylePresets();
		if (styles.length <= 1) return fail(400, { error: 'Mantenha pelo menos um estilo.' });

		await saveStylePresets(styles.filter((style) => style.id !== id));
		const settings = await loadSettings();
		if (settings.defaultStyleId === id) {
			await saveSettings({ ...settings, defaultStyleId: styles.find((style) => style.id !== id)?.id ?? styles[0].id });
		}
	}
};
