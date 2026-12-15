import { API_URLS } from '@/config/apiUrls';
import { requisicaoHttp } from '@/utils/httpClient';

export async function realizarLogin(emailOuCpf, senha) {
  const resposta = await requisicaoHttp(API_URLS.autenticacao.login, {
    method: 'POST',
    ignorarForbidden: true,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      emailOuCpf,
      senha,
    }),
  });

  if (!resposta.ok) {
    throw new Error('E-mail ou senha inválidos.');
  }

  const dados = await resposta.json();

  return dados.token;
}
