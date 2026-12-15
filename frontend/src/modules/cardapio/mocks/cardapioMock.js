import cardapiosIniciaisJson from './cardapiosMock.json';
import categoriasRestauranteJson from './categoriasMock.json';
import produtosEstoqueJson from './produtosMock.json';

/**
 * Carrega os JSONs mockados de cardápios, categorias globais do restaurante e
 * produtos do estoque para visualização antes da integração com o backend.
 */
export const RESTAURANTE_MOCK = {
  id: 'rest-mock',
  nome: 'Meu Restaurante',
  logoUrl: '',
};

export const PRODUTOS_ESTOQUE_MOCK = produtosEstoqueJson;
export const CATEGORIAS_RESTAURANTE_MOCK = categoriasRestauranteJson;
export const CARDAPIOS_INICIAIS_MOCK = cardapiosIniciaisJson;

export function gerarIdLocal(prefixo = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefixo}-${crypto.randomUUID()}`;
  }
  return `${prefixo}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Recalcula internamente o campo `prioridadeExibicao` de qualquer lista ordenada
 * (categorias ou itens), atribuindo maior valor ao topo (N) até 1 na base.
 */
export function recalcularPrioridades(lista) {
  const total = lista.length;
  return lista.map((elemento, indice) => ({
    ...elemento,
    prioridadeExibicao: total - indice,
  }));
}

export function reordenarComPrioridade(lista = [], origem, destino) {
  if (origem === null || origem === destino) return lista;
  const copia = [...lista];
  const [movido] = copia.splice(origem, 1);
  copia.splice(destino, 0, movido);
  return recalcularPrioridades(copia);
}
