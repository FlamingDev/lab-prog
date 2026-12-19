import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

export async function criarCardapio(
    restauranteId, dados, token
){
    const { bannerArquivo, ...dadosCardapio } = dados;

    const formData = getFormData(bannerArquivo, dadosCardapio);

    const resposta = await requisicaoHttp(
        API_URLS.cardapios.base(restauranteId),
        {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
        },
        body: formData
        }
    );

    if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao cadastrar cardapio.')
    );
  }

  return resposta.json();
}

export async function atualizarCardapio(
    restauranteId, cardapioId, dados, token
){
    const { bannerArquivo, ...dadosCardapio } = dados;

    const formData = getFormData(bannerArquivo, dadosCardapio);

    const resposta = await requisicaoHttp(
    API_URLS.cardapios.atualizar(restauranteId, cardapioId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: formData
    }
  );

    if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao atualizar cardapio.')
    );
  }

  return resposta.json();
}

export async function obterTodosCardapios(
    restauranteId, token
){
    const resposta = await requisicaoHttp(
    API_URLS.cardapios.obterTodos(restauranteId),
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      }
    }
  );

    if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao obter todos cardapios.')
    );
  }

  return resposta.json();
}

export async function ativarCardapio(restauranteId, cardapioId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.cardapios.ativar(restauranteId, cardapioId),
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Não foi possível ativar o cardápio.')
    );
  }

  return resposta.json();
}

export async function desativarCardapio(restauranteId, cardapioId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.cardapios.desativar(restauranteId, cardapioId),
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Não foi possível desativar o cardápio.'
      )
    );
  }

  return resposta.json();
}

function getFormData(banner, dados) {
  const formData = new FormData();

  formData.append(
    'dados',
    new Blob([JSON.stringify(dados)], { type: 'application/json' })
  );

  if (banner) formData.append('bannerArquivo', banner);

  return formData;
}