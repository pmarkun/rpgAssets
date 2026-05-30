import type { StylePreset } from '$lib/creatures';

type PromptResponse = { prompt_id: string };
type HistoryResponse = Record<
	string,
	{
		outputs?: Record<string, { images?: Array<{ filename: string; subfolder: string; type: string }> }>;
	}
>;

const comfyUrl = process.env.COMFYUI_URL ?? 'http://127.0.0.1:8188';
const checkpoint = process.env.COMFYUI_CHECKPOINT ?? 'dreamshaper-8.safetensors';

function workflow(prompt: string, negativePrompt: string, preset: StylePreset, seed: number) {
	return {
		'3': {
			class_type: 'KSampler',
			inputs: {
				seed,
				steps: preset.steps,
				cfg: preset.cfg,
				sampler_name: 'euler',
				scheduler: 'normal',
				denoise: 1,
				model: ['4', 0],
				positive: ['6', 0],
				negative: ['7', 0],
				latent_image: ['5', 0]
			}
		},
		'4': {
			class_type: 'CheckpointLoaderSimple',
			inputs: { ckpt_name: checkpoint }
		},
		'5': {
			class_type: 'EmptyLatentImage',
			inputs: { width: preset.width, height: preset.height, batch_size: 1 }
		},
		'6': {
			class_type: 'CLIPTextEncode',
			inputs: { text: prompt, clip: ['4', 1] }
		},
		'7': {
			class_type: 'CLIPTextEncode',
			inputs: { text: negativePrompt, clip: ['4', 1] }
		},
		'8': {
			class_type: 'VAEDecode',
			inputs: { samples: ['3', 0], vae: ['4', 2] }
		},
		'9': {
			class_type: 'SaveImage',
			inputs: { filename_prefix: 'rpgassets_creature', images: ['8', 0] }
		}
	};
}

async function sleep(ms: number) {
	await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateCreatureImage(prompt: string, negativePrompt: string, preset: StylePreset, seed: number) {
	const queueResponse = await fetch(`${comfyUrl}/prompt`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ prompt: workflow(prompt, negativePrompt, preset, seed) })
	});

	if (!queueResponse.ok) {
		throw new Error(`ComfyUI recusou o workflow (${queueResponse.status}). Verifique COMFYUI_URL e COMFYUI_CHECKPOINT.`);
	}

	const queued = (await queueResponse.json()) as PromptResponse;

	for (let attempt = 0; attempt < 120; attempt += 1) {
		await sleep(1000);
		const historyResponse = await fetch(`${comfyUrl}/history/${queued.prompt_id}`);
		if (!historyResponse.ok) continue;

		const history = (await historyResponse.json()) as HistoryResponse;
		const run = history[queued.prompt_id];
		const output = Object.values(run?.outputs ?? {}).flatMap((item) => item.images ?? [])[0];

		if (output) {
			const imageUrl = new URL(`${comfyUrl}/view`);
			imageUrl.searchParams.set('filename', output.filename);
			imageUrl.searchParams.set('subfolder', output.subfolder);
			imageUrl.searchParams.set('type', output.type);

			const imageResponse = await fetch(imageUrl);
			if (!imageResponse.ok) throw new Error(`ComfyUI gerou a imagem, mas nao foi possivel baixar (${imageResponse.status}).`);
			return imageResponse.arrayBuffer();
		}
	}

	throw new Error('Tempo esgotado esperando a geracao no ComfyUI.');
}
