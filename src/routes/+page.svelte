<script lang="ts">
	import { creatureFormats, creatureSizes } from '$lib/creatures';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let selected = $state<string[]>([]);

	const printHref = $derived(`/print?${selected.map((id) => `id=${encodeURIComponent(id)}`).join('&')}`);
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
				Gere tokens e standees com estilo, seed, prompt e dimensoes salvos para repetir o
				resultado depois.
			</p>
		</div>
		<a class="print" class:disabled={selected.length === 0} href={selected.length ? printHref : undefined}>
			Exportar A4 ({selected.length})
		</a>
	</section>

	<section class="grid">
		<form method="POST" action="?/generate" class="panel">
			<h2>Nova criatura</h2>
			{#if form?.error}
				<p class="error">{form.error}</p>
			{/if}

			<label>
				Nome
				<input name="name" placeholder="Lobo fungico" required />
			</label>

			<label>
				Descricao visual
				<textarea
					name="description"
					placeholder="Um lobo magro coberto por cogumelos luminosos, olhos vazios, patas longas"
					required
				></textarea>
			</label>

			<div class="fields">
				<label>
					Tamanho
					<select name="size">
						{#each Object.entries(creatureSizes) as [value, size]}
							<option value={value}>{size.label} ({size.printMm}mm)</option>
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
						<option value={preset.id}>{preset.name}</option>
					{/each}
				</select>
			</label>

			<label>
				Seed opcional
				<input name="seed" inputmode="numeric" placeholder="Aleatoria se vazio" />
			</label>

			<button>Gerar no ComfyUI</button>
			<p class="hint">Use `COMFYUI_URL` e `COMFYUI_CHECKPOINT` para apontar para sua instalacao local.</p>
		</form>

		<section class="gallery">
			<h2>Galeria</h2>
			{#if data.assets.length === 0}
				<div class="empty">Nenhuma criatura gerada ainda.</div>
			{:else}
				<div class="cards">
					{#each data.assets as asset}
						<article class="card">
							<img src={`/asset-images/${asset.id}`} alt={asset.name} />
							<div class="card-body">
								<label class="select">
									<input type="checkbox" bind:group={selected} value={asset.id} />
									Selecionar para A4
								</label>
								<h3>{asset.name}</h3>
								<p>{creatureSizes[asset.size].label} · {creatureFormats[asset.format].label}</p>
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

	.print.disabled {
		pointer-events: none;
		opacity: 0.45;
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

	.select {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.88rem;
	}

	.select input {
		width: auto;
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

		.print {
			margin-top: 18px;
		}

		.panel {
			position: static;
			margin-bottom: 24px;
		}
	}
</style>
