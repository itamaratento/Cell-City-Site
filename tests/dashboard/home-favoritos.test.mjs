/**
 * Favoritos personalizáveis do painel (8 slots) — lógica pura + wiring.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  HOME_MODULOS_PRIMARIOS,
  MAX_HOME_FAVORITOS,
  sanitizarHomeFavoritos,
  favoritosFromHomeDoc,
  adicionarHomeFavorito,
  removerHomeFavorito,
  substituirHomeFavorito,
  reordenarHomeFavoritos,
} from '../../CRM/pages/dashboard/dashboard-home-enxuto.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const UI = readFileSync(join(__dirname, '../../CRM/pages/dashboard/dashboard-ui.js'), 'utf8');
const CSS = readFileSync(join(__dirname, '../../CRM/pages/dashboard/dashboard.css'), 'utf8');
const HF = readFileSync(join(__dirname, '../../CRM/shared/home-favoritos.js'), 'utf8');
const CFG = readFileSync(join(__dirname, '../../CRM/shared/app-config.js'), 'utf8');
const RULES = readFileSync(join(__dirname, '../../CRM/firestore.rules'), 'utf8');

test('MAX_HOME_FAVORITOS = 8 e default tem 8', () => {
  assert.equal(MAX_HOME_FAVORITOS, 8);
  assert.equal(HOME_MODULOS_PRIMARIOS.length, 8);
});

test('sanitizarHomeFavoritos: remove duplicatas e corta em 8', () => {
  assert.deepEqual(
    sanitizarHomeFavoritos(['os', 'os', 'caixa', 'a', 'b', 'c', 'd', 'e', 'f', 'g']),
    ['os', 'caixa', 'a', 'b', 'c', 'd', 'e', 'f'],
  );
  assert.deepEqual(sanitizarHomeFavoritos(null), HOME_MODULOS_PRIMARIOS);
  assert.deepEqual(sanitizarHomeFavoritos([]), HOME_MODULOS_PRIMARIOS);
});

test('favoritosFromHomeDoc: isola por empresa e migra legado', () => {
  assert.equal(favoritosFromHomeDoc(null, 'emp-a'), null);
  assert.equal(favoritosFromHomeDoc({ porEmpresa: {} }, 'emp-a'), null);

  const doc = {
    porEmpresa: {
      'emp-a': ['os', 'caixa', 'financeiro'],
      'emp-b': ['diario', 'auditoria'],
    },
  };
  assert.deepEqual(favoritosFromHomeDoc(doc, 'emp-a'), ['os', 'caixa', 'financeiro']);
  assert.deepEqual(favoritosFromHomeDoc(doc, 'emp-b'), ['diario', 'auditoria']);
  assert.equal(favoritosFromHomeDoc(doc, 'emp-c'), null);

  // Legado plano só se empresa bater
  assert.deepEqual(
    favoritosFromHomeDoc({ favoritos: ['os', 'diario'], empresaId: 'emp-a' }, 'emp-a'),
    ['os', 'diario'],
  );
  assert.equal(
    favoritosFromHomeDoc({ favoritos: ['os', 'diario'], empresaId: 'emp-a' }, 'emp-b'),
    null,
  );
});

test('adicionar / remover / substituir / reordenar', () => {
  const base = HOME_MODULOS_PRIMARIOS.slice();

  const addOk = adicionarHomeFavorito(base.slice(0, 7), 'financeiro');
  assert.equal(addOk.ok, true);
  assert.ok(addOk.favoritos.includes('financeiro'));

  const addDup = adicionarHomeFavorito(base, 'os');
  assert.equal(addDup.ok, false);
  assert.equal(addDup.motivo, 'duplicado');

  const addCheio = adicionarHomeFavorito(base, 'financeiro');
  assert.equal(addCheio.ok, false);
  assert.equal(addCheio.motivo, 'cheio');

  const rem = removerHomeFavorito(base, 'caixa');
  assert.equal(rem.includes('caixa'), false);
  assert.equal(rem.length, 7);

  const sub = substituirHomeFavorito(base, 'relatorios', 'financeiro');
  assert.deepEqual(sub[7], 'financeiro');
  assert.equal(sub.includes('relatorios'), false);
  assert.equal(sub.length, 8);

  const reord = reordenarHomeFavoritos(['a', 'b', 'c', 'd'], 0, 2);
  assert.deepEqual(reord, ['b', 'c', 'a', 'd']);
});

test('persistência usa preferencias/home + porEmpresa (sem coleção nova)', () => {
  assert.match(HF, /PREF_DOC\s*=\s*'home'/);
  assert.match(HF, /doc\(db,\s*'usuarios',\s*uid,\s*'preferencias',\s*PREF_DOC\)/);
  assert.match(HF, /porEmpresa/);
  assert.match(HF, /\[`porEmpresa\.\$\{_empresaId\}`\]/);
  assert.match(HF, /cc-home-favoritos-changed/);
  assert.match(CFG, /HOME_FAVORITOS:\s*'cc_home_favoritos'/);
  assert.match(RULES, /usuarios\/\{uid\}\/preferencias\/\{prefId\}/);
  assert.match(RULES, /preferencias\/home/);
});

test('UI: estrela, substituição e drag dos favoritos', () => {
  assert.match(UI, /home-fav-star/);
  assert.match(UI, /_abrirDialogSubstituirFavorito|home-fav-replace/);
  assert.match(UI, /_setupDragFavoritosHome|home-fav-dragging/);
  assert.match(UI, /initHomeFavoritos|toggleHomeFavorito|substituirFavoritoHome/);
  assert.match(UI, /getEmpresaId/);
  assert.match(CSS, /\.home-fav-star/);
  assert.match(CSS, /\.home-fav-replace/);
});
