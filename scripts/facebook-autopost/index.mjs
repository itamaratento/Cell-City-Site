#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectNextPost, validatePostContent, THEMES } from './templates.mjs';
import { renderArtToPng } from './render.mjs';
import { publishPhotoToFacebookPage } from './publish.mjs';
import { sendTelegramNotification } from './notify.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE = path.join(__dirname, '.env');
const STATE_DIR = path.join(__dirname, 'state');
const STATE_FILE = path.join(STATE_DIR, 'state.json');
const HISTORY_FILE = path.join(STATE_DIR, 'history.json');
const OUTPUT_DIR = path.join(__dirname, 'output');

/**
 * Carrega variáveis do arquivo .env local sem sobrescrever process.env existente.
 */
export function loadLocalEnv(envPath = ENV_FILE) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function readState(stateFile = STATE_FILE) {
  if (!fs.existsSync(stateFile)) {
    return { lastTheme: null, variationCounts: {}, lastRunAt: null };
  }
  try {
    return JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  } catch {
    return { lastTheme: null, variationCounts: {}, lastRunAt: null };
  }
}

export function writeState(state, stateFile = STATE_FILE) {
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

export function appendHistory(entry, historyFile = HISTORY_FILE) {
  fs.mkdirSync(path.dirname(historyFile), { recursive: true });
  let list = [];
  if (fs.existsSync(historyFile)) {
    try {
      list = JSON.parse(fs.readFileSync(historyFile, 'utf8'));
      if (!Array.isArray(list)) list = [];
    } catch {
      list = [];
    }
  }
  list.unshift(entry);
  fs.writeFileSync(historyFile, JSON.stringify(list.slice(0, 120), null, 2) + '\n', 'utf8');
}

export function parseArgs(argv) {
  const args = { dryRun: false, theme: null, skipRender: false };
  for (const token of argv) {
    if (token === '--dry-run') args.dryRun = true;
    else if (token === '--skip-render') args.skipRender = true;
    else if (token.startsWith('--theme=')) args.theme = token.slice('--theme='.length).trim();
  }
  return args;
}

export async function runAutopost({
  dryRun = false,
  theme = null,
  skipRender = false,
  stateFile = STATE_FILE,
  historyFile = HISTORY_FILE,
  outputDir = OUTPUT_DIR,
  renderImpl = renderArtToPng,
  publishImpl = publishPhotoToFacebookPage,
  notifyImpl = sendTelegramNotification,
} = {}) {
  loadLocalEnv();

  const state = readState(stateFile);
  const post = selectNextPost(state, theme);

  const check = validatePostContent(post);
  if (!check.ok) {
    throw new Error(`Validação de conteúdo bloqueou o post:\n- ${check.errors.join('\n- ')}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const imagePath = path.join(outputDir, `post-${today}-${post.theme}-v${post.variationIndex + 1}.png`);

  if (!skipRender) {
    await renderImpl(post, imagePath);
  }

  let publishResult;
  if (dryRun) {
    publishResult = {
      photoId: null,
      postId: 'dry-run',
      postUrl: `dry-run://${path.basename(imagePath)}`,
    };
  } else {
    publishResult = await publishImpl({
      pageId: process.env.FB_PAGE_ID,
      pageAccessToken: process.env.FB_PAGE_ACCESS_TOKEN,
      imagePath,
      caption: post.caption,
      graphVersion: process.env.FB_GRAPH_VERSION || 'v21.0',
    });

    const nextCounts = { ...(state.variationCounts || {}) };
    nextCounts[post.theme] = (Number.isInteger(nextCounts[post.theme]) ? nextCounts[post.theme] : 0) + 1;
    writeState(
      {
        lastTheme: post.theme,
        variationCounts: nextCounts,
        lastRunAt: new Date().toISOString(),
        lastPostUrl: publishResult.postUrl,
      },
      stateFile
    );
  }

  let notifyResult = { sent: false, reason: 'Não configurado' };
  try {
    notifyResult = await notifyImpl({
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      chatId: process.env.TELEGRAM_CHAT_ID,
      theme: post.label,
      postUrl: publishResult.postUrl,
      dryRun,
    });
  } catch (err) {
    notifyResult = { sent: false, reason: err.message };
  }

  const summary = {
    at: new Date().toISOString(),
    dryRun,
    theme: post.theme,
    variationIndex: post.variationIndex,
    imagePath: skipRender ? null : imagePath,
    postUrl: publishResult.postUrl,
    telegramSent: Boolean(notifyResult.sent),
  };

  if (!dryRun) {
    appendHistory(summary, historyFile);
  }

  return { post, publishResult, notifyResult, summary };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  runAutopost(args)
    .then(({ post, publishResult, notifyResult, summary }) => {
      console.log('=== Cell City — Facebook Autopost ===');
      console.log(`Modo: ${summary.dryRun ? 'DRY-RUN (teste local)' : 'PUBLICADO NO FACEBOOK'}`);
      console.log(`Tema: ${post.theme} (variação ${post.variationIndex + 1})`);
      if (summary.imagePath) console.log(`Arte gerada: ${summary.imagePath}`);
      console.log(`Link: ${publishResult.postUrl}`);
      console.log(`Telegram: ${notifyResult.sent ? 'enviado' : `não enviado (${notifyResult.reason || 'opcional'})`}`);
    })
    .catch((err) => {
      console.error(`[ERRO] ${err.message}`);
      if (err.message.includes('Tema inválido')) {
        console.error(`Temas válidos: ${THEMES.join(', ')}`);
      }
      process.exit(1);
    });
}
