import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const promptLibraryDir = path.join(process.cwd(), 'prompt_library');
const stopWords = new Set([
	'a',
	'an',
	'and',
	'are',
	'as',
	'at',
	'behind',
	'by',
	'for',
	'from',
	'has',
	'have',
	'her',
	'him',
	'his',
	'holding',
	'in',
	'into',
	'is',
	'it',
	'its',
	'of',
	'on',
	'or',
	'the',
	'their',
	'them',
	'to',
	'up',
	'with'
]);

function addCount(map, key) {
	map.set(key, (map.get(key) ?? 0) + 1);
}

function percent(value, total) {
	return `${Math.round((value / total) * 100)}%`;
}

function normalizeToken(value) {
	return value
		.toLowerCase()
		.replace(/[’']/g, '')
		.replace(/[^a-z0-9-]/g, '')
		.trim();
}

function relevantToken(value) {
	return value.length >= 2 && !stopWords.has(value) && !/^\d+$/.test(value);
}

function topEntries(map, totalPrompts, minPromptCoverage, limit) {
	return [...map.entries()]
		.filter(([, count]) => count >= minPromptCoverage)
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, limit)
		.map(([term, count]) => ({ term, count, coverage: percent(count, totalPrompts) }));
}

function printSection(title, entries) {
	console.log(`\n${title}`);
	console.log('-'.repeat(title.length));
	if (entries.length === 0) {
		console.log('(none)');
		return;
	}
	for (const entry of entries) {
		console.log(`${entry.term.padEnd(28)} ${String(entry.count).padStart(3)} prompts  ${entry.coverage}`);
	}
}

async function main() {
	if (!existsSync(promptLibraryDir)) {
		throw new Error(`Prompt library not found: ${promptLibraryDir}`);
	}

	const files = (await readdir(promptLibraryDir)).filter((name) => name.endsWith('.txt')).sort((a, b) => a.localeCompare(b));
	const tagCounts = new Map();
	const tokenCounts = new Map();
	const bigramCounts = new Map();
	const trigramCounts = new Map();

	for (const file of files) {
		const prompt = (await readFile(path.join(promptLibraryDir, file), 'utf8')).trim();
		const tags = prompt
			.split(',')
			.map((tag) => tag.trim().toLowerCase().replace(/\s+/g, ' '))
			.filter(Boolean);
		const uniqueTags = new Set(tags);
		for (const tag of uniqueTags) addCount(tagCounts, tag);

		const tokens = tags.flatMap((tag) => tag.split(/\s+/).map(normalizeToken).filter(relevantToken));
		const uniqueTokens = new Set(tokens);
		for (const token of uniqueTokens) addCount(tokenCounts, token);

		const uniqueBigrams = new Set();
		const uniqueTrigrams = new Set();
		for (let index = 0; index < tokens.length - 1; index += 1) {
			uniqueBigrams.add(`${tokens[index]} ${tokens[index + 1]}`);
		}
		for (let index = 0; index < tokens.length - 2; index += 1) {
			uniqueTrigrams.add(`${tokens[index]} ${tokens[index + 1]} ${tokens[index + 2]}`);
		}
		for (const bigram of uniqueBigrams) addCount(bigramCounts, bigram);
		for (const trigram of uniqueTrigrams) addCount(trigramCounts, trigram);
	}

	const totalPrompts = files.length;
	const commonThreshold = Math.max(2, Math.ceil(totalPrompts * 0.2));
	const strongThreshold = Math.max(2, Math.ceil(totalPrompts * 0.5));

	console.log(`Prompt library: ${totalPrompts} prompts`);
	console.log(`Common threshold: ${commonThreshold} prompts (${percent(commonThreshold, totalPrompts)})`);
	console.log(`Strong threshold: ${strongThreshold} prompts (${percent(strongThreshold, totalPrompts)})`);

	printSection('Tags in at least 50% of prompts', topEntries(tagCounts, totalPrompts, strongThreshold, 40));
	printSection('Tags in at least 20% of prompts', topEntries(tagCounts, totalPrompts, commonThreshold, 80));
	printSection('Words in at least 50% of prompts', topEntries(tokenCounts, totalPrompts, strongThreshold, 50));
	printSection('Words in at least 20% of prompts', topEntries(tokenCounts, totalPrompts, commonThreshold, 80));
	printSection('Common two-word phrases', topEntries(bigramCounts, totalPrompts, commonThreshold, 50));
	printSection('Common three-word phrases', topEntries(trigramCounts, totalPrompts, commonThreshold, 50));
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
});
