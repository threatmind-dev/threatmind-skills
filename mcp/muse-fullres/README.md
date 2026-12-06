# muse-fullres: vídeos e imagens do Muse em resolução total

Um complemento para o [Muse-Chat-MCP](https://github.com/duclm1x1/Muse-Chat-MCP), o MCP que liga o Claude (ou outro cliente MCP) ao Muse da Meta através do teu Chrome.

> **Aviso:** nem o Muse-Chat-MCP nem este complemento são oficiais, e nenhum dos dois tem ligação à Meta. Os Termos de Serviço da Meta (secção 3.2) não permitem aceder aos produtos da Meta por meios automatizados sem autorização prévia, e a Meta pode suspender contas. Usa por tua conta e risco.

## O que acrescenta

A ferramenta `muse_media_full`:

- descarrega as imagens e os vídeos que o Muse gerou **em resolução total** (a ferramenta `muse_media` original só apanha as miniaturas do chat, com 498 px);
- com `last_frame: true`, guarda também o **último frame** de cada vídeo em PNG, para o anexares ao pedido da cena seguinte e o filme continuar sem saltos;
- funciona com o Muse em inglês e em português.

## Do que precisas

- O Muse-Chat-MCP já instalado e a funcionar (segue o README dele).
- Node.js 18 ou mais (o mesmo que o MCP já pede).
- O FFmpeg no PATH, só para o último frame.

## Como instalar

1. Copia `muse-fullres.mjs` e `muse-server.patch` para a pasta do Muse-Chat-MCP.
2. Nessa pasta, corre:

   ```
   git apply muse-server.patch
   ```

   Ou pede ao Claude: "aplica o muse-server.patch nesta pasta".
3. Fecha e volta a abrir o Claude (ou o teu cliente MCP), para ele carregar a ferramenta nova.

Testado com o Muse-Chat-MCP na versão `6c00e8c`.

## Como usar

| Parâmetro | O que faz |
|---|---|
| `dir` | Pasta onde guardar (caminho completo). Obrigatório. |
| `messages` | Quantas das últimas respostas do Muse ver (por defeito 1). |
| `prefix` | Início do nome dos ficheiros (por defeito `muse`). |
| `last_frame` | `true` para guardar também o último frame de cada vídeo. |
| `chat` | Abre primeiro este chat (título, número, link ou id). |

Exemplo, depois de o Muse gerar uma cena:

```
muse_media_full  dir: "C:\Filmes\o_meu_filme"  messages: 2  last_frame: true
```

## Licença

MIT, como o resto deste repositório. O Muse-Chat-MCP é de duclm1x1 (MIT, © 2026 duclm1x1); o `muse-server.patch` muda umas linhas do ficheiro `muse-server.mjs` dele.
