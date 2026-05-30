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
	gap: 0,
	foldOverhang: 2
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

function drawFoldLine(page: ReturnType<PDFDocument['addPage']>, x: number, y: number, width: number) {
	page.drawLine({
		start: { x: x - mini.foldOverhang, y },
		end: { x: x + width + mini.foldOverhang, y },
		color: rgb(0, 0, 0),
		thickness: 0.45
	});
}

function drawMiniGuides(
	page: ReturnType<PDFDocument['addPage']>,
	options: { x: number; y: number; width: number; height: number; tabHeight: number; faceHeight: number }
) {
	const { x, y, width, height, tabHeight, faceHeight } = options;
	drawCutLine(page, x, y, x + width, y);
	drawCutLine(page, x + width, y, x + width, y + height);
	drawCutLine(page, x + width, y + height, x, y + height);
	drawCutLine(page, x, y + height, x, y);
	drawFoldLine(page, x, y + tabHeight, width);
	drawFoldLine(page, x, y + tabHeight + faceHeight, width);
	drawFoldLine(page, x, y + tabHeight + faceHeight * 2, width);
}

function drawLowerFace(
	page: ReturnType<PDFDocument['addPage']>,
	options: {
		x: number;
		faceY: number;
		image: Awaited<ReturnType<PDFDocument['embedPng']>>;
		font: Awaited<ReturnType<PDFDocument['embedFont']>>;
		name: string;
		showNameplate: boolean;
	}
) {
	const { x, faceY, image, font, name, showNameplate } = options;
	const fitted = fitImage(image.width, image.height, mini.columnWidth, mini.artHeight);
	const imageX = x + (mini.columnWidth - fitted.width) / 2;
	const imageY = faceY + (showNameplate ? mini.nameplateHeight : 0) + (mini.artHeight - fitted.height) / 2;

	page.drawImage(image, { x: imageX, y: imageY, width: fitted.width, height: fitted.height });

	if (showNameplate) {
		const textSize = 6;
		const textWidth = font.widthOfTextAtSize(name, textSize);
		page.drawText(name, {
			x: x + Math.max((mini.columnWidth - textWidth) / 2, 2),
			y: faceY + 2.5,
			size: textSize,
			font,
			color: rgb(0, 0, 0),
			maxWidth: mini.columnWidth - 4
		});
	}
}

function drawUpperFace(
	page: ReturnType<PDFDocument['addPage']>,
	options: {
		x: number;
		faceY: number;
		faceHeight: number;
		image: Awaited<ReturnType<PDFDocument['embedPng']>>;
		font: Awaited<ReturnType<PDFDocument['embedFont']>>;
		name: string;
		showNameplate: boolean;
	}
) {
	const { x, faceY, faceHeight, image, font, name, showNameplate } = options;
	const fitted = fitImage(image.width, image.height, mini.columnWidth, mini.artHeight);
	const imageLocalX = (mini.columnWidth - fitted.width) / 2;
	const imageLocalY = (showNameplate ? mini.nameplateHeight : 0) + (mini.artHeight - fitted.height) / 2;

	page.drawImage(image, {
		x: x + mini.columnWidth - imageLocalX,
		y: faceY + faceHeight - imageLocalY,
		width: fitted.width,
		height: fitted.height,
		rotate: degrees(180)
	});

	if (showNameplate) {
		const textSize = 6;
		const textWidth = font.widthOfTextAtSize(name, textSize);
		const textLocalX = Math.max((mini.columnWidth - textWidth) / 2, 2);
		const textLocalY = 2.5;
		page.drawText(name, {
			x: x + mini.columnWidth - textLocalX,
			y: faceY + faceHeight - textLocalY,
			size: textSize,
			font,
			color: rgb(0, 0, 0),
			maxWidth: mini.columnWidth - 4,
			rotate: degrees(180)
		});
	}
}

export async function buildA4CreatureSheet(entries: PrintEntry[], showNameplates: boolean) {
	const pdf = await PDFDocument.create();
	let page = pdf.addPage([mmToPt(210), mmToPt(297)]);
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const tabHeight = mini.artHeight / 3;
	const faceHeight = mini.artHeight + (showNameplates ? mini.nameplateHeight : 0);
	const cellHeight = tabHeight + faceHeight * 2 + tabHeight;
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
		const lowerFaceY = y + tabHeight;
		const upperFaceY = lowerFaceY + faceHeight;

		const imageBytes = trimLightMargins(await readAssetImage(asset));
		const image = await pdf.embedPng(imageBytes);
		drawUpperFace(page, { x, faceY: upperFaceY, faceHeight, image, font, name: asset.name, showNameplate: showNameplates });
		drawLowerFace(page, { x, faceY: lowerFaceY, image, font, name: asset.name, showNameplate: showNameplates });

		drawMiniGuides(page, { x, y, width: mini.columnWidth, height: cellHeight, tabHeight, faceHeight });

		x += mini.columnWidth + mini.gap;
	}

	return pdf.save();
}
