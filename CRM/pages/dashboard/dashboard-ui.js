/* ============================================
CELL CITY CRM — DASHBOARD — INTERFACE
Etapa 6 da refatoração modular: relógio, calendário, notas, config de alertas,
grid de módulos (RBAC), navegação e modal de OS do alerta.
Mixin aplicado em Dashboard.prototype (ver dashboard.js) — mesmo `this` de sempre.
============================================ */
import { db, doc, getDoc, setDoc, serverTimestamp, onSnapshot } from "../../scripts/firebase.js";
import { podeVisualizar } from '../../shared/permissoes.js';
import { tData } from '../../shared/tenant-query.js';
import { escHtml } from '../../shared/sanitize.js';
import { getEmpresaId } from '../../scripts/kernel.js';
import { RBAC_CARD_PARA_MODULO_ID, dashboardShared } from './dashboard-state.js';
import {
  PAINEL_CAMPO_MAIS,
  lerMaisModulosAbertoLocal,
  gravarMaisModulosAbertoLocal,
  maisModulosAbertoFromPainel,
} from './dashboard-home-enxuto.js';
import {
  initHomeFavoritos,
  getHomeFavoritos,
  isHomeFavorito,
  toggleHomeFavorito,
  substituirFavoritoHome,
  reordenarFavoritosHome,
} from '../../shared/home-favoritos.js';

export const dashboardUiMixin = {
  // ===== RELÓGIO & DATA COMPLETA =====
  setupClock() {
    const clockEl = document.getElementById('clock-display');
    const dateText = document.getElementById('date-text');
    const dayOfYearEl = document.getElementById('day-of-year-display');

    const update = () => {
      const now = new Date();

      // DATA COMPLETA — Ex: "Sexta-feira, 29 de maio de 2026"
      const dateOptions = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      };
      let dateFull = now.toLocaleDateString('pt-BR', dateOptions);
      // Capitaliza a primeira letra
      dateFull = dateFull.charAt(0).toUpperCase() + dateFull.slice(1);

      // HORA APENAS — Ex: "17:50"
      const timeStr = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });

      // DIA DO ANO — Ex: "152"
      const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);

      if (dateText) dateText.textContent = dateFull;
      if (clockEl) clockEl.textContent = timeStr;
      if (dayOfYearEl) dayOfYearEl.textContent = dayOfYear;
    };

    update();
    setInterval(update, 1000);
  },

  // ===== BLOCO DE NOTAS =====
  setupNotas() {
    const btnNotas  = document.getElementById('dock-notas');
    const panel     = document.getElementById('nota-panel');
    const btnClose  = document.getElementById('nota-close');
    const textarea  = document.getElementById('nota-textarea');
    const statusEl  = document.getElementById('nota-status');
    if (!btnNotas || !panel || !textarea) return;

    // Identidade ESTÁVEL da conta (substitui o antigo cc_nota_uid aleatório).
    let docRef = doc(db, 'notas_usuarios', dashboardShared.uid);
    let saveTimer = null;
    let notaUnsub = null;

    const setStatus = (msg) => { if (statusEl) statusEl.textContent = msg; };

    // Sincronização em tempo real — aplica valor remoto quando não está digitando
    const assinarNota = () => {
      if (notaUnsub) { notaUnsub(); notaUnsub = null; }
      docRef = doc(db, 'notas_usuarios', dashboardShared.uid);
      notaUnsub = onSnapshot(docRef, (snap) => {
        const remoto = snap.exists() ? (snap.data().conteudo || '') : '';
        if (document.activeElement !== textarea && textarea.value !== remoto) {
          textarea.value = remoto;
        }
        setStatus('✓ sincronizado');
      }, () => setStatus(''));
    };
    assinarNota();

    // Salva nota no Firestore (debounce 1s)
    const salvarNota = () => {
      clearTimeout(saveTimer);
      setStatus('digitando...');
      saveTimer = setTimeout(async () => {
        setStatus('salvando...');
        try {
          await setDoc(docRef, tData({
            conteudo:    textarea.value,
            atualizadoEm: serverTimestamp(),
            userId: dashboardShared.uid
          }));
          setStatus('✓ salvo');
        } catch { setStatus('⚠ erro ao salvar'); }
      }, 1000);
    };

    // Abre/fecha painel
    btnNotas.addEventListener('click', () => {
      const aberto = panel.style.display !== 'none';
      panel.style.display = aberto ? 'none' : 'flex';
      if (!aberto) textarea.focus();
    });

    btnClose.addEventListener('click', () => { panel.style.display = 'none'; });

    // Auto-save ao digitar
    textarea.addEventListener('input', salvarNota);
  },

  // ===== MINI CALENDÁRIO =====
  setupCalendar() {
    const dateBtn = document.getElementById('date-display');
    const popup = document.getElementById('calendar-popup');
    const prevBtn = document.getElementById('cal-prev');
    const nextBtn = document.getElementById('cal-next');
    const noteInput = document.getElementById('cal-note-input');

    dateBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleCalendar();
    });

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.state.calendar.viewDate.setMonth(this.state.calendar.viewDate.getMonth() - 1);
      this.renderCalendar();
    });

    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.state.calendar.viewDate.setMonth(this.state.calendar.viewDate.getMonth() + 1);
      this.renderCalendar();
    });

    noteInput.addEventListener('input', () => {
      if (!this.state.calendar.selectedDate) return;
      const key = `cellcity_note_${this.state.calendar.selectedDate}`;
      const value = noteInput.value.trim();
      if (value) {
        localStorage.setItem(key, value);
      } else {
        localStorage.removeItem(key);
      }
      this.renderCalendar();
    });

    this.renderCalendar();
  },

  toggleCalendar() {
    const popup = document.getElementById('calendar-popup');
    const dateBtn = document.getElementById('date-display');
    this.state.calendar.open = !this.state.calendar.open;
    popup.classList.toggle('visible', this.state.calendar.open);
    dateBtn.classList.toggle('active', this.state.calendar.open);
  },

  renderCalendar() {
    const viewDate = this.state.calendar.viewDate;
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const today = new Date();
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    document.getElementById('cal-title').textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const grid = document.getElementById('cal-grid');
    grid.innerHTML = '';

    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      grid.appendChild(this.createCalDay(day, true, null));
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
      grid.appendChild(this.createCalDay(d, false, dateStr, isToday));
    }

    const totalCells = grid.children.length;
    const remaining = (7 - (totalCells % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      grid.appendChild(this.createCalDay(i, true, null));
    }
  },

  createCalDay(day, isOtherMonth, dateStr, isToday = false) {
    const el = document.createElement('div');
    el.className = 'cal-day';
    if (isOtherMonth) el.classList.add('other-month');
    if (isToday) el.classList.add('today');
    if (dateStr && this.state.calendar.selectedDate === dateStr) el.classList.add('selected');
    if (dateStr && localStorage.getItem(`cellcity_note_${dateStr}`)) el.classList.add('has-note');
    el.textContent = day;
    if (!isOtherMonth && dateStr) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectCalDay(dateStr);
      });
    }
    return el;
  },

  selectCalDay(dateStr) {
    this.state.calendar.selectedDate = dateStr;
    const [y, m, d] = dateStr.split('-');
    const display = `${d}/${m}/${y}`;
    document.getElementById('cal-note-date').textContent = display;
    const noteArea = document.getElementById('cal-note-area');
    const noteInput = document.getElementById('cal-note-input');
    noteArea.style.display = 'block';
    noteInput.value = localStorage.getItem(`cellcity_note_${dateStr}`) || '';
    noteInput.focus();
    this.renderCalendar();
  },

  // ===== MÓDULOS (home enxuta + favoritos personalizáveis + config/painel) =====
  setupModules() {
    document.querySelectorAll('.module-card[data-module]').forEach(card => {
      const moduloId = RBAC_CARD_PARA_MODULO_ID[card.getAttribute('data-module')];
      if (moduloId && !podeVisualizar(moduloId)) {
        card.style.display = 'none';
        card.dataset.rbacHidden = '1';
        return;
      }
      card.addEventListener('click', (e) => {
        if (e.target.closest('.home-fav-star')) return;
        const module = card.getAttribute('data-module');
        this.navigateTo(module);
      });
    });
    this._initHomeFavoritosPainel();
    this._aplicarHomeEnxuta();
  },

  _initHomeFavoritosPainel() {
    let empresaId = '';
    try { empresaId = getEmpresaId(); } catch { empresaId = ''; }
    if (dashboardShared.uid && empresaId) {
      initHomeFavoritos({ uid: dashboardShared.uid, empresaId });
    }

    this._garantirEstrelasHome();
    this._aplicarLayoutFavoritosHome();
    this._setupDragFavoritosHome();
    this._garantirDialogSubstituirFavorito();

    if (!this._homeFavBound) {
      this._homeFavBound = true;
      window.addEventListener('cc-home-favoritos-changed', () => {
        this._aplicarLayoutFavoritosHome();
        this._sincronizarSidebarComFavoritos();
      });
    }
  },

  _garantirEstrelasHome() {
    document.querySelectorAll('.module-card[data-module]').forEach((card) => {
      if (card.dataset.rbacHidden === '1') return;
      let btn = card.querySelector('.home-fav-star');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'home-fav-star';
        btn.setAttribute('aria-label', 'Favoritar módulo');
        card.appendChild(btn);
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this._onStarHomeFavorito(card.getAttribute('data-module'));
        });
      }
    });
  },

  async _onStarHomeFavorito(moduleId) {
    const resultado = await toggleHomeFavorito(moduleId);
    if (resultado?.precisaSubstituir) {
      this._abrirDialogSubstituirFavorito(moduleId);
    }
  },

  _aplicarLayoutFavoritosHome() {
    const gridFav = document.getElementById('modules-grid-primarios');
    const gridMais = document.getElementById('modules-grid-mais');
    if (!gridFav || !gridMais) return;

    const section = document.getElementById('modules-section');
    const cards = [...(section ? section.querySelectorAll('.module-card[data-module]') : [])];
    const byId = new Map();
    cards.forEach((c) => byId.set(c.getAttribute('data-module'), c));

    const favoritos = getHomeFavoritos();
    favoritos.forEach((id) => {
      const card = byId.get(id);
      if (!card || card.dataset.rbacHidden === '1') return;
      card.dataset.homeTier = 'primario';
      card.draggable = true;
      gridFav.appendChild(card);
    });

    // Demais módulos (ordem estável do HTML original via data-module no DOM restante)
    const resto = cards
      .filter((c) => !favoritos.includes(c.getAttribute('data-module')))
      .filter((c) => c.dataset.rbacHidden !== '1');
    resto.forEach((card) => {
      card.dataset.homeTier = 'mais';
      card.draggable = false;
      card.classList.remove('home-fav-dragging', 'home-fav-drag-over');
      gridMais.appendChild(card);
    });

    this._atualizarEstrelasHome();
    this._sincronizarSidebarComFavoritos();
  },

  _atualizarEstrelasHome() {
    document.querySelectorAll('.module-card[data-module] .home-fav-star').forEach((btn) => {
      const card = btn.closest('.module-card[data-module]');
      const id = card?.getAttribute('data-module');
      const on = isHomeFavorito(id);
      btn.classList.toggle('on', on);
      btn.textContent = on ? '★' : '☆';
      btn.title = on ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  },

  _setupDragFavoritosHome() {
    const grid = document.getElementById('modules-grid-primarios');
    if (!grid || grid.dataset.homeFavDnD === '1') return;
    grid.dataset.homeFavDnD = '1';

    let dragSrc = null;

    grid.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.module-card[data-module]');
      if (!card || !grid.contains(card)) return;
      if (e.target.closest('.home-fav-star')) {
        e.preventDefault();
        return;
      }
      dragSrc = card;
      card.classList.add('home-fav-dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', card.getAttribute('data-module') || ''); } catch { /* ignore */ }
    });

    grid.addEventListener('dragend', () => {
      if (dragSrc) dragSrc.classList.remove('home-fav-dragging');
      grid.querySelectorAll('.home-fav-drag-over').forEach((el) => el.classList.remove('home-fav-drag-over'));
      dragSrc = null;
    });

    grid.addEventListener('dragover', (e) => {
      e.preventDefault();
      const card = e.target.closest('.module-card[data-module]');
      if (!card || card === dragSrc || !grid.contains(card)) return;
      grid.querySelectorAll('.home-fav-drag-over').forEach((el) => el.classList.remove('home-fav-drag-over'));
      card.classList.add('home-fav-drag-over');
      e.dataTransfer.dropEffect = 'move';
    });

    grid.addEventListener('drop', (e) => {
      e.preventDefault();
      const target = e.target.closest('.module-card[data-module]');
      if (!target || !dragSrc || target === dragSrc || !grid.contains(target)) return;
      target.classList.remove('home-fav-drag-over');

      const ids = [...grid.querySelectorAll('.module-card[data-module]')].map((c) => c.getAttribute('data-module'));
      const from = ids.indexOf(dragSrc.getAttribute('data-module'));
      const targetId = target.getAttribute('data-module');
      if (from < 0 || !targetId) return;

      const rect = target.getBoundingClientRect();
      const after = e.clientX > rect.left + rect.width / 2;
      const ordered = ids.slice();
      const [item] = ordered.splice(from, 1);
      let insertAt = ordered.indexOf(targetId);
      if (insertAt < 0) return;
      if (after) insertAt += 1;
      ordered.splice(insertAt, 0, item);

      const toIndex = ordered.indexOf(item);
      reordenarFavoritosHome(from, toIndex);
    });
  },

  _sincronizarSidebarComFavoritos() {
    const navEl = document.getElementById('sidebar-nav');
    const toggle = document.getElementById('sidebar-mais-toggle');
    const mais = document.getElementById('sidebar-mais-itens');
    if (!navEl || !toggle) return;

    const favoritos = getHomeFavoritos();
    // Mapeia data-module do card → data-sid da sidebar (agenda ↔ acaodasemana)
    const sidDeModulo = (id) => (id === 'acaodasemana' ? 'agenda' : id);

    favoritos.forEach((id) => {
      const sid = sidDeModulo(id);
      const el = navEl.querySelector(`.sidebar-item[data-sid="${sid}"]`);
      if (!el) return;
      el.dataset.homeTier = 'primario';
      if (mais && mais.contains(el)) {
        navEl.insertBefore(el, toggle);
      } else {
        navEl.insertBefore(el, toggle);
      }
    });

    // Itens estáticos que não estão nos favoritos voltam para "Mais"
    if (mais) {
      [...navEl.querySelectorAll('.sidebar-item[data-sid]')].forEach((el) => {
        if (el.closest('#sidebar-mais-itens')) return;
        if (el.dataset.ccFav === '1') return; // injetados pela Central de Módulos
        const sid = el.dataset.sid;
        const moduloId = sid === 'agenda' ? 'acaodasemana' : sid;
        if (favoritos.includes(moduloId) || favoritos.includes(sid)) return;
        if (sid === 'notas') return; // utilitário permanece em Mais
        el.dataset.homeTier = 'mais';
        mais.appendChild(el);
      });
    }
  },

  _garantirDialogSubstituirFavorito() {
    if (document.getElementById('home-fav-replace')) return;
    const wrap = document.createElement('div');
    wrap.id = 'home-fav-replace';
    wrap.className = 'home-fav-replace';
    wrap.hidden = true;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = `
      <div class="home-fav-replace-box">
        <div class="home-fav-replace-title">Substituir favorito</div>
        <p class="home-fav-replace-desc">Os 8 espaços estão ocupados. Escolha qual módulo sair para liberar a vaga.</p>
        <div class="home-fav-replace-list" id="home-fav-replace-list"></div>
        <div class="home-fav-replace-actions">
          <button type="button" class="home-fav-replace-cancel" id="home-fav-replace-cancel">Cancelar</button>
          <button type="button" class="home-fav-replace-ok" id="home-fav-replace-ok" disabled>Substituir</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);

    this._homeFavReplacePending = null;
    this._homeFavReplaceChoice = null;

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) this._fecharDialogSubstituirFavorito();
    });
    document.getElementById('home-fav-replace-cancel')?.addEventListener('click', () => {
      this._fecharDialogSubstituirFavorito();
    });
    document.getElementById('home-fav-replace-ok')?.addEventListener('click', async () => {
      const addId = this._homeFavReplacePending;
      const remId = this._homeFavReplaceChoice;
      if (!addId || !remId) return;
      await substituirFavoritoHome(remId, addId);
      this._fecharDialogSubstituirFavorito();
    });
  },

  _abrirDialogSubstituirFavorito(novoId) {
    this._garantirDialogSubstituirFavorito();
    const wrap = document.getElementById('home-fav-replace');
    const list = document.getElementById('home-fav-replace-list');
    const okBtn = document.getElementById('home-fav-replace-ok');
    if (!wrap || !list) return;

    this._homeFavReplacePending = novoId;
    this._homeFavReplaceChoice = null;
    if (okBtn) okBtn.disabled = true;

    const section = document.getElementById('modules-section');
    list.innerHTML = getHomeFavoritos().map((id) => {
      const card = section?.querySelector(`.module-card[data-module="${id}"]`);
      const nome = card?.querySelector('h3')?.textContent?.trim() || id;
      const icone = card?.querySelector('.module-icon')?.textContent?.trim() || '📦';
      return `<button type="button" class="home-fav-replace-item" data-id="${escHtml(id)}">
        <span class="home-fav-replace-ico">${escHtml(icone)}</span>
        <span class="home-fav-replace-nome">${escHtml(nome)}</span>
      </button>`;
    }).join('');

    list.querySelectorAll('.home-fav-replace-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        list.querySelectorAll('.home-fav-replace-item').forEach((b) => b.classList.remove('on'));
        btn.classList.add('on');
        this._homeFavReplaceChoice = btn.dataset.id;
        if (okBtn) okBtn.disabled = false;
      });
    });

    wrap.hidden = false;
  },

  _fecharDialogSubstituirFavorito() {
    const wrap = document.getElementById('home-fav-replace');
    if (wrap) wrap.hidden = true;
    this._homeFavReplacePending = null;
    this._homeFavReplaceChoice = null;
  },

  _aplicarHomeEnxuta() {
    const detalhes = document.getElementById('mais-modulos');
    const sidebarToggle = document.getElementById('sidebar-mais-toggle');
    const sidebarMais = document.getElementById('sidebar-mais-itens');

    const aplicarAberto = (aberto) => {
      if (detalhes) detalhes.open = !!aberto;
      if (sidebarMais) sidebarMais.hidden = !aberto;
      if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      gravarMaisModulosAbertoLocal(!!aberto);
    };

    // Local imediato; Firestore sincroniza nos dois PCs
    aplicarAberto(lerMaisModulosAbertoLocal());
    this._syncMaisModulosFromFirestore().then((online) => {
      if (typeof online === 'boolean') aplicarAberto(online);
    });

    if (detalhes && !detalhes.dataset.enxutoBound) {
      detalhes.dataset.enxutoBound = '1';
      detalhes.addEventListener('toggle', () => {
        const aberto = !!detalhes.open;
        aplicarAberto(aberto);
        this._persistMaisModulosOnline(aberto);
      });
    }
    if (sidebarToggle && !sidebarToggle.dataset.enxutoBound) {
      sidebarToggle.dataset.enxutoBound = '1';
      sidebarToggle.addEventListener('click', () => {
        const aberto = !(sidebarMais && !sidebarMais.hidden);
        aplicarAberto(aberto);
        this._persistMaisModulosOnline(aberto);
      });
    }

    // Layout dos favoritos (substitui a ordem fixa dos 8 primários)
    this._aplicarLayoutFavoritosHome();
  },

  async _syncMaisModulosFromFirestore() {
    try {
      const snap = await getDoc(doc(db, 'config', 'painel'));
      return maisModulosAbertoFromPainel(snap.exists() ? snap.data() : null);
    } catch (e) {
      console.warn('[Home enxuta] preferência online indisponível; usando local:', e);
      return null;
    }
  },

  async _persistMaisModulosOnline(aberto) {
    try {
      await setDoc(doc(db, 'config', 'painel'), {
        [PAINEL_CAMPO_MAIS]: !!aberto,
        atualizadoEm: serverTimestamp(),
      }, { merge: true });
    } catch (e) {
      console.warn('[Home enxuta] falha ao salvar preferência online:', e);
    }
  },

  navigateTo(module) {
    const routes = {
      os: '../../pages/os/index.html',
      'central-comandos': '../../pages/central-comandos/index.html',
      'central-informacoes': '../../pages/central-informacoes/index.html',
      autoatendimento: '../../pages/autoatendimento/index.html',
      clientes: '../../pages/clientes/index.html',
      caixa: '../../pages/caixa/index.html',
      estoque: '../../pages/estoque/index.html',
      campanhas: '../../pages/campanhas/index.html',
      analise: '../../pages/analise/index.html',
      relatorios: '../../pages/relatorios/index.html',
      'pos-venda': '../../pages/pos-venda/index.html',
      config: '../../pages/config/index.html',
      fornecedor: '../../pages/fornecedor/index.html',
      financeiro: '../../pages/financeiro/index.html',
      'em-breve': '../../pages/em-breve/index.html',
      'minha-semana':        '../../pages/minha-semana/index.html',
      'acaodasemana':        '../../pages/acaodasemana/index.html',
      'portal-cliente':      '../../pages/portal-cliente/admin.html',
      'portal-tecnico':      '../../pages/portal-tecnico/index.html',
      'diario':              '../../pages/diario/index.html',
      'central-alertas':     '../../pages/central-alertas/index.html',
      'central-organizacao': '../../pages/central-organizacao/index.html',
      'contas':              '../../pages/contas/index.html',
      'catalogo':            '../../pages/catalogo/index.html',
      'relatorios':          '../../pages/relatorios/index.html',
      'crm-comercial':       '../../pages/crm-comercial/index.html',
      'compras':             '../../pages/compras/index.html',
      'auditoria':           '../../pages/auditoria/index.html'
    };
    const url = routes[module];
    if (url) {
      console.log(`[Router] Navegando para: ${module}`);
      window.location.href = url;
    } else {
      console.warn(`[Router] Rota não encontrada: ${module}`);
    }
  },

  // ===== AVISO DE EVENTOS DA AGENDA =====
  // Prioridade: 1. Atrasados (qualquer dia), 2. Horário atual, 3. Próximos (até 15 min)
  // ⚠ O alerta sonoro REPETE a cada ciclo ENQUANTO houver tarefas vencidas não concluídas.
  // Só para quando TODAS as tarefas atrasadas forem concluídas.
  // ===== CONFIGURAÇÃO DE ALERTAS =====
  setupConfigAlertas() {
    const modal = document.getElementById('modal-config-alertas');
    const btnFechar = document.getElementById('btn-fechar-config-alertas');
    const btnSalvar = document.getElementById('btn-salvar-config');
    const btnTestar = document.getElementById('btn-testar-som');
    const chkSilencio = document.getElementById('config-silencio-ativo');
    const camposSilencio = document.getElementById('config-silencio-campos');

    if (!modal) return;

    // Abre a config de alertas (chamado pelo botão ⚙️ do card oculto)
    const abrirConfig = (e) => {
      if (e) e.stopPropagation();
      this.carregarConfigAlertasUI();
      modal.style.display = 'flex';
    };

    const btnAbrir = document.getElementById('btn-abrir-config-alertas');
    if (btnAbrir) btnAbrir.addEventListener('click', abrirConfig);

    if (btnFechar) {
      btnFechar.addEventListener('click', () => { modal.style.display = 'none'; });
    }
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.style.display = 'none';
    });

    if (chkSilencio && camposSilencio) {
      chkSilencio.addEventListener('change', () => {
        camposSilencio.style.display = chkSilencio.checked ? 'flex' : 'none';
      });
    }
    if (btnSalvar) {
      btnSalvar.addEventListener('click', () => {
        this.salvarConfigAlertas();
        modal.style.display = 'none';
      });
    }
    if (btnTestar) {
      btnTestar.addEventListener('click', () => {
        if (this._tocarSomVencida) this._tocarSomVencida();
      });
    }
  },

  carregarConfigAlertas() {
    try {
      const raw = localStorage.getItem('cc_config_alertas');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      som: {
        ativo: false,
        horarioInicio: '08:00',
        horarioFim: '18:00',
        diasSemana: [1, 2, 3, 4, 5],
        silencio: { ativo: false, inicio: '12:00', fim: '13:00' }
      },
      alertasComSom: {
        acaoSemanaVencidas: true,
        acaoSemanaAgora: false,
        acaoSemanaProximas: false,
        posVendaCritico: false,
        osAguardandoCliente: false,
        avaliacoesCriticas: false
      },
      pulsacao: { critico: true, atencao: false }
    };
  },

  carregarConfigAlertasUI() {
    const config = this.carregarConfigAlertas();
    this._setChecked('config-som-ativo', config.som.ativo);
    this._setValue('config-som-inicio', config.som.horarioInicio);
    this._setValue('config-som-fim', config.som.horarioFim);
    document.querySelectorAll('.config-dia-sem').forEach(chk => {
      chk.checked = config.som.diasSemana.includes(parseInt(chk.value));
    });
    this._setChecked('config-silencio-ativo', config.som.silencio.ativo);
    this._setValue('config-silencio-inicio', config.som.silencio.inicio);
    this._setValue('config-silencio-fim', config.som.silencio.fim);
    const camposSilencio = document.getElementById('config-silencio-campos');
    if (camposSilencio) {
      camposSilencio.style.display = config.som.silencio.ativo ? 'flex' : 'none';
    }
    document.querySelectorAll('.config-alerta-som').forEach(chk => {
      const tipo = chk.getAttribute('data-tipo');
      chk.checked = config.alertasComSom[tipo] === true;
    });
    document.querySelectorAll('.config-pulsacao').forEach(chk => {
      const nivel = chk.getAttribute('data-nivel');
      chk.checked = config.pulsacao[nivel] === true;
    });
  },

  salvarConfigAlertas() {
    const config = {
      som: {
        ativo: this._getChecked('config-som-ativo'),
        horarioInicio: this._getValue('config-som-inicio', '08:00'),
        horarioFim: this._getValue('config-som-fim', '18:00'),
        diasSemana: Array.from(document.querySelectorAll('.config-dia-sem:checked')).map(c => parseInt(c.value)),
        silencio: {
          ativo: this._getChecked('config-silencio-ativo'),
          inicio: this._getValue('config-silencio-inicio', '12:00'),
          fim: this._getValue('config-silencio-fim', '13:00')
        }
      },
      alertasComSom: {},
      pulsacao: {
        critico: document.querySelector('.config-pulsacao[data-nivel="critico"]')?.checked ?? true,
        atencao: document.querySelector('.config-pulsacao[data-nivel="atencao"]')?.checked ?? false
      }
    };
    document.querySelectorAll('.config-alerta-som').forEach(chk => {
      config.alertasComSom[chk.getAttribute('data-tipo')] = chk.checked;
    });
    localStorage.setItem('cc_config_alertas', JSON.stringify(config));
    console.log('✅ Configuração de alertas salva:', config);
  },

  // ===== MODAL: LISTA DE OS DO ALERTA =====
  mostrarAlertaOS(alerta) {
    const modal   = document.getElementById('os-alerta-modal');
    const titleEl = document.getElementById('os-modal-title');
    const listEl  = document.getElementById('os-modal-list');
    if (!modal || !titleEl || !listEl) return;

    titleEl.textContent = alerta._titulo || alerta.title;
    const labelDias = alerta._tipo === 'pronto_nao_retirado' ? 'aguardando retirada' : 'sem resposta';

    listEl.innerHTML = alerta._osData.map(os => `
      <div style="background:#1a1d1b;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:14px 16px;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:start;">
        <span style="font-size:12px;font-weight:800;color:#00e676;grid-row:1/3;">${escHtml(os.id)}</span>
        <span style="font-size:14px;font-weight:700;color:#fff;">${escHtml(os.clientName || '—')}</span>
        <span style="font-size:12px;color:#6b7280;">${os.phone ? '📞 ' + escHtml(os.phone) : 'Sem telefone'}</span>
        <span style="font-size:11px;color:#f59e0b;font-weight:600;grid-column:1/-1;margin-top:4px;">⏱ ${Number(os._dias) || 0} dia(s) ${labelDias}</span>
      </div>`).join('');

    modal.style.display = 'flex';
  }
};
