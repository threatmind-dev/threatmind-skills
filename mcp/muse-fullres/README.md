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

### Do zero, no Windows (testado a 18/12/2026)

1. Instala o [Node.js](https://nodejs.org), o [Git](https://git-scm.com) e o [Google Chrome](https://www.google.com/chrome). O MCP abre o Chrome, e o Windows só traz o Edge.
2. Abre o PowerShell normal, sem administrador: tecla Windows, escreves PowerShell, Enter. Se acabaste de instalar o Node ou o Git, fecha e volta a abrir o PowerShell.
3. Cola um comando de cada vez e espera que acabe:

   ```
   git clone https://github.com/duclm1x1/Muse-Chat-MCP.git
   cd Muse-Chat-MCP
   git checkout 6c00e8c
   npm.cmd install
   curl.exe -O https://raw.githubusercontent.com/threatmind-dev/threatmind-skills/main/mcp/muse-fullres/muse-fullres.mjs
   curl.exe -O https://raw.githubusercontent.com/threatmind-dev/threatmind-skills/main/mcp/muse-fullres/muse-server.patch
   git apply muse-server.patch
   ```

   O que deves ver:
   - o `git checkout` mostra um aviso comprido em inglês ("detached HEAD"), que é normal;
   - o `npm.cmd install` acaba com "added 96 packages", e o aviso "1 high severity vulnerability" também é normal;
   - o `git apply` não mostra nada, o que quer dizer que correu bem.

   Escreve-se `npm.cmd` e `curl.exe` porque, no PowerShell do Windows, `npm install` é bloqueado pela política de scripts e `curl -O` dá erro. No Mac e no Linux, usa `npm install` e `curl -O`.

4. Liga-o ao Antigravity. Numa conversa nova, cola:

   > Instalei o Muse-Chat-MCP na pasta Muse-Chat-MCP, dentro da minha pasta de utilizador. Liga-o a ti como servidor MCP com o nome muse: comando node, o ficheiro muse-server.mjs dessa pasta, e as variáveis MUSE_PROFILE_DIR (a pasta .muse-profile lá dentro) e MUSE_SHIM_PORT com o valor 0. Não mexas nos outros servidores que já lá estejam.

   Depois abre outra conversa nova. Se o muse não aparecer, fecha e volta a abrir o Antigravity. Em Plugins → Installed → MCP Servers tem de aparecer "muse" com a bolinha verde e 12 tools.

   O `MUSE_SHIM_PORT` a `0` evita que o Muse vá abaixo se também tiveres o MCP do Flow ligado, porque os dois usam a porta 8787.

5. Da primeira vez, abre-se o Chrome no Muse para entrares com a tua conta. A sessão fica guardada.

São projetos abertos do GitHub. Se quiseres, pede ao Antigravity, ao Claude ou ao ChatGPT que os analisem antes de instalar.

### Se já tens o Muse-Chat-MCP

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
