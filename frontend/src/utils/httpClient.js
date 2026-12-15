const CHAVE_TOKEN_STORAGE = 'token';

let manipuladorAcessoNegado = null;

/**
 * Registra o callback do AuthContext para encerrar a sessão no estado do React
 * (fazendo o RotaPrivada redirecionar imediatamente para /login via SPA).
 */
export function registrarManipuladorAcessoNegado(callback) {
  manipuladorAcessoNegado = callback;
}

/**
 * Extrai a mensagem de erro padronizada devolvida pela API Spring Boot.
 */
export async function extrairMensagemErro(resposta, mensagemPadrao) {
  try {
    const corpo = await resposta.json();
    if (corpo?.validacoes?.length > 0) {
      return corpo.validacoes.map((v) => `${v.campo}: ${v.mensagem}`).join('\n');
    }
    if (corpo?.mensagem) {
      return corpo.mensagem;
    }
    if (corpo?.message) {
      return corpo.message;
    }
  } catch {
    // Resposta sem corpo JSON
  }
  return mensagemPadrao;
}

/**
 * Invólucro central para chamadas HTTP dos services.
 * Observa respostas 403 (Forbidden): encerra a sessão e redireciona imediatamente para /login.
 */
export async function requisicaoHttp(url, opcoes = {}) {
  const { ignorarForbidden = false, ...fetchOpcoes } = opcoes;

  const resposta = await fetch(url, fetchOpcoes);

  if (!ignorarForbidden && resposta.status === 403) {
    localStorage.removeItem(CHAVE_TOKEN_STORAGE);

    if (manipuladorAcessoNegado) {
      manipuladorAcessoNegado();
    } else if (window.location.pathname !== '/login') {
      window.location.replace('/login');
    }

    throw new Error('Sessão expirada ou acesso negado. Faça login novamente.');
  }

  return resposta;
}
