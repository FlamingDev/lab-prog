import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

export async function criarItemCardapio(
  restauranteId,
  cardapioCategoriaId,
  dados,
  token
) {
  const {
    imagemArquivo,
    imagemPreview,
    nomeProdutoEstoque,
    custoProducao,
    removerImagem,
    ...dadosItem
  } = dados;

  const formData = getFormData(imagemArquivo, dadosItem);

  const resposta = await requisicaoHttp(
    API_URLS.itensCardapio.base(restauranteId, cardapioCategoriaId),
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: formData,
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao cadastrar item do cardápio.')
    );
  }

  return resposta.json();
}

export async function atualizarItemCardapio(
  restauranteId,
  cardapioCategoriaId,
  itemId,
  dados,
  token
) {
  const {
    imagemArquivo,
    imagemPreview,
    nomeProdutoEstoque,
    custoProducao,
    ...dadosItem
  } = dados;

  const formData = getFormData(imagemArquivo, dadosItem);

  const resposta = await requisicaoHttp(
    API_URLS.itensCardapio.porId(restauranteId, cardapioCategoriaId, itemId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: formData,
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao atualizar item do cardápio.')
    );
  }

  return resposta.json();
}

export async function alterarDisponibilidadeItemCardapio(
  restauranteId,
  cardapioCategoriaId,
  itemId,
  disponivel,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.itensCardapio.disponibilidade(
      restauranteId,
      cardapioCategoriaId,
      itemId
    ),
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ disponivel }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Erro ao alterar disponibilidade do item.'
      )
    );
  }

  return resposta.json();
}

export async function deletarItemCardapio(
  restauranteId,
  cardapioCategoriaId,
  itemId,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.itensCardapio.porId(restauranteId, cardapioCategoriaId, itemId),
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
        'Não foi possível excluir o item do cardápio.'
      )
    );
  }
}

function getFormData(imagem, dados) {
  const formData = new FormData();

  formData.append(
    'dados',
    new Blob([JSON.stringify(dados)], { type: 'application/json' })
  );

  if (imagem) formData.append('imagem', imagem);

  return formData;
}