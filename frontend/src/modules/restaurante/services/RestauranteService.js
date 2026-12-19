import { API_URLS } from '@/config/apiUrls';
import { extrairMensagemErro, requisicaoHttp } from '@/utils/httpClient';

/**
 * Consulta GET /api/restaurantes/meus e retorna todos os restaurantes do usuário logado.
 */
export async function listarMeusRestaurantes(token) {
  const resposta = await requisicaoHttp(API_URLS.restaurantes.meus, {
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
        'Não foi possível consultar os restaurantes do usuário.'
      )
    );
  }

  const restaurantes = await resposta.json();
  return Array.isArray(restaurantes) ? restaurantes : [];
}

/**
 * Consulta GET /api/restaurantes/{restauranteId} e retorna os detalhes do restaurante.
 */
export async function buscarRestaurantePorId(restauranteId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.restaurantes.porId(restauranteId),
    {
      method: 'GET',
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
        'Não foi possível carregar os dados do restaurante selecionado.'
      )
    );
  }

  return resposta.json();
}

function getFormData(logo, banner, dadosRestaurante) {
  const formData = new FormData();

  formData.append(
    'dados',
    new Blob([JSON.stringify(dadosRestaurante)], { type: 'application/json' })
  );

  if (logo) formData.append('logoArquivo', logo);
  if (banner) formData.append('bannerArquivo', banner);

  return formData;
}

/**
 * Envia POST /api/restaurantes para cadastrar um novo restaurante para o usuário logado.
 */
export async function criarRestaurante(dados, token) {
  const { logoArquivo, bannerArquivo, ...dadosRestaurante } = dados;

  const formData = getFormData(logoArquivo, bannerArquivo, dadosRestaurante);

  const resposta = await requisicaoHttp(API_URLS.restaurantes.base, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(resposta, 'Erro ao cadastrar restaurante.')
    );
  }

  return resposta.json();
}

/**
 * Envia PUT /api/restaurantes/{restauranteId} para atualizar os dados do restaurante.
 */
export async function atualizarRestaurante(restauranteId, dados, token) {
  const { logoArquivo, bannerArquivo, ...dadosRestaurante } = dados;

  const formData = getFormData(logoArquivo, bannerArquivo, dadosRestaurante);

  const resposta = await requisicaoHttp(
    API_URLS.restaurantes.porId(restauranteId),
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
      await extrairMensagemErro(resposta, 'Erro ao atualizar restaurante.')
    );
  }

  if (resposta.status === 204) {
    return null;
  }

  return resposta.json();
}

/**
 * Envia PUT /api/restaurantes/{restauranteId}/horarios para salvar os horários de funcionamento.
 */
export async function atualizarHorariosFuncionamento(
  restauranteId,
  horarios,
  token
) {
  const resposta = await requisicaoHttp(
    API_URLS.restaurantes.horarios(restauranteId),
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ horarios }),
    }
  );

  if (!resposta.ok) {
    throw new Error(
      await extrairMensagemErro(
        resposta,
        'Erro ao salvar os horários de funcionamento.'
      )
    );
  }
}

/**
 * Envia PATCH /api/restaurantes/{restauranteId}/ativar para colocar o restaurante em operação na plataforma.
 */
export async function ativarRestaurante(restauranteId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.restaurantes.ativar(restauranteId),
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
        'Não foi possível ativar o restaurante na plataforma.'
      )
    );
  }

  return resposta.json();
}

/**
 * Envia PATCH /api/restaurantes/{restauranteId}/desativar para retirar o restaurante de operação na plataforma.
 */
export async function desativarRestaurante(restauranteId, token) {
  const resposta = await requisicaoHttp(
    API_URLS.restaurantes.desativar(restauranteId),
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
        'Não foi possível desativar o restaurante na plataforma.'
      )
    );
  }

  return resposta.json();
}

/**
 * Consulta GET /api/restaurantes/meus e retorna o primeiro restaurante encontrado do usuário logado.
 */
export async function buscarPrimeiroRestauranteDoUsuario(token) {
  const restaurantes = await listarMeusRestaurantes(token);
  if (restaurantes.length === 0) {
    return null;
  }

  return restaurantes[0];
}
