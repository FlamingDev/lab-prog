import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

export async function criarItemCardapio(
  restauranteId,
  cardapioCategoriaId,
  dados,
  token
) {
  const { imagemArquivo, imagemPreview, ...dadosItem } = dados;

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

function getFormData(imagem, dados) {
  const formData = new FormData();

  formData.append(
    'dados',
    new Blob([JSON.stringify(dados)], { type: 'application/json' })
  );

  if (imagem) formData.append('imagem', imagem);

  return formData;
}