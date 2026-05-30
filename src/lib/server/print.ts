import { PDFDocument, rgb } from 'pdf-lib';
import { creatureSizes, type CreatureAsset } from '$lib/creatures';
import { readAssetImage } from './storage';

const mmToPt = (mm: number) => (mm / 25.4) * 72;

export async function buildA4CreatureSheet(assets: CreatureAsset[]) {
	const pdf = await PDFDocument.create();
	const page = pdf.addPage([mmToPt(210), mmToPt(297)]);
	const margin = mmToPt(12);
	const gap = mmToPt(6);
	let x = margin;
	let y = page.getHeight() - margin;

	for (const asset of assets) {
		const size = mmToPt(creatureSizes[asset.size].printMm);
		if (x + size > page.getWidth() - margin) {
			x = margin;
			y -= size + gap + mmToPt(8);
		}
		if (y - size < margin) break;

		const imageBytes = await readAssetImage(asset);
		const image = await pdf.embedPng(imageBytes);
		const drawY = y - size;
		page.drawImage(image, { x, y: drawY, width: size, height: size });

		page.drawRectangle({
			x,
			y: drawY,
			width: size,
			height: size,
			borderColor: rgb(0.15, 0.15, 0.15),
			borderWidth: 0.5
		});

		x += size + gap;
	}

	return pdf.save();
}
