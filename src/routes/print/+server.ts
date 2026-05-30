import { error } from '@sveltejs/kit';
import { getAsset } from '$lib/server/storage';
import { buildA4CreatureSheet } from '$lib/server/print';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const ids = url.searchParams.getAll('id');
	const assets = (await Promise.all(ids.map((id) => getAsset(id)))).filter((asset) => asset !== undefined);
	if (assets.length === 0) error(400, 'Selecione pelo menos um asset para imprimir.');

	const pdf = await buildA4CreatureSheet(assets);
	const body = new ArrayBuffer(pdf.byteLength);
	new Uint8Array(body).set(pdf);

	return new Response(body, {
		headers: {
			'content-type': 'application/pdf',
			'content-disposition': 'attachment; filename="rpg-creatures-a4.pdf"'
		}
	});
};
