# ThreatMind: skills e prompts

As skills e prompts que usamos nos vídeos do canal ThreatMind, em português de Portugal.

## O que há aqui

| Pasta | O que é |
|---|---|
| `skills/estudio-video/` | Editor de vídeo grátis no teu computador, com HyperFrames: marca, cortes, legendas palavra a palavra, shorts 9:16, voz grátis da Google, estudo do estilo de um vídeo a partir do link e verificação antes de entregar. Testado com o HyperFrames 0.10.1. |
| `prompts/PROMPT_MESTRA_EDITOR_VIDEO.txt` | A prompt que instala e prepara tudo no Antigravity (ou no Claude Code). |
| `pacotes/shorts-3d-16-estilos.zip` | Shorts animados em 3D, de graça, com o Antigravity: os 16 estilos (e o 17.º de oferta), o estúdio, o clonador de canais e as três partes para colar. Descompacta numa pasta e pede ao Antigravity para seguir o `INSTALAR.md`. |
| `prompts/SHORTS_3D_PARTE_0…2_*.txt` | As três partes dos shorts 3D, cada uma num ficheiro, para o caminho à mão: a Parte 0 prepara o computador, a Parte 1 estuda o estilo e a Parte 2 faz o vídeo. Abre a página Raw, copia o texto todo e cola no Antigravity, uma de cada vez. |
| `prompts/PROMPT_1_CRIAR_CANAL.txt` | Criar um canal de YouTube do zero com o Claude, passo a passo. Copia o texto todo e cola numa conversa nova. |
| `prompts/PROMPT_2_FAZER_VIDEO.txt` | Fazer cada vídeo do canal, da ideia à publicação. Cola-a com a ficha do canal que a primeira prompt te deu. |
| `pacotes/curso-antigravity/` | Os ficheiros do Curso Rápido do Google Antigravity: os ficheiros de exemplo, as frases para copiar, os resultados certos e o kit completo com a skill `arrumar-pasta`. O `LEIA-ME.txt` do kit explica como se instala. |
| `mcp/muse-fullres/` | Complemento não oficial para o Muse-Chat-MCP: imagens e vídeos do Muse em resolução total e o último frame de cada vídeo, para filmes longos sem saltos. Lê o aviso lá dentro. |

## Como usar a estudio-video

1. Descarrega este repositório: botão verde **Code** → **Download ZIP**.
2. Cria uma pasta vazia e põe lá dentro a pasta `skills/estudio-video`.
3. Abre essa pasta no Antigravity.
4. Cola o texto de `prompts/PROMPT_MESTRA_EDITOR_VIDEO.txt`.

Precisas de Node.js 22.19 ou mais e do FFmpeg. A prompt verifica e instala os dois.

## Licença

MIT: podes usar, mudar e partilhar, mantendo o aviso de licença. O HyperFrames é da HeyGen (Apache-2.0) e instala-se à parte.
