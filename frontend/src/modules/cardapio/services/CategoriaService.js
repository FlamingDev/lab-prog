import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

export async function criarCategoria(restauranteId, cardapioId, dados, token) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.criar(restauranteId, cardapioId),
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nome: dados.nome,
        descricao: dados.descricao || null,
      }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao cadastrar categoria.')
    );
  }

  return resposta.json();
}

export async function atualizarCategoria(
  restauranteId,
  categoriaCardapioId,
  dados,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.atualizar(restauranteId, categoriaCardapioId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nome: dados.nome,
        descricao: dados.descricao || null,
      }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao atualizar categoria.')
    );
  }

  return resposta.json();
}

export async function atualizarExibicaoCategorias(
  restauranteId,
  dados,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.exibicao(restauranteId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        categorias: dados.categorias
      }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao atualizar exibicao.')
    );
  }
}

export async function excluirCategoria(restauranteId, categoriaCardapioId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.remover(restauranteId, categoriaCardapioId),
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Não foi possível excluir a categoria.'
      )
    );
  }
}

export async function ativarCategoriaCardapio(
  restauranteId,
  categoriaCardapioId,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.ativar(restauranteId, categoriaCardapioId),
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
        'Não foi possível ativar a categoria.'
      )
    );
  }

  return resposta.json();
}

export async function desativarCategoriaCardapio(
  restauranteId,
  categoriaCardapioId,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.categorias.desativar(restauranteId, categoriaCardapioId),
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
        'Não foi possível desativar a categoria.'
      )
    );
  }

  return resposta.json();
}
