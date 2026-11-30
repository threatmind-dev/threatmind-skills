# Receitas por caso

Em todas: lê `marca/MARCA.md` e `marca/REGRAS.md` primeiro, e acaba com o passo 7 do SKILL.md (verificar).

## A. Gravação de ecrã → resumo (30–90 s)

1. `ver.mjs --video bruto/<gravação>.mp4`. Olha para todas as folhas e lê `esperas_paradas` e `cortes_de_cena` em `ver.json`.
2. Escreve a história em 4–8 momentos: o pedido, cada coisa visível que acontece, o resultado. Marca o segundo de cada momento no original.
3. **Privacidade:** tira um frame inteiro (`ffmpeg -ss <t> -i <vídeo> -frames:v 1 frame.png`) no início, a meio e no fim, e procura avatares, e-mails, nomes de conta, separadores de conta e notificações. Mede a caixa de cada um em píxeis do original (com 10 px de folga) e põe-nas em `desfocar`. Se mudarem de sítio, usa `de`/`ate`.
4. `plano_cortes.json`: os momentos a 1× (3–8 s cada) e as esperas entre eles aceleradas (8×–30×), para caber no tempo pedido. Uma espera acelerada nunca dura mais de 3 s no resultado. `cortar.mjs --plano plano_cortes.json` → `estudio/assets/resumo.mp4`.
5. Confirma o desfoque: frames do resultado nos mesmos sítios. Se ainda se lê alguma coisa, aumenta a caixa e corta de novo.
6. Composição: o `resumo.mp4` em ecrã inteiro (mudo, se não tiver voz) e por cima:
   - um título curto (2–5 palavras) em cada momento ("1. Cria a personagem");
   - zoom suave (1,0 → 1,6–2,2 em 0,6–0,9 s, `power2.inOut`) para a zona onde está a ação, e volta a 1,0 antes do momento seguinte. O zoom é no elemento `<video>` (escala + origem no ponto da ação), nunca no ficheiro;
   - um indicador de velocidade ("×20") nos troços acelerados;
   - música da pasta `musica/`, se existir; efeitos só em cliques e cortes que se veem.
7. Render, verificar e olhar com atenção redobrada para as contas desfocadas.

## B. Voz + material → vídeo com marca

1. Nivela a voz para `estudio/assets/voz.wav` com `nivelar.mjs --entrada voz/<take> --saida estudio/assets/voz.wav`. Se houver texto, `transcrever.mjs --audio assets/voz.wav --guiao ../voz/<texto>.txt` (corre dentro de `estudio/`). Se o alinhamento disser menos de 60 %, o texto não é o desta voz: pergunta.
2. Divide em cenas pelas frases (`palavras.json`): uma ideia por cena, 3–8 s cada. A voz é o relógio: cada imagem e cada título entra na palavra que o diz.
3. Para cada cena, escolhe o material que mostra o que a frase diz (clip > imagem animada > gráfico desenhado). Diz que cenas não têm material e propõe o que pôr (captura, gráfico, prompt para o Flow ou para a Gemini).
4. Movimento: clips tocam; imagens têm sempre movimento (aproximação lenta 1,00 → 1,08, deslize, ou entrada em recorte); gráficos crescem quando a voz os nomeia. Nada parado mais de 4 s.
5. Legendas palavra a palavra com as cores da marca (`hyperframes/references/captions.md`), grupos de 3–4 palavras, palavra dita a destaque.
6. Marca: cores e letras nas variáveis; logo como a marca manda; final da marca, se houver.
7. Música debaixo da voz (≈0,14), a entrar no início e a subir só nas mudanças de tema; nada de música por cima de palavras importantes.
8. Render, verificar.

## C. Vídeo longo → short 9:16 (20–45 s)

1. Transcreve o vídeo (`transcrever.mjs --audio <vídeo>`) e lê o texto todo.
2. Escolhe o momento com princípio, meio e fim que se perceba sozinho, que comece com a frase mais forte. Propõe 2–3 e espera pela escolha (ou escolhe tu se a pessoa disse "sem perguntas").
3. Corta com `cortar.mjs` (com `"audio": true`), em silêncios.
4. Composição 1080×1920: o vídeo reenquadrado no centro da ação (não esticado), legendas grandes acima do terço inferior (fora da zona dos botões: a base da legenda pelo menos 672 px acima do fundo), título nos primeiros 2 s.
5. Render, verificar.

## D. Texto → voz grátis da Google → caso B

1. A pessoa precisa de uma chave grátis do Google AI Studio (aistudio.google.com/apikey) guardada em `.env` como `GEMINI_API_KEY=…`. Ela é que a cria e cola; tu nunca a escreves nem a mostras.
2. Texto em `voz/texto.txt`, parágrafos separados por uma linha em branco (cada parágrafo é um pedido).
3. `voz-google.mjs --texto voz/texto.txt --saida estudio/assets/voz.wav --voz Kore` (mulher) ou `--voz Charon` (homem); `--estilo` muda o tom ("Calm documentary tone").
4. Pede à pessoa para ouvir antes de montar: sotaque, nomes próprios, siglas. Se uma palavra sair mal, escreve-a como se diz (ex.: "i-á" em vez de "IA") e gera só esse parágrafo outra vez.
5. Segue o caso B com `--guiao voz/texto.txt`.
