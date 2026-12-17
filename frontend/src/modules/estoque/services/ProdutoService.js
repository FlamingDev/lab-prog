import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

export async function listarProdutos(restauranteId, token) {
  const resposta = await requisicaoHttp(API_URLS.produtos.base(restauranteId), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Erro ao listar produtos e fichas técnicas.'
      )
    );
  }

  return resposta.json();
}

export async function criarProduto(restauranteId, dados, token) {
  const resposta = await requisicaoHttp(API_URLS.produtos.base(restauranteId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      nome: dados.nome,
      ingredientesExistentes: (dados.ingredientesExistentes || []).map(
        (item) => ({
          ingredienteId: item.ingredienteId,
          quantidade: Number(item.quantidade),
        })
      ),
      novosIngredientes: (dados.novosIngredientes || []).map((novo) => ({
        dadosIngrediente: {
          nome: novo.dadosIngrediente.nome,
          unidade: novo.dadosIngrediente.unidade,
          custoUnidade: Number(novo.dadosIngrediente.custoUnidade),
          quantidadeInicial: Number(
            novo.dadosIngrediente.quantidadeInicial ?? 0
          ),
        },
        quantidadeFicha: Number(novo.quantidadeFicha),
      })),
    }),
  });

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Erro ao cadastrar produto e ficha técnica.'
      )
    );
  }

  return resposta.json();
}



export async function atualizarNomeProduto(
  restauranteId,
  produtoId,
  nome,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.produtos.porId(restauranteId, produtoId),
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nome }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao atualizar nome do produto.')
    );
  }

  return resposta.json();
}

export async function removerProduto(restauranteId, produtoId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.produtos.porId(restauranteId, produtoId),
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao deletar produto.')
    );
  }
}


export async function atualizarFichaTecnicaProduto(
  restauranteId,
  produtoId,
  ingredientes,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.produtos.ingredientesDoProduto(restauranteId, produtoId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ingredientes: ingredientes.map((item) => ({
          ingredienteId: item.ingredienteId,
          quantidade: Number(item.quantidade),
        })),
      }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Erro ao atualizar ficha técnica do produto.'
      )
    );
  }

  return resposta.json();
}
