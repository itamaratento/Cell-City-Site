# Cell City — Automação Diária de Posts no Facebook (09:00)

Automação oficial e segura para publicar diariamente às **09:00** na Página da **Cell City Informática** no Facebook usando a **Meta Graph API** (risco zero de bloqueio), rodando no seu Ubuntu a **custo R\$ 0/mês**.

## O que ela faz todo dia às 09:00
1. Escolhe automaticamente o próximo tema sem repetir dias seguidos (**Celular → Notebook → Impressora → Acessórios**), rotacionando entre **16 variações** de artes e legendas.
2. Gera uma arte comercial `1080x1080` PNG com a identidade visual da Cell City (`Rua 6, 455 – Setor Central – Goiânia` e `WhatsApp (62) 98160-5863`, sem `"Loja 01"` e sem horário de sábado).
3. Valida automaticamente o conteúdo (bloqueia qualquer post fora das regras).
4. Publica na Página do Facebook via **Meta Graph API oficial**.
5. Envia aviso no **Telegram** com o link direto do post publicado.

---

## Configuração única no seu Ubuntu (~10 minutos)

### 1. Gerar o Token da Página (Meta for Developers)
1. Acesse [developers.facebook.com](https://developers.facebook.com/) → **Meus Apps** → **Criar App** (tipo *Empresa / Outros*).
2. No **Graph API Explorer**, selecione seu App, marque as permissões:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
3. Clique em **Gerar Token de Acesso**, selecione a página **Cell City Informática** e troque pelo **Token de Página de longa duração** (no depurador de tokens: *Estender token de acesso*).
4. Anote o `FB_PAGE_ID` (ID numérico da Página) e o `FB_PAGE_ACCESS_TOKEN`.

### 2. Configurar aviso no Telegram (opcional, recomendado)
1. Fale com `@BotFather` no Telegram → `/newbot` → copie o `TELEGRAM_BOT_TOKEN`.
2. Mande um "oi" para o seu bot e descubra seu `TELEGRAM_CHAT_ID` (via `@userinfobot` ou `getUpdates`).

### 3. Criar o `.env` local (nunca vai para o Git)
```bash
cp scripts/facebook-autopost/.env.example scripts/facebook-autopost/.env
nano scripts/facebook-autopost/.env
```

### 4. Testar sem publicar (`--dry-run`)
```bash
node scripts/facebook-autopost/index.mjs --dry-run
```
Isso gera a arte em `scripts/facebook-autopost/output/` para você conferir antes de publicar.

### 5. Fazer o primeiro post real de teste
```bash
node scripts/facebook-autopost/index.mjs --theme=celular
```

### 6. Ativar agendamento diário às 09:00 no Ubuntu
```bash
chmod +x scripts/facebook-autopost/install-cron.sh
./scripts/facebook-autopost/install-cron.sh
```
Comandos úteis:
- Ver status: `./scripts/facebook-autopost/install-cron.sh --status`
- Desativar: `./scripts/facebook-autopost/install-cron.sh --remove`
- Ver logs: `tail -n 50 scripts/facebook-autopost/state/cron.log`
