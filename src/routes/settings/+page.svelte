<script lang="ts">
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	function comfyArgs(mode: string, keepLoaded: boolean) {
		if (keepLoaded && mode === 'highvram') return '--highvram';
		if (mode === 'lowvram') return '--lowvram';
		return '';
	}
</script>

<svelte:head>
	<title>Configuracoes - RPG Assets</title>
</svelte:head>

<main class="shell">
	<header class="hero">
		<div>
			<p class="eyebrow">Configuracoes</p>
			<h1>Modelo e LoRA</h1>
			<p>Escolha o checkpoint SD 1.5, a LoRA PrintableHeroes e os parametros do launcher.</p>
		</div>
		<a class="back" href="/">Voltar para galeria</a>
	</header>

	{#if form?.error}
		<p class="error">{form.error}</p>
	{/if}

	<section class="layout">
		<form class="panel" method="POST" action="?/saveSettings">
			<h2>ComfyUI</h2>
			<label>
				URL
				<input name="comfyUrl" value={data.settings.comfyUrl} required />
			</label>

			<label>
				Modelo
				<input list="checkpoint-list" name="checkpoint" value={data.settings.checkpoint} required />
				<datalist id="checkpoint-list">
					{#each data.checkpoints as checkpoint}
						<option value={checkpoint}></option>
					{/each}
				</datalist>
			</label>


			<label>
				LoRA
				<input list="lora-list" name="loraName" value={data.settings.loraName} placeholder="Nenhuma" />
				<datalist id="lora-list">
					{#each data.loras as lora}
						<option value={lora}></option>
					{/each}
				</datalist>
			</label>

			<label>
				Forca da LoRA
				<input name="loraStrength" type="number" value={data.settings.loraStrength} min="0" max="2" step="0.05" required />
			</label>

			<label>
				Modo VRAM do launcher
				<select name="vramMode">
					<option value="normal" selected={data.settings.vramMode === 'normal'}>Normal</option>
					<option value="lowvram" selected={data.settings.vramMode === 'lowvram'}>Low VRAM</option>
					<option value="highvram" selected={data.settings.vramMode === 'highvram'}>High VRAM</option>
				</select>
			</label>

			<label class="check">
				<input type="checkbox" name="keepModelLoaded" checked={data.settings.keepModelLoaded} />
				Tentar manter modelo carregado
			</label>

			<button>Salvar configuracoes</button>

			<div class="note">
				<p>Para aplicar modo VRAM, reinicie o ComfyUI assim:</p>
				<code>RPGASSETS_COMFY_ARGS="{comfyArgs(data.settings.vramMode, data.settings.keepModelLoaded)}" rpgassets-comfyui</code>
				<p>O ComfyUI normalmente mantem o checkpoint em cache enquanto o servidor esta rodando, salvo pressao de memoria.</p>
			</div>
		</form>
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
		max-width: 1240px;
		margin: 0 auto;
		padding: 32px 20px 56px;
	}

	.hero,
	.panel,
	.error {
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
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: 12px;
		font-family: Georgia, serif;
		font-size: clamp(2.5rem, 6vw, 5.2rem);
		line-height: 0.92;
	}

	.layout {
		max-width: 520px;
	}

	.panel,
	.error {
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
	select {
		box-sizing: border-box;
		width: 100%;
		border: 1px solid #cdb892;
		border-radius: 12px;
		padding: 10px 12px;
		font: inherit;
		background: #fffdf7;
	}

	button,
	.back {
		display: inline-flex;
		justify-content: center;
		border: 0;
		border-radius: 999px;
		padding: 11px 16px;
		font: inherit;
		font-weight: 800;
		color: #fffaf0;
		background: #7d351d;
		text-decoration: none;
		cursor: pointer;
	}

	.check {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.check input {
		width: auto;
	}

	.note {
		margin-top: 14px;
		font-size: 0.9rem;
		color: #6d5848;
	}

	code {
		display: block;
		margin: 8px 0 12px;
		padding: 10px;
		border-radius: 10px;
		background: #f3e3c9;
		word-break: break-word;
	}

	.error {
		margin-bottom: 18px;
		background: #ffd9d1;
		color: #762413;
	}

	@media (max-width: 900px) {
		.hero,
		.layout {
			display: block;
		}

		.panel {
			position: static;
			margin-bottom: 24px;
		}
	}
</style>
