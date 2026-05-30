# TODO

## Proximas features

- Adicionar suporte a terrenos com grid sendo feito depois.
- Adicionar suporte a props.
- Adicionar suporte a carregar imagens externas.
- Adicionar botao para deixar fundo transparente.
- Permitir editar nomes diferentes quando pedir mais de 1 unidade.
- Suportar salvar as paginas para impressao posterior.

## HowTo: criar nossos proprios LoRAs

1. Definir um estilo alvo bem especifico.
   - Exemplo: paper minis frontais, fundo branco, silhueta legivel, arte 2D para impressao.

2. Montar um dataset consistente.
   - Separar imagens em uma pasta por estilo.
   - Preferir imagens frontais, corpo inteiro, uma criatura por imagem.
   - Evitar imagens com fundo complexo, bordas, texto, tokens circulares ou multiplos personagens.
   - Usar dimensoes parecidas quando possivel, como `512x512` ou `512x768`.

3. Criar captions para cada imagem.
   - Usar uma tag gatilho unica, por exemplo `rpgassetsmini`.
   - Descrever criatura, pose, roupas, armas, materiais e estilo.
   - Manter tags recorrentes quando forem parte do estilo, como `a character portrait`, `fantasy art`, `standing`, `white background`.
   - Exemplo: `rpgassetsmini, goblin warrior, green skin, short sword, wooden shield, standing, a character portrait, fantasy art, white background`.

4. Limpar e revisar captions.
   - Remover captions contraditorias.
   - Garantir que a tag gatilho aparece em todas.
   - Evitar colocar detalhes que nao aparecem na imagem.

5. Treinar a LoRA.
   - Base recomendada para este app: SD 1.5 (`v1-5-pruned-emaonly.safetensors`).
   - Ferramentas candidatas: kohya_ss, sd-scripts ou OneTrainer.
   - Comecar com rank baixo/medio, como 16 ou 32.
   - Salvar checkpoints intermediarios para comparar.

6. Testar no ComfyUI.
   - Copiar a LoRA para `runtime-models/loras/`.
   - Reiniciar `rpgassets-comfyui` para atualizar os links/model list.
   - Selecionar a LoRA em `/settings`.
   - Testar forcas como `0.6`, `0.8`, `1.0` e comparar resultados.

7. Ajustar o prompt universal.
   - Se a LoRA precisar de uma tag gatilho, incluir essa tag no prompt positivo padrao.
   - Manter o negative prompt focado em problemas de impressao: fundo complexo, token, borda, texto, watermark, multiplos personagens e cortes.

8. Versionar metadados, nao modelos grandes.
   - Registrar origem do dataset, tag gatilho, base model, parametros de treino e exemplos de prompts.
   - Manter `.safetensors` fora do git em `runtime-models/loras/`.
