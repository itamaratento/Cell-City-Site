import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const BRAND = Object.freeze({
  name: 'Cell City Informática',
  address: 'Rua 6, 455 – Setor Central – Goiânia',
  whatsappDisplay: '(62) 98160-5863',
  whatsappLink: 'https://wa.me/5562981605863',
  site: 'https://cellcityinformatica.com.br',
});

export const THEMES = ['celular', 'notebook', 'impressora', 'acessorios'];

/**
 * Catálogo rotativo de 16 variações (4 por tema) para garantir artes e legendas
 * sempre variadas no post diário das 9h.
 * Regra estrita: nunca incluir "Loja 01" nem horário de sábado.
 */
export const CATALOG = {
  celular: {
    label: 'ASSISTÊNCIA DE CELULARES',
    accent: '#00E676',
    accentSoft: 'rgba(0, 230, 118, 0.16)',
    photo: 'imagens/telatecnico.jpeg',
    seal: 'GARANTIA REAL',
    variations: [
      {
        headlineTop: 'CELULAR QUEBROU?',
        headlineAccent: 'RESOLVEMOS RÁPIDO!',
        bullets: ['Troca de Tela', 'Troca de Bateria', 'Conector de Carga', 'Reparo de Placa'],
        caption: [
          '📱 Seu celular quebrou, descarrega rápido ou parou de carregar? A Cell City Informática resolve rápido e com garantia real em Goiânia!',
          '',
          '✅ Troca de tela, bateria, conector e reparo de placa',
          `💬 Orçamento no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ConsertoDeCelularGoiania #TrocaDeTelaGoiania #SetorCentralGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'TELA TRINCADA?',
        headlineAccent: 'DEIXE NOVO DE NOVO!',
        bullets: ['Peças Selecionadas', 'Atendimento Ágil', 'Diagnóstico Claro', 'Garantia no Serviço'],
        caption: [
          '🔧 Tela trincada ou touch falhando? Não fique sem seu aparelho! Fazemos troca de tela com peças selecionadas e garantia real.',
          '',
          '✅ Atendimento rápido no Setor Central',
          `💬 Chame no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #TrocaDeTelaGoiania #AssistenciaTecnicaGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'BATERIA VICIADA?',
        headlineAccent: 'RECUPERE A AUTONOMIA!',
        bullets: ['Troca de Bateria', 'Conector de Carga', 'Câmera e Áudio', 'Revisão Completa'],
        caption: [
          '🔋 Seu celular não aguenta fora da tomada? Na Cell City Informática trocamos sua bateria com rapidez, segurança e garantia real.',
          '',
          '✅ Bateria, conector de carga e manutenção completa',
          `💬 Fale com um técnico: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #TrocaDeBateriaGoiania #ConsertoDeCelular #SetorCentralGoiania',
        ].join('\n'),
      },
      {
        headlineTop: 'CELULAR NÃO LIGA?',
        headlineAccent: 'DIAGNÓSTICO TÉCNICO!',
        bullets: ['Reparo de Placa', 'Desoxidação', 'Conector e Carga', 'Orçamento Transparente'],
        caption: [
          '⚡ Celular molhou, travou ou não liga mais? Traga para a bancada especializada da Cell City Informática!',
          '',
          '✅ Diagnóstico transparente e reparo profissional com garantia',
          `💬 Orçamento pelo WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #AssistenciaTecnicaGoiania #ReparoDeCelular #Goiania',
        ].join('\n'),
      },
    ],
  },

  notebook: {
    label: 'MANUTENÇÃO DE NOTEBOOKS',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    photo: 'imagens/notebookprincipal.jpeg',
    seal: 'GARANTIA REAL',
    variations: [
      {
        headlineTop: 'NOTEBOOK LENTO?',
        headlineAccent: 'ATÉ 10X MAIS RÁPIDO!',
        bullets: ['Upgrade SSD', 'Memória RAM', 'Formatação Limpa', 'Garantia Real'],
        caption: [
          '💻 Notebook lento ou travando no trabalho? Com upgrade de SSD ele fica até 10x mais rápido na Cell City Informática!',
          '',
          '✅ Upgrade SSD, memória RAM, formatação e limpeza interna',
          `💬 Peça seu orçamento: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ConsertoDeNotebookGoiania #UpgradeSSD #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'NOTEBOOK ESQUENTANDO?',
        headlineAccent: 'LIMPEZA PREVENTIVA!',
        bullets: ['Limpeza Interna', 'Pasta Térmica', 'Troca de Teclado', 'Reparo de Placa'],
        caption: [
          '🔥 Notebook esquentando demais ou desligando sozinho? A limpeza preventiva com troca de pasta térmica evita danos graves!',
          '',
          '✅ Manutenção preventiva e corretiva com garantia real',
          `💬 Agende pelo WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ManutencaoNotebookGoiania #AssistenciaTecnica #SetorCentralGoiania',
        ].join('\n'),
      },
      {
        headlineTop: 'FORMATAÇÃO PROFISSIONAL',
        headlineAccent: 'SEM PERDER SEUS ARQUIVOS!',
        bullets: ['Backup Seguro', 'Sistema Otimizado', 'Drivers Atualizados', 'Pronto para Uso'],
        caption: [
          '🖥️ Precisa formatar seu notebook com segurança e desempenho máximo? Fazemos backup e otimização completa na Cell City Informática.',
          '',
          '✅ Formatação, SSD e reparo de notebooks em Goiânia',
          `💬 Chame no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #FormatacaoGoiania #NotebookGoiania #SetorCentralGoiania',
        ].join('\n'),
      },
      {
        headlineTop: 'TELA OU DOBRADIÇA',
        headlineAccent: 'QUEBROU? A GENTE CONSERTA!',
        bullets: ['Troca de Tela', 'Reparo de Carcaça', 'Teclado e Bateria', 'Reparo de Placa'],
        caption: [
          '🛠️ Notebook com tela quebrada, teclado falhando ou carcaça solta? Conte com assistência especializada em Goiânia.',
          '',
          '✅ Peças selecionadas e garantia real em todos os serviços',
          `💬 Orçamento no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ConsertoDeNotebook #InformaticaGoiania #Goiania',
        ].join('\n'),
      },
    ],
  },

  impressora: {
    label: 'ASSISTÊNCIA DE IMPRESSORAS',
    accent: '#FACC15',
    accentSoft: 'rgba(250, 204, 21, 0.16)',
    photo: 'imagens/impressora1.jpeg',
    seal: 'GARANTIA REAL',
    variations: [
      {
        headlineTop: 'IMPRESSORA PAROU?',
        headlineAccent: 'ASSISTÊNCIA ESPECIALIZADA!',
        bullets: ['Desentupimento', 'Manutenção Completa', 'Peças Originais', 'Epson, HP e Canon'],
        caption: [
          '🖨️ Impressora falhando, entupida ou sem puxar papel? Conte com assistência técnica especializada na Cell City Informática!',
          '',
          '✅ Desentupimento, manutenção preventiva e reparo (Epson, HP e Canon)',
          `💬 Fale com um técnico: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ConsertoDeImpressoraGoiania #AssistenciaTecnicaGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'IMPRESSÃO FALHANDO?',
        headlineAccent: 'DESENTUPIMENTO TÉCNICO!',
        bullets: ['Cabeça de Impressão', 'Limpeza de Sistema', 'Reset e Revisão', 'Garantia Real'],
        caption: [
          '🎨 Impressão saindo riscada ou sem cor? Fazemos desentupimento técnico e revisão completa para sua impressora voltar a render!',
          '',
          '✅ Atendimento rápido para empresas e uso doméstico em Goiânia',
          `💬 Orçamento pelo WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ImpressoraGoiania #ManutencaoImpressora #SetorCentralGoiania',
        ].join('\n'),
      },
      {
        headlineTop: 'ATOLAMENTO DE PAPEL?',
        headlineAccent: 'REVISÃO COMPLETA!',
        bullets: ['Roletes e Tracionador', 'Limpeza Interna', 'Substituição de Peças', 'Teste de Qualidade'],
        caption: [
          '📄 Sua impressora não puxa papel ou trava toda hora? Traga para a Cell City Informática e resolva com diagnóstico transparente!',
          '',
          '✅ Manutenção especializada com garantia real',
          `💬 Chame no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #ConsertoDeImpressora #InformaticaGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'SUA EMPRESA NÃO PODE',
        headlineAccent: 'PARAR DE IMPRIMIR!',
        bullets: ['Manutenção Preventiva', 'Epson EcoTank', 'HP e Canon', 'Atendimento Ágil'],
        caption: [
          '🏢 Escritório ou loja com impressora parada? Na Cell City Informática você tem manutenção ágil e confiável no Setor Central.',
          '',
          '✅ Revisão completa e peças de qualidade com garantia',
          `💬 Solicite atendimento: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #AssistenciaImpressoraGoiania #SetorCentralGoiania #Goiania',
        ].join('\n'),
      },
    ],
  },

  acessorios: {
    label: 'ACESSÓRIOS & PERIFÉRICOS',
    accent: '#00E676',
    accentSoft: 'rgba(0, 230, 118, 0.16)',
    photo: 'imagens/frente1200.jpeg',
    seal: 'PROCEDÊNCIA',
    variations: [
      {
        headlineTop: 'ACESSÓRIOS DE QUALIDADE',
        headlineAccent: 'PARA SEU DIA A DIA!',
        bullets: ['Carregadores Turbo', 'Cabos Reforçados', 'Fones de Ouvido', 'Capas e Películas'],
        caption: [
          '⚡ Precisa de acessórios de qualidade e procedência para seu celular ou notebook? Passe na Cell City Informática!',
          '',
          '✅ Carregadores turbo, cabos reforçados, fones, capas e películas',
          `💬 Consulte no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #AcessoriosDeCelular #SetorCentralGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'PROTEJA SEU CELULAR',
        headlineAccent: 'COM QUEM ENTENDE!',
        bullets: ['Películas 3D / Vidro', 'Capas Anti-Impacto', 'Instalação na Hora', 'Qualidade Garantida'],
        caption: [
          '🛡️ Não arrisque a tela do seu celular! Temos capas resistentes e películas instaladas na hora na Cell City Informática.',
          '',
          '✅ Proteção real com ótimo custo-benefício em Goiânia',
          `💬 Consulte disponibilidade: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #CapasEPeliculas #CelularGoiania #SetorCentralGoiania',
        ].join('\n'),
      },
      {
        headlineTop: 'CARREGAMENTO RÁPIDO',
        headlineAccent: 'E SEGURO DE VERDADE!',
        bullets: ['Fontes Turbo USB-C', 'Cabos Reforçados', 'Carregador Veicular', 'Sem Danificar Bateria'],
        caption: [
          '🔌 Carregador ruim estraga a bateria e o conector do seu celular! Escolha fontes turbo e cabos de procedência na Cell City Informática.',
          '',
          '✅ Produtos testados e confiáveis no Setor Central',
          `💬 Peça pelo WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #CarregadorTurbo #AcessoriosGoiania #Goiania',
        ].join('\n'),
      },
      {
        headlineTop: 'PERIFÉRICOS PARA',
        headlineAccent: 'CELULAR E NOTEBOOK!',
        bullets: ['Mouses e Teclados', 'Fones Bluetooth', 'Fontes de Notebook', 'Cabos e Adaptadores'],
        caption: [
          '🎧 Precisa de fone, mouse, teclado, cabo ou fonte para notebook? Encontre tudo com atendimento especializado na Cell City Informática!',
          '',
          '✅ Variedade, procedência e orientação técnica na loja',
          `💬 Fale no WhatsApp: ${BRAND.whatsappLink}`,
          `📞 ${BRAND.whatsappDisplay}`,
          `📍 ${BRAND.address}`,
          '',
          '#CellCityInformatica #InformaticaGoiania #AcessoriosTech #SetorCentralGoiania',
        ].join('\n'),
      },
    ],
  },
};

/**
 * Seleciona o próximo tema e variação sem repetir o tema do dia anterior.
 */
export function selectNextPost(state = {}, forcedTheme = null) {
  let theme;
  if (forcedTheme) {
    if (!CATALOG[forcedTheme]) {
      throw new Error(`Tema inválido: "${forcedTheme}". Use: ${THEMES.join(', ')}`);
    }
    theme = forcedTheme;
  } else {
    const lastIndex = THEMES.indexOf(state.lastTheme);
    const nextIndex = lastIndex === -1 ? 0 : (lastIndex + 1) % THEMES.length;
    theme = THEMES[nextIndex];
  }

  const themeConfig = CATALOG[theme];
  const counts = state.variationCounts || {};
  const currentCount = Number.isInteger(counts[theme]) ? counts[theme] : 0;
  const variationIndex = currentCount % themeConfig.variations.length;
  const variation = themeConfig.variations[variationIndex];

  return {
    theme,
    variationIndex,
    label: themeConfig.label,
    accent: themeConfig.accent,
    accentSoft: themeConfig.accentSoft,
    photo: themeConfig.photo,
    seal: themeConfig.seal,
    ...variation,
  };
}

/**
 * Guardião de conteúdo: bloqueia publicação se violar regras obrigatórias da Cell City.
 */
export function validatePostContent(post) {
  const errors = [];
  const combinedText = [
    post.headlineTop,
    post.headlineAccent,
    ...(post.bullets || []),
    post.caption,
  ].join('\n');

  if (/loja\s*0?1/i.test(combinedText)) {
    errors.push('Conteúdo proibido detectado: "Loja 01" não deve aparecer.');
  }

  if (/s[áa]b(ado)?\b|08:?00\s*[-–aà]\s*13:?00/i.test(combinedText)) {
    errors.push('Conteúdo proibido detectado: horário de sábado não deve aparecer.');
  }

  if (!post.caption || !post.caption.includes(BRAND.whatsappLink)) {
    errors.push(`Legenda deve conter o link ${BRAND.whatsappLink}.`);
  }

  if (!post.caption || !post.caption.includes(BRAND.whatsappDisplay)) {
    errors.push(`Legenda deve conter o WhatsApp ${BRAND.whatsappDisplay}.`);
  }

  if (!post.caption || !post.caption.includes(BRAND.address)) {
    errors.push(`Legenda deve conter o endereço "${BRAND.address}".`);
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

function fileToDataUri(relativePath) {
  const fullPath = path.join(REPO_ROOT, relativePath);
  if (!fs.existsSync(fullPath)) return null;
  const ext = path.extname(fullPath).toLowerCase().replace('.', '');
  const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
  const base64 = fs.readFileSync(fullPath).toString('base64');
  return `data:${mime};base64,${base64}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Constrói o HTML autônomo (1080x1080) da arte comercial da Cell City.
 */
export function buildArtHtml(post) {
  const logoUri = fileToDataUri('imagens/logooficial.jpeg');
  const photoUri = fileToDataUri(post.photo);
  const bulletsHtml = post.bullets
    .map(
      (item) => `
      <div class="bullet">
        <span class="dot"></span>
        <span>${escapeHtml(item)}</span>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1080px;
    overflow: hidden;
    background: #0A0B0D;
    color: #F5F7FA;
    font-family: 'Inter', 'Ubuntu', 'DejaVu Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .canvas {
    position: relative;
    width: 1080px;
    height: 1080px;
    background:
      radial-gradient(circle at 82% 38%, ${post.accentSoft} 0%, rgba(10,11,13,0) 56%),
      radial-gradient(circle at 14% 78%, rgba(0,200,83,0.14) 0%, rgba(10,11,13,0) 48%),
      linear-gradient(145deg, #090B0E 0%, #0E1318 55%, #090B0E 100%);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 46px 52px 40px 52px;
  }
  .grid-overlay {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  .top-bar {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-lockup {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand-logo {
    width: 78px;
    height: 78px;
    border-radius: 18px;
    object-fit: cover;
    border: 2px solid rgba(0, 230, 118, 0.45);
    box-shadow: 0 0 24px rgba(0, 200, 83, 0.25);
  }
  .brand-text h1 {
    font-size: 28px;
    font-weight: 900;
    letter-spacing: -0.02em;
    color: #FFFFFF;
  }
  .brand-text span {
    display: block;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: #00E676;
    margin-top: 3px;
  }
  .city-badge {
    background: linear-gradient(90deg, #00B248, #00E676);
    color: #06140B;
    font-size: 18px;
    font-weight: 900;
    letter-spacing: 0.06em;
    padding: 12px 24px;
    border-radius: 999px;
    box-shadow: 0 6px 24px rgba(0, 200, 83, 0.35);
  }
  .main {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 34px;
    align-items: center;
    margin: 18px 0;
  }
  .theme-pill {
    display: inline-block;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.14);
    color: ${post.accent};
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.12em;
    padding: 8px 16px;
    border-radius: 10px;
    margin-bottom: 18px;
  }
  .headline {
    font-size: 56px;
    line-height: 1.04;
    font-weight: 900;
    letter-spacing: -0.03em;
    color: #FFFFFF;
    margin-bottom: 26px;
  }
  .headline .accent {
    display: block;
    color: ${post.accent};
    margin-top: 6px;
  }
  .bullets {
    display: grid;
    grid-template-columns: 1fr;
    gap: 13px;
    margin-bottom: 26px;
  }
  .bullet {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 24px;
    font-weight: 700;
    color: #EEF2F6;
  }
  .bullet .dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: ${post.accent};
    box-shadow: 0 0 12px ${post.accent};
    flex-shrink: 0;
  }
  .seal {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: linear-gradient(135deg, #FFCC00, #F59E0B);
    color: #1A1200;
    font-size: 18px;
    font-weight: 900;
    letter-spacing: 0.08em;
    padding: 12px 22px;
    border-radius: 14px;
    box-shadow: 0 8px 26px rgba(255, 204, 0, 0.28);
  }
  .visual-card {
    position: relative;
    height: 540px;
    border-radius: 28px;
    overflow: hidden;
    border: 2px solid rgba(255,255,255,0.12);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65), 0 0 40px ${post.accentSoft};
    background: #121418;
  }
  .visual-card img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .visual-card::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10,11,13,0.06) 45%, rgba(10,11,13,0.72) 100%);
  }
  .visual-tag {
    position: absolute;
    left: 22px;
    right: 22px;
    bottom: 22px;
    z-index: 3;
    background: rgba(10, 11, 13, 0.84);
    border: 1px solid rgba(255,255,255,0.16);
    border-radius: 16px;
    padding: 14px 18px;
    font-size: 18px;
    font-weight: 700;
    color: #F5F7FA;
    text-align: center;
  }
  .footer {
    position: relative;
    z-index: 2;
    background: #12161C;
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 24px;
    padding: 22px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .wa-pill {
    background: linear-gradient(90deg, #00C853, #00E676);
    color: #051A0C;
    font-size: 30px;
    font-weight: 900;
    letter-spacing: 0.01em;
    padding: 12px 34px;
    border-radius: 999px;
    box-shadow: 0 8px 26px rgba(0, 200, 83, 0.35);
  }
  .address {
    font-size: 22px;
    font-weight: 700;
    color: #DCE3EC;
    letter-spacing: 0.01em;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="grid-overlay"></div>

    <div class="top-bar">
      <div class="brand-lockup">
        ${logoUri ? `<img class="brand-logo" src="${logoUri}" alt="Cell City" />` : ''}
        <div class="brand-text">
          <h1>CELL CITY</h1>
          <span>INFORMÁTICA</span>
        </div>
      </div>
      <div class="city-badge">GOIÂNIA • SETOR CENTRAL</div>
    </div>

    <div class="main">
      <div>
        <div class="theme-pill">${escapeHtml(post.label)}</div>
        <div class="headline">
          ${escapeHtml(post.headlineTop)}
          <span class="accent">${escapeHtml(post.headlineAccent)}</span>
        </div>
        <div class="bullets">${bulletsHtml}</div>
        <div class="seal">★ ${escapeHtml(post.seal)}</div>
      </div>

      <div class="visual-card">
        ${photoUri ? `<img src="${photoUri}" alt="${escapeHtml(post.label)}" />` : ''}
        <div class="visual-tag">Atendimento Profissional • Goiânia/GO</div>
      </div>
    </div>

    <div class="footer">
      <div class="wa-pill">WHATSAPP: ${escapeHtml(BRAND.whatsappDisplay)}</div>
      <div class="address">${escapeHtml(BRAND.address)}</div>
    </div>
  </div>
</body>
</html>`;
}
