import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_GRAPH_VERSION = 'v21.0';

/**
 * Publica foto + legenda na Página do Facebook via Meta Graph API oficial.
 * Nunca imprime nem registra tokens em log.
 */
export async function publishPhotoToFacebookPage({
  pageId,
  pageAccessToken,
  imagePath,
  caption,
  graphVersion = DEFAULT_GRAPH_VERSION,
  fetchImpl = fetch,
}) {
  if (!pageId) throw new Error('FB_PAGE_ID não configurado no .env.');
  if (!pageAccessToken) throw new Error('FB_PAGE_ACCESS_TOKEN não configurado no .env.');
  if (!fs.existsSync(imagePath)) throw new Error(`Imagem não encontrada: ${imagePath}`);

  const endpoint = `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(pageId)}/photos`;
  const fileBuffer = fs.readFileSync(imagePath);
  const blob = new Blob([fileBuffer], { type: 'image/png' });

  const formData = new FormData();
  formData.append('source', blob, path.basename(imagePath));
  formData.append('caption', caption);
  formData.append('published', 'true');
  formData.append('access_token', pageAccessToken);

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) {
    const msg = payload?.error?.message || `HTTP ${response.status}`;
    const code = payload?.error?.code ? ` (código ${payload.error.code})` : '';
    throw new Error(`Falha ao publicar na Meta Graph API: ${msg}${code}`);
  }

  const postId = payload.post_id || payload.id;
  let postUrl = postId ? `https://www.facebook.com/${postId}` : `https://www.facebook.com/${pageId}`;

  // Tenta buscar o permalink exato do post publicado
  if (postId) {
    try {
      const permalinkEndpoint = `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(
        postId
      )}?fields=permalink_url&access_token=${encodeURIComponent(pageAccessToken)}`;
      const metaResp = await fetchImpl(permalinkEndpoint);
      const metaJson = await metaResp.json().catch(() => ({}));
      if (metaResp.ok && metaJson?.permalink_url) {
        postUrl = metaJson.permalink_url;
      }
    } catch {
      // Fallback seguro já está preenchido em postUrl
    }
  }

  return {
    photoId: payload.id || null,
    postId: postId || null,
    postUrl,
  };
}
