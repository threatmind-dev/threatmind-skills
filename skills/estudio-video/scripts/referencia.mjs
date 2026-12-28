// Traz um vídeo de referência a partir de um link (YouTube, Shorts, TikTok, Instagram…) para o estudares no teu computador.
// Uso: node referencia.mjs --link "https://…" [--nome curto] [--de 0] [--ate 20]
// Vídeos até 3 minutos (Shorts, Reels) vêm inteiros; dos mais compridos vem só um bocado (por omissão, os primeiros 20 s; no máximo 60 s).
// Escreve material/referencia/<nome>.mp4 e <nome>.fonte.txt. Só vídeos públicos: não usa contas, cookies nem palavras-passe.
import { chmodSync, createWriteStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { IS_WIN, SKILL_DIR, args, duracao, info, pastaWhisper, run } from "./lib.mjs";

const PLANO_B = "Plano B: abre o vídeo no browser, grava 10 a 20 s do ecrã (Windows: Win+Shift+R; Mac: Cmd+Shift+5) e põe o ficheiro em material/referencia/.";
const sair = (m) => { console.error("ERRO: " + m); process.exit(1); };

const a = args();
if (typeof a.link !== "string") sair('Falta o link. Exemplo: --link "https://www.youtube.com/shorts/…"');
let url;
try { url = new URL(a.link); } catch { sair("Isso não é um link. Copia o endereço completo, a começar por https://"); }
if (!/^https?:$/.test(url.protocol)) sair("O link tem de começar por https://");

const segundos = (v, padrao) => {
  if (v === undefined) return padrao;
  const p = String(v).split(":").map(Number);
  if (p.some((n) => !Number.isFinite(n) || n < 0)) sair(`Tempo inválido: ${v}. Usa segundos (75) ou minutos (1:15).`);
  return p.reduce((t, n) => t * 60 + n, 0);
};

// O yt-dlp oficial, num só ficheiro, guardado ao lado do whisper desta skill.
const ficheiro = IS_WIN ? "yt-dlp.exe" : process.platform === "darwin" ? "yt-dlp_macos" : "yt-dlp_linux";
const pasta = path.join(path.dirname(pastaWhisper()), "yt-dlp");
const oficial = path.join(pasta, ficheiro);
async function descarregarOficial() {
  mkdirSync(pasta, { recursive: true });
  const origem = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${ficheiro}`;
  console.error(`A descarregar o yt-dlp oficial: ${origem}`);
  const r = await fetch(origem, { headers: { "User-Agent": "estudio-video" } });
  if (!r.ok) throw new Error(`o download do yt-dlp falhou (HTTP ${r.status})`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(oficial + ".novo"));
  if (!IS_WIN) chmodSync(oficial + ".novo", 0o755);
  rmSync(oficial, { force: true });
  renameSync(oficial + ".novo", oficial);
}
const existe = (cmd) => { try { return run(cmd, ["--version"]).status === 0; } catch { return false; } };
// o YouTube pede um motor de JavaScript ao yt-dlp: usa este Node, que a skill já exige
const BASE = ["--ignore-config", "--no-playlist", "--no-warnings", "--js-runtimes", `node:${process.execPath}`];
const ultimaLinha = (r) => (r.stderr || "").split("\n").filter((l) => l.startsWith("ERROR")).at(-1) || (r.stderr || "").trim().split("\n").at(-1) || "sem mensagem";
const bloqueado = (m) => /not a bot|429|too many requests|rate.?limit/i.test(m); // o site travou pedidos a mais: não se contorna
const fechado = (m) => !bloqueado(m) && /private|log ?in|sign in|members|\bage\b|cookies|not available in your country|removed|unavailable/i.test(m);

async function comYtdlp(argumentos, { tentar = false } = {}) {
  let cmd = existsSync(oficial) ? oficial : existe("yt-dlp") ? "yt-dlp" : null;
  let novo = false;
  if (!cmd) { await descarregarOficial(); cmd = oficial; novo = true; }
  let r = run(cmd, [...BASE, ...argumentos]);
  if (r.status !== 0 && !tentar && !novo && !fechado(ultimaLinha(r)) && !bloqueado(ultimaLinha(r))) { // versão antiga: o YouTube muda muito, tenta com a mais recente
    await descarregarOficial();
    r = run(oficial, [...BASE, ...argumentos]);
  }
  if (r.status !== 0 && tentar && !bloqueado(ultimaLinha(r)) && !fechado(ultimaLinha(r))) return null;
  if (r.status !== 0) {
    const m = ultimaLinha(r);
    sair(`${bloqueado(m) ? "O site travou os downloads a partir desta ligação, por agora. O link pode estar bom. Tenta daqui a uma hora ou usa o plano B." : fechado(m) ? "Este vídeo não abre sem conta, ou já não existe. Confirma se copiaste o link completo e se ele abre no browser." : "Não consegui trazer este vídeo."}\nMotivo: ${m.replace(/\s*(Use --cookies|This helps protect|See +https?:).*$/s, "")}\n${PLANO_B}`);
  }
  return r;
}

try {
  const r = await comYtdlp(["--playlist-items", "1", "-J", url.href]);
  const d = JSON.parse(r.stdout);
  if (d._type === "playlist") sair("Esse link é de um canal ou de uma lista. Abre um vídeo e copia o link dele.");
  if (d.is_live) sair("Isso é um direto. Escolhe um vídeo já publicado.");
  // há sites (Instagram) que não dizem a duração: mede-a no próprio endereço do vídeo
  const medir = () => {
    const f = [...(d.requested_formats || []), d].find((x) => /^https?:/.test(x.url || ""));
    if (!f) return 0;
    try { return +run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f.url], { timeout: 30000 }).stdout.trim() || 0; } catch { return 0; }
  };
  const total = d.duration || medir();
  const inteiro = a.de === undefined && a.ate === undefined && total > 0 && total <= 180;
  const de = inteiro ? 0 : segundos(a.de, 0);
  let ate = inteiro ? total : segundos(a.ate, de + 20);
  if (total) ate = Math.min(ate, total);
  if (total && de >= total) sair(`O vídeo só tem ${Math.round(total)} s.`);
  if (ate <= de) sair("O fim tem de vir depois do início.");
  if (!inteiro && ate - de > 60) { ate = de + 60; console.error("Só trago 60 s de cada vez: chegam para estudar o estilo."); }

  const limpo = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/, "");
  const nome = limpo(typeof a.nome === "string" ? a.nome : d.title || "") || limpo(d.id || "") || "referencia";
  const dir = path.resolve("material", "referencia");
  mkdirSync(dir, { recursive: true });
  const destino = path.join(dir, `${nome}.mp4`);
  if (existsSync(destino)) sair(`Já existe ${destino}. Usa esse, ou escolhe outro nome com --nome.`);

  const pedaco = inteiro ? [] : ["--download-sections", `*${de}-${ate}`, "--force-keyframes-at-cuts"];
  console.error("Aviso: há sites, como o YouTube, cujas regras não deixam descarregar vídeos de outros sem autorização. Isto serve só para estudo: não entra no vídeo nem se volta a publicar.");
  console.error(`A trazer «${d.title}» (${inteiro ? "inteiro" : `dos ${de} aos ${Math.round(ate)} s`})…`);
  // 720p chega para estudar. Usa a informação já lida, para não pedir a página duas vezes.
  const ficha = path.join(dir, `.${nome}.info.json`);
  writeFileSync(ficha, r.stdout);
  const pedido = (formato) => ["-f", formato, "-S", "res:720,lang,vcodec:h264,acodec:aac", "--merge-output-format", "mp4", "--remux-video", "mp4", ...pedaco, "-o", path.join(dir, `${nome}.%(ext)s`)];
  const limpar = () => { for (const f of readdirSync(dir)) if (f.startsWith(`${nome}.`) && f !== `${nome}.fonte.txt`) rmSync(path.join(dir, f), { force: true }); };
  process.on("exit", () => { rmSync(ficha, { force: true }); if (!existsSync(destino)) limpar(); });
  // o YouTube às vezes corta o ficheiro a meio (erro 403): a segunda tentativa pede a versão em pedaços (HLS)
  if (!(await comYtdlp([...pedido("bv*+ba/b"), "--load-info-json", ficha], { tentar: true }))) {
    limpar();
    console.error("A primeira tentativa falhou. A tentar outra versão do mesmo vídeo…");
    await comYtdlp([...pedido("bv*[protocol^=m3u8]+ba/b[protocol^=m3u8]/bv*+ba/b"), url.href]);
  }
  if (!existsSync(destino)) sair(`O ficheiro não apareceu em ${destino}.\n${PLANO_B}`);
  const i = info(destino);
  if (!i.width) sair(`Veio só o som, sem imagem.\n${PLANO_B}`);
  const dur = duracao(destino);
  if (!inteiro && a.ate === undefined) console.error(`Só veio este bocado (dos ${de} aos ${Math.round(ate)} s). Para outra parte, usa --de e --ate.`);
  writeFileSync(path.join(dir, `${nome}.fonte.txt`), `Só para estudar o estilo. Não entra no vídeo.\nLink: ${d.webpage_url || url.href}\nTítulo: ${d.title}\nAutor: ${d.channel || d.uploader || "?"}\nParte: ${de}–${Math.round(ate)} s${total ? ` de ${Math.round(total)} s` : ""}\n`);
  console.log(JSON.stringify({ ficheiro: destino, titulo: d.title, autor: d.channel || d.uploader || null, parte: `${de}-${+ate.toFixed(1)} s`, duracao: +dur.toFixed(2), tamanho: `${i.width}x${i.height}`, fps: +i.fps.toFixed(2), a_seguir: `node "${path.join(SKILL_DIR, "scripts", "ver.mjs")}" --video "${destino}" --cada ${dur <= 25 ? 0.1 : dur <= 60 ? 0.2 : 0.5}` }, null, 1));
} catch (e) { sair(`${e.message}\n${PLANO_B}`); }
