import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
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
	margin: mmToPt(7),
	gap: mmToPt(1.5)
};

function fitImage(imageWidth: number, imageHeight: number, boxWidth: number, boxHeight: number) {
	const scale = Math.min((boxWidth * 0.92) / imageWidth, (boxHeight * 0.92) / imageHeight);
	return { width: imageWidth * scale, height: imageHeight * scale };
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

		const imageBytes = await readAssetImage(asset);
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
