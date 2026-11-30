import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  BRAND,
  THEMES,
  CATALOG,
  selectNextPost,
  validatePostContent,
  buildArtHtml,
} from '../../scripts/facebook-autopost/templates.mjs';
import { publishPhotoToFacebookPage } from '../../scripts/facebook-autopost/publish.mjs';
import { sendTelegramNotification } from '../../scripts/facebook-autopost/notify.mjs';
import { runAutopost } from '../../scripts/facebook-autopost/index.mjs';

test('todas as 16 variações passam no guardião de conteúdo (sem Loja 01 e sem horário de sábado)', () => {
  for (const theme of THEMES) {
    const variations = CATALOG[theme].variations;
    assert.equal(variations.length, 4, `Tema ${theme} deve ter 4 variações`);
    for (let i = 0; i < variations.length; i++) {
      const post = selectNextPost({ lastTheme: null, variationCounts: { [theme]: i } }, theme);
      const result = validatePostContent(post);
      assert.equal(result.ok, true, `Falha em ${theme} v${i + 1}: ${result.errors.join('; ')}`);
    }
  }
});

test('guardião bloqueia "Loja 01" e horário de sábado', () => {
  const base = selectNextPost({}, 'celular');

  const withLoja01 = { ...base, caption: base.caption + '\nLoja 01' };
  assert.equal(validatePostContent(withLoja01).ok, false);

  const withSabado = { ...base, caption: base.caption + '\nSáb: 08h às 13h' };
  assert.equal(validatePostContent(withSabado).ok, false);

  const missingWa = { ...base, caption: `Rua 6, 455 – Setor Central – Goiânia ${BRAND.whatsappDisplay}` };
  assert.equal(validatePostContent(missingWa).ok, false);
});

test('rotação de temas alterna entre celular -> notebook -> impressora -> acessorios sem repetir', () => {
  let state = {};
  const picked = [];
  for (let day = 0; day < 8; day++) {
    const post = selectNextPost(state);
    picked.push({ theme: post.theme, variationIndex: post.variationIndex });
    const nextCounts = { ...(state.variationCounts || {}) };
    nextCounts[post.theme] = (nextCounts[post.theme] || 0) + 1;
    state = { lastTheme: post.theme, variationCounts: nextCounts };
  }

  assert.deepEqual(
    picked.map((p) => p.theme),
    ['celular', 'notebook', 'impressora', 'acessorios', 'celular', 'notebook', 'impressora', 'acessorios']
  );
  assert.equal(picked[0].variationIndex, 0);
  assert.equal(picked[4].variationIndex, 1);
});

test('buildArtHtml gera HTML válido contendo endereço, WhatsApp e sem termos proibidos', () => {
  for (const theme of THEMES) {
    const post = selectNextPost({}, theme);
    const html = buildArtHtml(post);
    const htmlWithoutDataUri = html.replace(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/g, 'data:image/stripped');
    assert.ok(htmlWithoutDataUri.includes(BRAND.address), `HTML de ${theme} deve conter endereço oficial`);
    assert.ok(htmlWithoutDataUri.includes(BRAND.whatsappDisplay), `HTML de ${theme} deve conter WhatsApp`);
    assert.equal(/\bloja\s*0?1\b/i.test(htmlWithoutDataUri), false, `HTML de ${theme} não pode conter Loja 01`);
    assert.equal(/\bs[áa]b(ado)?\b/i.test(htmlWithoutDataUri), false, `HTML de ${theme} não pode conter horário de sábado`);
  }
});

test('publishPhotoToFacebookPage envia multipart para Meta Graph API e retorna permalink', async () => {
  const tmpFile = path.join(os.tmpdir(), `cc-test-${Date.now()}.png`);
  fs.writeFileSync(tmpFile, Buffer.from([0x89, 0x50, 0x4e, 0x47]));

  const calls = [];
  const fakeFetch = async (url, options = {}) => {
    calls.push({ url, method: options.method || 'GET' });
    if (options.method === 'POST') {
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: '111', post_id: '999_222' }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ permalink_url: 'https://www.facebook.com/cellcity/posts/999_222' }),
    };
  };

  try {
    const res = await publishPhotoToFacebookPage({
      pageId: '999',
      pageAccessToken: 'SECRET_TOKEN_TEST',
      imagePath: tmpFile,
      caption: 'Teste',
      fetchImpl: fakeFetch,
    });
    assert.equal(res.postId, '999_222');
    assert.equal(res.postUrl, 'https://www.facebook.com/cellcity/posts/999_222');
    assert.equal(calls.length, 2);
    assert.equal(calls[0].method, 'POST');
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
});

test('sendTelegramNotification envia link publicado com sucesso', async () => {
  let capturedBody = null;
  const fakeFetch = async (_url, options) => {
    capturedBody = JSON.parse(options.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, result: { message_id: 42 } }),
    };
  };

  const res = await sendTelegramNotification({
    botToken: 'FAKE_BOT',
    chatId: '123456',
    theme: 'ASSISTÊNCIA DE CELULARES',
    postUrl: 'https://www.facebook.com/cellcity/posts/999_222',
    fetchImpl: fakeFetch,
  });

  assert.equal(res.sent, true);
  assert.equal(res.messageId, 42);
  assert.ok(capturedBody.text.includes('https://www.facebook.com/cellcity/posts/999_222'));
});

test('runAutopost em modo dry-run executa fluxo completo sem alterar state nem publicar', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-autopost-'));
  const stateFile = path.join(tmpDir, 'state.json');
  const historyFile = path.join(tmpDir, 'history.json');

  let publishCalled = false;
  try {
    const res = await runAutopost({
      dryRun: true,
      theme: 'notebook',
      skipRender: true,
      stateFile,
      historyFile,
      outputDir: tmpDir,
      publishImpl: async () => {
        publishCalled = true;
        return {};
      },
      notifyImpl: async () => ({ sent: false, reason: 'mock' }),
    });

    assert.equal(publishCalled, false);
    assert.equal(res.summary.dryRun, true);
    assert.equal(res.summary.theme, 'notebook');
    assert.equal(fs.existsSync(stateFile), false, 'dry-run não deve sobrescrever state.json');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
