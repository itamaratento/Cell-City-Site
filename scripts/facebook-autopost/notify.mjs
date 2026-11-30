/**
 * Envia notificação com o link do post publicado via Telegram Bot API.
 * Nunca imprime tokens em log.
 */
export async function sendTelegramNotification({
  botToken,
  chatId,
  theme,
  postUrl,
  dryRun = false,
  fetchImpl = fetch,
}) {
  if (!botToken || !chatId) {
    return { sent: false, reason: 'TELEGRAM_BOT_TOKEN ou TELEGRAM_CHAT_ID não configurados.' };
  }

  const modeLabel = dryRun ? '🧪 [TESTE DRY-RUN]' : '✅ [PUBLICADO]';
  const text = [
    `${modeLabel} Cell City — Post diário no Facebook`,
    `Tema: ${theme}`,
    `Link: ${postUrl}`,
  ].join('\n');

  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const resp = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: false,
    }),
  });

  const payload = await resp.json().catch(() => ({}));
  if (!resp.ok || payload.ok === false) {
    const desc = payload?.description || `HTTP ${resp.status}`;
    throw new Error(`Falha ao enviar aviso no Telegram: ${desc}`);
  }

  return { sent: true, messageId: payload?.result?.message_id || null };
}
