/* ============================================================
   HOME FAVORITOS — Cell City CRM
   ------------------------------------------------------------
   Preferências dos 8 cartões de acesso rápido do Dashboard.

   Firestore (coleção existente, sem coleção nova):
     usuarios/{uid}/preferencias/home
       { porEmpresa: { [empresaId]: string[] }, atualizadoEm }

   Isolamento: só o próprio uid escreve (rules atuais de preferencias);
   a chave porEmpresa impede vazar/alterar preferência de outra empresa
   no mesmo usuário. Cache local é namespaced por uid+empresa.

   Default na 1ª utilização: os 8 primários atuais da home enxuta
   (HOME_MODULOS_PRIMARIOS) — sem gravar até o usuário personalizar.
   ============================================================ */
import { STORAGE_KEYS } from './app-config.js';
import { db, doc, setDoc, onSnapshot, serverTimestamp } from '../scripts/firebase.js';
import {
  HOME_MODULOS_PRIMARIOS,
  MAX_HOME_FAVORITOS,
  sanitizarHomeFavoritos,
  favoritosFromHomeDoc,
  adicionarHomeFavorito,
  removerHomeFavorito,
  substituirHomeFavorito,
  reordenarHomeFavoritos,
} from '../pages/dashboard/dashboard-home-enxuto.js';

const LS_KEY = STORAGE_KEYS.HOME_FAVORITOS;
const PREF_DOC = 'home';

let _uid = null;
let _empresaId = null;
let _favoritos = null; // null = ainda não resolvido
let _unsub = null;
let _porEmpresaCache = {}; // espelho local do mapa remoto
let _gravando = false;

function prefsRef(uid) {
  return doc(db, 'usuarios', uid, 'preferencias', PREF_DOC);
}

function cacheKey(uid, empresaId) {
  return `${uid || '_'}::${empresaId || '_'}`;
}

function _readLocal(uid, empresaId) {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    const arr = raw && raw[cacheKey(uid, empresaId)];
    return Array.isArray(arr) ? sanitizarHomeFavoritos(arr) : null;
  } catch {
    return null;
  }
}

function _writeLocal(uid, empresaId, arr) {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {};
    raw[cacheKey(uid, empresaId)] = sanitizarHomeFavoritos(arr);
    localStorage.setItem(LS_KEY, JSON.stringify(raw));
  } catch { /* ignore */ }
}

function _notify() {
  window.dispatchEvent(new CustomEvent('cc-home-favoritos-changed', {
    detail: { favoritos: getHomeFavoritos(), empresaId: _empresaId, uid: _uid },
  }));
}

function _aplicarLista(lista, { persistLocal = true } = {}) {
  _favoritos = sanitizarHomeFavoritos(lista, HOME_MODULOS_PRIMARIOS);
  if (persistLocal && _uid && _empresaId) _writeLocal(_uid, _empresaId, _favoritos);
  _notify();
}

export function getHomeFavoritos() {
  if (_favoritos) return _favoritos.slice();
  if (_uid && _empresaId) {
    const local = _readLocal(_uid, _empresaId);
    if (local) return local;
  }
  return HOME_MODULOS_PRIMARIOS.slice();
}

export function isHomeFavorito(id) {
  return getHomeFavoritos().includes(String(id || ''));
}

export function getHomeFavoritosMax() {
  return MAX_HOME_FAVORITOS;
}

async function _persistFirestore(lista) {
  if (!_uid || !_empresaId) return;
  const limpa = sanitizarHomeFavoritos(lista);
  // Atualiza só a chave da empresa ativa (dot-path) — merge no mapa inteiro
  // apagaria preferências de outras empresas no mesmo documento.
  _porEmpresaCache = { ..._porEmpresaCache, [_empresaId]: limpa };
  _gravando = true;
  try {
    await setDoc(prefsRef(_uid), {
      [`porEmpresa.${_empresaId}`]: limpa,
      atualizadoEm: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.warn('[HomeFavoritos] falha ao salvar:', e);
  } finally {
    _gravando = false;
  }
}

/**
 * Define a lista completa (após reorder / replace).
 * @param {string[]} ids
 */
export async function setHomeFavoritos(ids) {
  const lista = sanitizarHomeFavoritos(ids, []);
  _aplicarLista(lista);
  await _persistFirestore(lista);
  return lista;
}

/**
 * Alterna favorito. Se a lista estiver cheia ao adicionar, devolve
 * { precisaSubstituir: true } sem alterar — a UI escolhe quem sai.
 */
export async function toggleHomeFavorito(id) {
  const mid = String(id || '').trim();
  if (!mid) return { ok: false, motivo: 'invalido', favoritos: getHomeFavoritos() };

  const cur = getHomeFavoritos();
  if (cur.includes(mid)) {
    const next = removerHomeFavorito(cur, mid);
    // Evita home vazia: se remover o último, volta ao default
    const final = next.length ? next : HOME_MODULOS_PRIMARIOS.slice();
    await setHomeFavoritos(final);
    return { ok: true, acao: 'removido', favoritos: final };
  }

  const tentativa = adicionarHomeFavorito(cur, mid);
  if (!tentativa.ok && tentativa.motivo === 'cheio') {
    return { ok: false, motivo: 'cheio', precisaSubstituir: true, favoritos: cur };
  }
  if (!tentativa.ok) {
    return { ok: false, motivo: tentativa.motivo, favoritos: cur };
  }
  await setHomeFavoritos(tentativa.favoritos);
  return { ok: true, acao: 'adicionado', favoritos: tentativa.favoritos };
}

export async function substituirFavoritoHome(removerId, adicionarId) {
  const next = substituirHomeFavorito(getHomeFavoritos(), removerId, adicionarId);
  await setHomeFavoritos(next);
  return next;
}

export async function reordenarFavoritosHome(fromIndex, toIndex) {
  const next = reordenarHomeFavoritos(getHomeFavoritos(), fromIndex, toIndex);
  await setHomeFavoritos(next);
  return next;
}

function _assinar() {
  if (_unsub) { _unsub(); _unsub = null; }
  if (!_uid) return;

  _unsub = onSnapshot(prefsRef(_uid), (snap) => {
    if (_gravando) return;
    const data = snap.exists() ? snap.data() : null;
    if (data && data.porEmpresa && typeof data.porEmpresa === 'object') {
      _porEmpresaCache = { ...data.porEmpresa };
    } else if (data && Array.isArray(data.favoritos) && data.empresaId) {
      _porEmpresaCache = { [data.empresaId]: data.favoritos };
    } else {
      _porEmpresaCache = { ..._porEmpresaCache };
    }

    const daEmpresa = favoritosFromHomeDoc(data, _empresaId);
    if (daEmpresa) {
      _aplicarLista(daEmpresa);
      return;
    }
    // Sem config para esta empresa → default + cache local se houver
    const local = _readLocal(_uid, _empresaId);
    _aplicarLista(local || HOME_MODULOS_PRIMARIOS, { persistLocal: false });
  }, (e) => console.warn('[HomeFavoritos] onSnapshot:', e));
}

/**
 * Inicializa com contexto do kernel (uid + empresa ativa).
 * Seguro chamar mais de uma vez (ex.: troca de empresa com reload).
 * @param {{ uid: string, empresaId: string }} ctx
 */
export function initHomeFavoritos(ctx) {
  const uid = ctx?.uid || null;
  const empresaId = ctx?.empresaId || null;
  if (!uid || !empresaId) return;

  const mudou = uid !== _uid || empresaId !== _empresaId;
  _uid = uid;
  _empresaId = empresaId;

  // Pintura imediata do cache local (ou default) antes do snapshot
  const local = _readLocal(uid, empresaId);
  _aplicarLista(local || HOME_MODULOS_PRIMARIOS, { persistLocal: false });

  if (mudou) _assinar();
}

export function getHomeFavoritosEmpresaId() {
  return _empresaId;
}
