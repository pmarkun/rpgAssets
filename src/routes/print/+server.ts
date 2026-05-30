import { error } from '@sveltejs/kit';
import { getAsset } from '$lib/server/storage';
import { buildA4CreatureSheet } from '$lib/server/print';
import type { RequestHandler } from './$types';

function printQuantity(value: string | null) {
	const quantity = Number(value ?? 1);
	if (!Number.isFinite(quantity)) return 1;
	return Math.min(Math.max(Math.floor(quantity), 1), 99);
}

export const GET: RequestHandler = async ({ url }) => {
	const ids = url.searchParams.getAll('id');
	const showNameplates = url.searchParams.get('nameplates') === 'on';
	const entries = (
		await Promise.all(
			ids.map(async (id) => {
				const asset = await getAsset(id);
				const quantity = printQuantity(url.searchParams.get(`qty-${id}`));
				return asset ? { asset, quantity } : undefined;
			})
		)
	).filter((entry) => entry !== undefined);
	if (entries.length === 0) error(400, 'Selecione pelo menos um asset para imprimir.');

	const pdf = await buildA4CreatureSheet(entries, showNameplates);
	const body = new ArrayBuffer(pdf.byteLength);
	new Uint8Array(body).set(pdf);

	return new Response(body, {
		headers: {
			'content-type': 'application/pdf',
			'content-disposition': 'attachment; filename="rpg-creatures-a4.pdf"'
		}
	});
};
