import { API_BASE_URL } from '@/config/apiUrls';

/**
 * Une a API_BASE_URL a uma URI relativa retornada pelo backend (ex.: logo, banner ou foto de item).
 *
 * - Se a URI estiver vazia/nula, retorna ''.
 * - Se já for uma URL absoluta (http://, https://, blob: ou data:), retorna como está.
 * - Normaliza as barras para evitar "//" ou ausência de "/".
 *
 * @param {string | null | undefined} uri
 * @returns {string}
 */
export function resolverUrlRecurso(uri) {
  if (!uri || typeof uri !== 'string') {
    return '';
  }

  const uriLimpa = uri.trim();
  if (!uriLimpa) {
    return '';
  }

  if (/^(https?:\/\/|blob:|data:)/i.test(uriLimpa)) {
    return uriLimpa;
  }

  const baseSemBarraFinal = API_BASE_URL.replace(/\/+$/, '');
  const caminhoSemBarraInicial = uriLimpa.replace(/^\/+/, '');

  return `${baseSemBarraFinal}/${caminhoSemBarraInicial}`;
}
