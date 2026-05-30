<script lang="ts">
	import { creatureFormats, creatureSizes, type CreatureFormat } from '$lib/creatures';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let name = $state('');
	let description = $state('');
	let lastSuggestedPrompt = $state('');
	let selectedPromptName = $state('');

	const promptSuggestions = $derived.by(() => {
		const query = name.trim().toLowerCase();
		if (query.length < 2) return [];
		return data.promptLibrary
			.filter((entry) => entry.name.toLowerCase().includes(query) || entry.prompt.toLowerCase().includes(query))
			.slice(0, 6);
	});

	function formatLabel(format: string) {
		return creatureFormats[format as CreatureFormat]?.label ?? creatureFormats['paper-mini'].label;
	}

	function usePromptSuggestion(prompt: string, promptName: string) {
		description = prompt;
		lastSuggestedPrompt = prompt;
		selectedPromptName = promptName;
	}

	function maybeUseBestPrompt() {
		const [suggestion] = promptSuggestions;
		if (!suggestion) return;
		if (description.trim() && description !== lastSuggestedPrompt) return;
		usePromptSuggestion(suggestion.prompt, suggestion.name);
	}
</script>

<svelte:head>
	<title>RPG Assets Print and Play</title>
	<meta
		name="description"
		content="Gere criaturas consistentes para RPG print and play usando ComfyUI local."
	/>
</svelte:head>

<main class="shell">
	<section class="hero">
		<div>
			<p class="eyebrow">Print and play local</p>
			<h1>Crie criaturas prontas para imprimir</h1>
			<p>
				Gere a arte da criatura no ComfyUI e monte paper minis tradicionais em A4 com dobra,
				verso rotacionado, quantidade e linhas de corte.
			</p>
		</div>
		<a class="settings-link" href="/settings">Configurar modelo e estilos</a>
	</section>

	<section class="grid">
		<form method="POST" action="?/generate" class="panel">
			<h2>Nova criatura</h2>
			{#if form?.error}
				<p class="error">{form.error}</p>
			{/if}

			<label>
				Nome
				<input bind:value={name} oninput={maybeUseBestPrompt} name="name" placeholder="Goblin - Warrior" required />
			</label>
			{#if promptSuggestions.length > 0}
				<div class="prompt-suggestions">
					{#each promptSuggestions as suggestion}
						<button type="button" class:active={suggestion.name === selectedPromptName} onclick={() => usePromptSuggestion(suggestion.prompt, suggestion.name)}>
							{suggestion.name}
						</button>
					{/each}
				</div>
			{/if}

			<label>
				Descricao visual
				<textarea
					bind:value={description}
					name="description"
					placeholder="Digite um prompt ou comece pelo nome para carregar um prompt da biblioteca"
					required
				></textarea>
			</label>
			{#if selectedPromptName}
				<p class="hint">Prompt carregado de: {selectedPromptName}</p>
			{/if}

			<div class="fields">
				<label>
					Tamanho fisico
					<select name="size">
						{#each Object.entries(creatureSizes) as [value, size]}
							<option value={value}>{size.label}</option>
						{/each}
					</select>
				</label>

				<label>
					Formato
					<select name="format">
						{#each Object.entries(creatureFormats) as [value, format]}
							<option value={value}>{format.label}</option>
						{/each}
					</select>
				</label>
			</div>

			<label>
				Estilo
				<select name="stylePresetId">
					{#each data.stylePresets as preset}
						<option value={preset.id} selected={preset.id === data.settings.defaultStyleId}>{preset.name}</option>
					{/each}
				</select>
			</label>

			<label>
				Seed opcional
				<input name="seed" inputmode="numeric" placeholder="Aleatoria se vazio" />
			</label>

			<button>Gerar no ComfyUI</button>
			<p class="hint">Modelo: {data.settings.checkpoint}</p>
			<p class="hint">O ComfyUI gera apenas a arte frontal. A folha imprimivel e montada pelo app.</p>
		</form>

		<section class="gallery">
			<form id="print-form" method="GET" action="/print"></form>
			<div class="gallery-head">
				<h2>Galeria</h2>
				<label class="nameplate">
					<input form="print-form" type="checkbox" name="nameplates" checked />
					Nameplate
				</label>
				<button form="print-form" class="print">Montar folha A4</button>
			</div>
			{#if data.assets.length === 0}
				<div class="empty">Nenhuma criatura gerada ainda.</div>
			{:else}
				<div class="cards">
					{#each data.assets as asset}
						<article class="card">
							<img src={`/asset-images/${asset.id}`} alt={asset.name} />
							<div class="card-body">
								<div class="print-controls">
									<label class="select">
										<input form="print-form" type="checkbox" name="id" value={asset.id} />
										Selecionar
									</label>
									<label class="qty">
										Qtd.
										<input form="print-form" type="number" name={`qty-${asset.id}`} min="1" max="99" value="1" />
									</label>
								</div>
								<h3>{asset.name}</h3>
								<p>{creatureSizes[asset.size].label} · {formatLabel(asset.format)}</p>
								<details>
									<summary>Prompt e seed</summary>
									<code>seed: {asset.seed}</code>
									<p>{asset.prompt}</p>
								</details>
								<form method="POST" action="?/delete">
									<input type="hidden" name="id" value={asset.id} />
									<button class="danger">Apagar</button>
								</form>
							</div>
						</article>
					{/each}
				</div>
			{/if}
		</section>
	</section>
</main>

<style>
	:global(body) {
		margin: 0;
		font-family: Inter, ui-sans-serif, system-ui, sans-serif;
		color: #241b16;
		background: #f4ead8;
	}

	.shell {
		max-width: 1180px;
		margin: 0 auto;
		padding: 32px 20px 56px;
	}

	.hero,
	.panel,
	.card,
	.empty {
		border: 1px solid #d6c3a5;
		box-shadow: 0 18px 60px rgb(57 35 19 / 0.09);
		background: #fffaf0;
	}

	.hero {
		display: flex;
		justify-content: space-between;
		gap: 24px;
		align-items: end;
		padding: 32px;
		border-radius: 28px;
		margin-bottom: 24px;
	}

	.eyebrow {
		margin: 0 0 8px;
		font-size: 0.78rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #8d4d26;
	}

	h1,
	h2,
	h3,
	p {
		margin-top: 0;
	}

	h1 {
		max-width: 760px;
		margin-bottom: 12px;
		font-family: Georgia, serif;
		font-size: clamp(2.4rem, 6vw, 5.8rem);
		line-height: 0.92;
	}

	.grid {
		display: grid;
		grid-template-columns: 360px 1fr;
		gap: 24px;
		align-items: start;
	}

	.panel,
	.empty {
		border-radius: 22px;
		padding: 22px;
	}

	.panel {
		position: sticky;
		top: 20px;
	}

	label {
		display: grid;
		gap: 7px;
		margin-bottom: 14px;
		font-weight: 700;
	}

	input,
	select,
	textarea {
		box-sizing: border-box;
		width: 100%;
		border: 1px solid #cdb892;
		border-radius: 12px;
		padding: 11px 12px;
		font: inherit;
		background: #fffdf7;
	}

	textarea {
		min-height: 120px;
		resize: vertical;
	}

	.fields {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	button,
	.settings-link,
	.print {
		display: inline-flex;
		justify-content: center;
		border: 0;
		border-radius: 999px;
		padding: 12px 18px;
		font: inherit;
		font-weight: 800;
		color: #fffaf0;
		background: #7d351d;
		text-decoration: none;
		cursor: pointer;
	}

	button {
		width: 100%;
	}

	.settings-link {
		white-space: nowrap;
	}

	.danger {
		margin-top: 10px;
		padding: 8px 12px;
		background: #56352d;
	}

	.error {
		border-radius: 12px;
		padding: 10px 12px;
		background: #ffd9d1;
		color: #762413;
	}

	.hint {
		margin: 12px 0 0;
		font-size: 0.9rem;
		color: #776250;
	}

	.prompt-suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: -4px 0 14px;
	}

	.prompt-suggestions button {
		width: auto;
		padding: 7px 10px;
		border: 1px solid #cdb892;
		color: #56352d;
		background: #fffdf7;
		font-size: 0.82rem;
	}

	.prompt-suggestions button.active {
		color: #fffaf0;
		background: #7d351d;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
		gap: 18px;
	}

	.card {
		overflow: hidden;
		border-radius: 22px;
	}

	.card img {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: contain;
		background: #fff;
	}

	.card-body {
		padding: 16px;
	}

	.gallery-head {
		display: grid;
		grid-template-columns: 1fr auto auto;
		gap: 12px;
		align-items: center;
		margin-bottom: 18px;
	}

	.gallery-head h2 {
		margin-bottom: 0;
	}

	.nameplate {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-size: 0.9rem;
	}

	.nameplate input {
		width: auto;
	}

	.gallery-head .print {
		width: auto;
	}

	.print-controls {
		display: grid;
		grid-template-columns: 1fr 82px;
		gap: 12px;
		align-items: end;
		margin-bottom: 12px;
	}

	.select {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 0;
		font-size: 0.88rem;
	}

	.select input {
		width: auto;
	}

	.qty {
		margin-bottom: 0;
		font-size: 0.82rem;
	}

	.qty input {
		padding: 8px;
	}

	details {
		font-size: 0.86rem;
		color: #5e4f45;
	}

	code {
		display: block;
		margin: 8px 0;
	}

	@media (max-width: 840px) {
		.hero,
		.grid {
			display: block;
		}

		.gallery-head {
			grid-template-columns: 1fr;
		}

		.panel {
			position: static;
			margin-bottom: 24px;
		}
	}
</style>
