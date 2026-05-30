import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

export type PromptLibraryEntry = {
	id: string;
	name: string;
	prompt: string;
};

const promptLibraryDir = path.join(process.cwd(), 'prompt_library');

function normalizeName(filename: string) {
	return filename
		.replace(/\.txt$/i, '')
		.replace(/[_-]?\s*\d{1,2}\s*[-_]?\s*\d{1,2}$/i, '')
		.replace(/\s+/g, ' ')
		.trim();
}

function normalizeId(value: string) {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export async function listPromptLibrary(): Promise<PromptLibraryEntry[]> {
	if (!existsSync(promptLibraryDir)) return [];
	const entries = await readdir(promptLibraryDir, { withFileTypes: true });
	const prompts = await Promise.all(
		entries
			.filter((entry) => entry.isFile() && entry.name.endsWith('.txt'))
			.map(async (entry) => {
				const name = normalizeName(entry.name);
				return {
					id: normalizeId(name),
					name,
					prompt: (await readFile(path.join(promptLibraryDir, entry.name), 'utf8')).trim()
				};
			})
	);

	return prompts.sort((a, b) => a.name.localeCompare(b.name));
}
