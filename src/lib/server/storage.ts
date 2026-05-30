import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CreatureAsset } from '$lib/creatures';

const storageDir = path.join(process.cwd(), 'storage');
const assetsDir = path.join(storageDir, 'assets');
const indexPath = path.join(storageDir, 'assets.json');

async function ensureStorage() {
	await mkdir(assetsDir, { recursive: true });
	if (!existsSync(indexPath)) {
		await writeFile(indexPath, '[]', 'utf8');
	}
}

export async function listAssets(): Promise<CreatureAsset[]> {
	await ensureStorage();
	const raw = await readFile(indexPath, 'utf8');
	return JSON.parse(raw) as CreatureAsset[];
}

export async function saveAsset(asset: CreatureAsset, image: ArrayBuffer) {
	await ensureStorage();
	await writeFile(path.join(process.cwd(), asset.imagePath), Buffer.from(image));
	const assets = await listAssets();
	assets.unshift(asset);
	await writeFile(indexPath, JSON.stringify(assets, null, 2), 'utf8');
}

export async function deleteAsset(id: string) {
	const assets = await listAssets();
	const asset = assets.find((item) => item.id === id);
	if (asset) {
		await unlink(path.join(process.cwd(), asset.imagePath)).catch(() => undefined);
	}
	await writeFile(indexPath, JSON.stringify(assets.filter((item) => item.id !== id), null, 2), 'utf8');
}

export async function getAsset(id: string) {
	return (await listAssets()).find((asset) => asset.id === id);
}

export async function readAssetImage(asset: CreatureAsset) {
	return readFile(path.join(process.cwd(), asset.imagePath));
}

export function assetImagePath(id: string) {
	return path.join('storage', 'assets', `${id}.png`);
}
