import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { PNG } from 'pngjs';
import type { CreatureAsset } from '$lib/creatures';
import { readAssetImage } from './storage';

const mmToPt = (mm: number) => (mm / 25.4) * 72;
const inchToPt = (inch: number) => inch * 72;

export type PrintEntry = {
	asset: CreatureAsset;
	quantity: number;
};

const mini = {
	columnWidth: inchToPt(0.85),
	artHeight: inchToPt(0.94),
	nameplateHeight: inchToPt(0.125),
	margin: mmToPt(10),
	gap: 0
};

function fitImage(imageWidth: number, imageHeight: number, boxWidth: number, boxHeight: number) {
	const scale = Math.min((boxWidth * 0.98) / imageWidth, (boxHeight * 0.98) / imageHeight);
	return { width: imageWidth * scale, height: imageHeight * scale };
}

function isBackgroundPixel(data: Buffer, index: number) {
	const alpha = data[index + 3];
	const red = data[index];
	const green = data[index + 1];
	const blue = data[index + 2];
	return alpha < 16 || (red > 238 && green > 238 && blue > 238);
}

function trimLightMargins(imageBytes: Buffer) {
	const source = PNG.sync.read(imageBytes);
	let minX = source.width;
	let minY = source.height;
	let maxX = -1;
	let maxY = -1;

	for (let y = 0; y < source.height; y += 1) {
		for (let x = 0; x < source.width; x += 1) {
			const index = (source.width * y + x) << 2;
			if (!isBackgroundPixel(source.data, index)) {
				minX = Math.min(minX, x);
				minY = Math.min(minY, y);
				maxX = Math.max(maxX, x);
				maxY = Math.max(maxY, y);
			}
		}
	}

	if (maxX < minX || maxY < minY) return imageBytes;

	const padding = 8;
	minX = Math.max(minX - padding, 0);
	minY = Math.max(minY - padding, 0);
	maxX = Math.min(maxX + padding, source.width - 1);
	maxY = Math.min(maxY + padding, source.height - 1);

	const width = maxX - minX + 1;
	const height = maxY - minY + 1;
	const trimmed = new PNG({ width, height, colorType: 6 });

	for (let y = 0; y < height; y += 1) {
		for (let x = 0; x < width; x += 1) {
			const sourceIndex = (source.width * (minY + y) + minX + x) << 2;
			const targetIndex = (width * y + x) << 2;
			source.data.copy(trimmed.data, targetIndex, sourceIndex, sourceIndex + 4);
		}
	}

	return PNG.sync.write(trimmed);
}

function drawCutLine(page: ReturnType<PDFDocument['addPage']>, x1: number, y1: number, x2: number, y2: number) {
	page.drawLine({
		start: { x: x1, y: y1 },
		end: { x: x2, y: y2 },
		color: rgb(0, 0, 0),
		thickness: 0.35,
		dashArray: [2, 2]
	});
}

function drawMiniBox(
	page: ReturnType<PDFDocument['addPage']>,
	options: { x: number; y: number; width: number; height: number }
) {
	const { x, y, width, height } = options;
	drawCutLine(page, x, y, x + width, y);
	drawCutLine(page, x + width, y, x + width, y + height);
	drawCutLine(page, x + width, y + height, x, y + height);
	drawCutLine(page, x, y + height, x, y);
	page.drawLine({
		start: { x, y: y + mini.artHeight },
		end: { x: x + width, y: y + mini.artHeight },
		color: rgb(0, 0, 0),
		thickness: 0.45
	});
}

export async function buildA4CreatureSheet(entries: PrintEntry[], showNameplates: boolean) {
	const pdf = await PDFDocument.create();
	let page = pdf.addPage([mmToPt(210), mmToPt(297)]);
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const cellHeight = mini.artHeight * 2 + (showNameplates ? mini.nameplateHeight : 0);
	let x = mini.margin;
	let top = page.getHeight() - mini.margin;
	const printableRight = page.getWidth() - mini.margin;
	const printableBottom = mini.margin;
	const queue = entries.flatMap((entry) => Array.from({ length: entry.quantity }, () => entry.asset));

	for (const asset of queue) {
		if (x + mini.columnWidth > printableRight) {
			x = mini.margin;
			top -= cellHeight + mini.gap;
		}
		if (top - cellHeight < printableBottom) {
			page = pdf.addPage([mmToPt(210), mmToPt(297)]);
			x = mini.margin;
			top = page.getHeight() - mini.margin;
		}

		const y = top - cellHeight;
		const lowerArtY = y + (showNameplates ? mini.nameplateHeight : 0);
		const upperArtY = lowerArtY + mini.artHeight;

		const imageBytes = trimLightMargins(await readAssetImage(asset));
		const image = await pdf.embedPng(imageBytes);
		const fitted = fitImage(image.width, image.height, mini.columnWidth, mini.artHeight);
		const imageX = x + (mini.columnWidth - fitted.width) / 2;
		const lowerImageY = lowerArtY + (mini.artHeight - fitted.height) / 2;
		const upperImageY = upperArtY + (mini.artHeight - fitted.height) / 2;

		page.drawImage(image, {
			x: imageX + fitted.width,
			y: upperImageY + fitted.height,
			width: fitted.width,
			height: fitted.height,
			rotate: degrees(180)
		});
		page.drawImage(image, {
			x: imageX,
			y: lowerImageY,
			width: fitted.width,
			height: fitted.height
		});

		drawMiniBox(page, { x, y, width: mini.columnWidth, height: cellHeight });

		if (showNameplates) {
			page.drawText(asset.name, {
				x: x + 2,
				y: y + 2.5,
				size: 6,
				font,
				color: rgb(0, 0, 0),
				maxWidth: mini.columnWidth - 4
			});
		}

		x += mini.columnWidth + mini.gap;
	}

	return pdf.save();
}
