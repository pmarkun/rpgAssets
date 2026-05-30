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
			<h1>Modelo e estilos</h1>
			<p>Escolha o checkpoint do ComfyUI e mantenha presets de estilo editaveis.</p>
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
				Estilo padrao
				<select name="defaultStyleId">
					{#each data.styles as style}
						<option value={style.id} selected={style.id === data.settings.defaultStyleId}>{style.name}</option>
					{/each}
				</select>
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

		<section class="styles">
			<div class="styles-head">
				<h2>Estilos</h2>
				<p>{data.styles.length} presets</p>
			</div>

			<div class="style-grid">
				<form class="style-card new" method="POST" action="?/saveStyle">
					<h3>Novo estilo</h3>
					<input type="hidden" name="id" />
					<input type="hidden" name="promptMode" value="generic" />
					<label>Nome<input name="name" placeholder="Dark Fairy Tale" required /></label>
					<label>Prompt base<textarea name="basePrompt" required></textarea></label>
					<label>Negative prompt<textarea name="negativePrompt" required></textarea></label>
					<div class="numbers">
						<label>Largura<input name="width" type="number" value="512" min="256" step="64" required /></label>
						<label>Altura<input name="height" type="number" value="768" min="256" step="64" required /></label>
						<label>Steps<input name="steps" type="number" value="24" min="1" required /></label>
						<label>CFG<input name="cfg" type="number" value="7" min="1" step="0.5" required /></label>
					</div>
					<div class="lora-fields">
						<label>
							LoRA opcional
							<input list="lora-list" name="loraName" placeholder="Nenhum" />
						</label>
						<label>
							Forca
							<input name="loraStrength" type="number" value="0.8" min="0" max="2" step="0.05" />
						</label>
					</div>
					<button>Adicionar estilo</button>
				</form>

				<datalist id="lora-list">
					{#each data.loras as lora}
						<option value={lora}></option>
					{/each}
				</datalist>

				{#each data.styles as style}
					<form class="style-card" method="POST" action="?/saveStyle">
						<h3>{style.name}</h3>
						<input type="hidden" name="id" value={style.id} />
						<input type="hidden" name="promptMode" value={style.promptMode ?? 'generic'} />
						<label>Nome<input name="name" value={style.name} required /></label>
						<label>Prompt base<textarea name="basePrompt" required>{style.basePrompt}</textarea></label>
						<label>Negative prompt<textarea name="negativePrompt" required>{style.negativePrompt}</textarea></label>
						<div class="numbers">
							<label>Largura<input name="width" type="number" value={style.width} min="256" step="64" required /></label>
							<label>Altura<input name="height" type="number" value={style.height} min="256" step="64" required /></label>
							<label>Steps<input name="steps" type="number" value={style.steps} min="1" required /></label>
							<label>CFG<input name="cfg" type="number" value={style.cfg} min="1" step="0.5" required /></label>
						</div>
						<div class="lora-fields">
							<label>
								LoRA opcional
								<input list="lora-list" name="loraName" value={style.loraName ?? ''} placeholder="Nenhum" />
							</label>
							<label>
								Forca
								<input name="loraStrength" type="number" value={style.loraStrength ?? 0.8} min="0" max="2" step="0.05" />
							</label>
						</div>
						<div class="actions">
							<button>Salvar</button>
							<button formaction="?/duplicateStyle">Duplicar</button>
							<button class="danger" formaction="?/deleteStyle">Apagar</button>
						</div>
					</form>
				{/each}
			</div>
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
		max-width: 1240px;
		margin: 0 auto;
		padding: 32px 20px 56px;
	}

	.hero,
	.panel,
	.style-card,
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
	h3,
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
		display: grid;
		grid-template-columns: 360px 1fr;
		gap: 24px;
		align-items: start;
	}

	.panel,
	.style-card,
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
	select,
	textarea {
		box-sizing: border-box;
		width: 100%;
		border: 1px solid #cdb892;
		border-radius: 12px;
		padding: 10px 12px;
		font: inherit;
		background: #fffdf7;
	}

	textarea {
		min-height: 110px;
		resize: vertical;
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

	.styles-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 16px;
	}

	.style-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 18px;
	}

	.new {
		background: #fff5df;
	}

	.numbers {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
	}

	.lora-fields {
		display: grid;
		grid-template-columns: 1fr 90px;
		gap: 8px;
	}

	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr 1fr;
		gap: 8px;
	}

	.danger {
		background: #56352d;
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
