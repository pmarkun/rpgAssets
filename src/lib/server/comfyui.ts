import type { StylePreset } from '$lib/creatures';

type PromptResponse = { prompt_id: string };
type HistoryResponse = Record<
	string,
	{
		outputs?: Record<string, { images?: Array<{ filename: string; subfolder: string; type: string }> }>;
	}
>;

function workflow(prompt: string, negativePrompt: string, preset: StylePreset, seed: number, checkpoint: string) {
	const usesLora = Boolean(preset.loraName);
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
				model: [usesLora ? '10' : '4', 0],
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
			inputs: { text: prompt, clip: [usesLora ? '10' : '4', 1] }
		},
		'7': {
			class_type: 'CLIPTextEncode',
			inputs: { text: negativePrompt, clip: [usesLora ? '10' : '4', 1] }
		},
		'8': {
			class_type: 'VAEDecode',
			inputs: { samples: ['3', 0], vae: ['4', 2] }
		},
		'9': {
			class_type: 'SaveImage',
			inputs: { filename_prefix: 'rpgassets_creature', images: ['8', 0] }
		},
		...(usesLora
			? {
					'10': {
						class_type: 'LoraLoader',
						inputs: {
							model: ['4', 0],
							clip: ['4', 1],
							lora_name: preset.loraName,
							strength_model: preset.loraStrength ?? 0.8,
							strength_clip: preset.loraStrength ?? 0.8
						}
					}
				}
			: {})
	};
}

async function sleep(ms: number) {
	await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateCreatureImage(
	comfyUrl: string,
	prompt: string,
	negativePrompt: string,
	preset: StylePreset,
	seed: number,
	checkpoint: string
) {
	const queueResponse = await fetch(`${comfyUrl}/prompt`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ prompt: workflow(prompt, negativePrompt, preset, seed, checkpoint) })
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
