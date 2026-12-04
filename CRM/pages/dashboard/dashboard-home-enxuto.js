/**
 * Home enxuta do Dashboard — 8 módulos em destaque; demais em "Mais módulos".
 * Ordem padrão: OS, Caixa, Estoque, Compras / Central de Alertas, Clientes, Pós-venda, Relatórios.
 * Preferência de aberto/fechado em config/painel.
 * Favoritos personalizáveis: até 8 ids, ordem preservada (ver home-favoritos.js).
 */

export const HOME_MODULOS_PRIMARIOS = [
  'os',
  'caixa',
  'estoque',
  'compras',
  'central-alertas',
  'clientes',
  'pos-venda',
  'relatorios',
];

/** data-sid da sidebar equivalentes aos 8 primários (default). */
export const SIDEBAR_SIDS_PRIMARIOS = [
  'os',
  'caixa',
  'estoque',
  'compras',
  'central-alertas',
  'clientes',
  'pos-venda',
  'relatorios',
];

/** Limite fixo de espaços de acesso rápido no painel. */
export const MAX_HOME_FAVORITOS = 8;

export const LS_MAIS_MODULOS = 'cc_home_mais_modulos_aberto';
export const PAINEL_CAMPO_MAIS = 'homeMaisModulosAberto';

export function isModuloPrimario(id) {
  return HOME_MODULOS_PRIMARIOS.includes(String(id || ''));
}

/**
 * Normaliza lista de favoritos: strings, sem duplicata, máx. 8.
 * @param {unknown} ids
 * @param {string[]} [fallback]
 * @returns {string[]}
 */
export function sanitizarHomeFavoritos(ids, fallback = HOME_MODULOS_PRIMARIOS) {
  const base = Array.isArray(ids) ? ids : null;
  if (!base || base.length === 0) {
    return fallback.slice(0, MAX_HOME_FAVORITOS);
  }
  const seen = new Set();
  const out = [];
  for (const raw of base) {
    const id = String(raw || '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_HOME_FAVORITOS) break;
  }
  return out.length ? out : fallback.slice(0, MAX_HOME_FAVORITOS);
}

/**
 * Extrai favoritos da empresa ativa a partir do doc preferencias/home.
 * @param {object|null|undefined} data
 * @param {string} empresaId
 * @returns {string[]|null} null = sem config para esta empresa
 */
export function favoritosFromHomeDoc(data, empresaId) {
  if (!data || typeof data !== 'object') return null;
  const emp = String(empresaId || '');
  if (!emp) return null;
  const mapa = data.porEmpresa && typeof data.porEmpresa === 'object' ? data.porEmpresa : null;
  if (mapa && Array.isArray(mapa[emp])) {
    return sanitizarHomeFavoritos(mapa[emp]);
  }
  // Legado: array plano sem isolamento (migra só se empresa bater ou campo ausente)
  if (Array.isArray(data.favoritos)) {
    if (!data.empresaId || data.empresaId === emp) {
      return sanitizarHomeFavoritos(data.favoritos);
    }
  }
  return null;
}

/**
 * Resultado de tentar adicionar um módulo aos favoritos.
 * @typedef {{ ok: true, favoritos: string[] } | { ok: false, motivo: 'duplicado'|'cheio', favoritos: string[] }} ToggleAddResult
 */

/**
 * Remove id da lista (sem efeito se não existir).
 * @param {string[]} favoritos
 * @param {string} id
 */
export function removerHomeFavorito(favoritos, id) {
  const mid = String(id || '');
  return sanitizarHomeFavoritos(favoritos.filter((x) => x !== mid), []);
}

/**
 * Adiciona id se houver vaga e não estiver duplicado.
 * @param {string[]} favoritos
 * @param {string} id
 * @returns {ToggleAddResult}
 */
export function adicionarHomeFavorito(favoritos, id) {
  const cur = sanitizarHomeFavoritos(favoritos, []);
  const mid = String(id || '').trim();
  if (!mid) return { ok: false, motivo: 'duplicado', favoritos: cur };
  if (cur.includes(mid)) return { ok: false, motivo: 'duplicado', favoritos: cur };
  if (cur.length >= MAX_HOME_FAVORITOS) {
    return { ok: false, motivo: 'cheio', favoritos: cur };
  }
  return { ok: true, favoritos: sanitizarHomeFavoritos([...cur, mid], []) };
}

/**
 * Substitui um favorito existente por um novo (confirmação já feita na UI).
 * @param {string[]} favoritos
 * @param {string} removerId
 * @param {string} adicionarId
 */
export function substituirHomeFavorito(favoritos, removerId, adicionarId) {
  const midAdd = String(adicionarId || '').trim();
  const midRem = String(removerId || '').trim();
  if (!midAdd || !midRem) return sanitizarHomeFavoritos(favoritos, []);
  const cur = sanitizarHomeFavoritos(favoritos, []);
  if (!cur.includes(midRem)) return cur;
  if (cur.includes(midAdd)) return cur;
  return sanitizarHomeFavoritos(
    cur.map((id) => (id === midRem ? midAdd : id)),
    [],
  );
}

/**
 * Reordena favoritos arrastando fromIndex → toIndex.
 * @param {string[]} favoritos
 * @param {number} fromIndex
 * @param {number} toIndex
 */
export function reordenarHomeFavoritos(favoritos, fromIndex, toIndex) {
  const cur = sanitizarHomeFavoritos(favoritos, []);
  if (
    fromIndex < 0 || toIndex < 0 ||
    fromIndex >= cur.length || toIndex >= cur.length ||
    fromIndex === toIndex
  ) {
    return cur;
  }
  const next = cur.slice();
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

/**
 * Reordena lista de ids: os favoritos/primários primeiro (ordem dada), depois o restante.
 * @param {string[]} ids
 * @param {string[]} [primarios]
 */
export function ordenarComPrimariosPrimeiro(ids, primarios = HOME_MODULOS_PRIMARIOS) {
  const seen = new Set();
  const out = [];
  for (const p of primarios) {
    if (ids.includes(p) && !seen.has(p)) {
      out.push(p);
      seen.add(p);
    }
  }
  for (const id of ids) {
    if (!seen.has(id)) {
      out.push(id);
      seen.add(id);
    }
  }
  return out;
}

/** Lê preferência local (padrão: fechado). */
export function lerMaisModulosAbertoLocal() {
  try {
    const v = localStorage.getItem(LS_MAIS_MODULOS);
    if (v === null || v === undefined || v === '') return false;
    return v === '1' || v === 'true';
  } catch {
    return false;
  }
}

export function gravarMaisModulosAbertoLocal(aberto) {
  try {
    localStorage.setItem(LS_MAIS_MODULOS, aberto ? '1' : '0');
  } catch { /* ignore */ }
}

/**
 * Extrai booleano do doc config/painel.
 * @param {object|null|undefined} data
 */
export function maisModulosAbertoFromPainel(data) {
  if (!data || typeof data[PAINEL_CAMPO_MAIS] !== 'boolean') return null;
  return data[PAINEL_CAMPO_MAIS];
}
