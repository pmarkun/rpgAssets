import { error } from '@sveltejs/kit';
import { getAsset, readAssetImage } from '$lib/server/storage';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const asset = await getAsset(params.id);
	if (!asset) error(404, 'Asset nao encontrado');

	return new Response(await readAssetImage(asset), {
		headers: { 'content-type': 'image/png', 'cache-control': 'no-store' }
	});
};
