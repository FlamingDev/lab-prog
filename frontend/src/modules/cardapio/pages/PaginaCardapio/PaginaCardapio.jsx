import { useMemo, useState } from 'react';
import { BookOpen, Info, Pencil, Plus, Search } from 'lucide-react';
import { Button, Toast } from '@/components/ui';
import { CartaoCategoriaCardapio } from '@/modules/cardapio/components/CartaoCategoriaCardapio/CartaoCategoriaCardapio';
import { ModalCardapio } from '@/modules/cardapio/components/ModalCardapio/ModalCardapio';
import { ModalCategoria } from '@/modules/cardapio/components/ModalCategoria/ModalCategoria';
import { ModalItemCardapio } from '@/modules/cardapio/components/ModalItemCardapio/ModalItemCardapio';
import {
  CARDAPIOS_INICIAIS_MOCK,
  CATEGORIAS_RESTAURANTE_MOCK,
  PRODUTOS_ESTOQUE_MOCK,
  gerarIdLocal,
  recalcularPrioridades,
  reordenarComPrioridade,
} from '@/modules/cardapio/mocks/cardapioMock';
import './PaginaCardapio.css';

/**
 * Página de gerenciamento de Cardápios do restaurante.
 * Renderizada dentro de LayoutPainelRestaurante (sem recarregar restaurante ou recriar sidebar).
 */
export function PaginaCardapio() {
  const [termoBusca, setTermoBusca] = useState('');
  const [mensagemToast, setMensagemToast] = useState('');

  // TODO (Backend): Substituir os mocks abaixo por chamadas reais no useEffect
  // usando `const { restaurante } = usePainelRestaurante()`.
  const [produtosEstoque] = useState(PRODUTOS_ESTOQUE_MOCK);
  const [categoriasRestaurante, setCategoriasRestaurante] = useState(
    CATEGORIAS_RESTAURANTE_MOCK
  );
  const [cardapios, setCardapios] = useState(CARDAPIOS_INICIAIS_MOCK);
  const [cardapioSelecionadoId, setCardapioSelecionadoId] = useState(
    CARDAPIOS_INICIAIS_MOCK[0]?.id || null
  );

  const [idsExpandidos, setIdsExpandidos] = useState(() => ({
    [CARDAPIOS_INICIAIS_MOCK[0]?.categorias?.[0]?.id]: true,
  }));

  const [indiceArrastado, setIndiceArrastado] = useState(null);

  const [modalCardapioAberto, setModalCardapioAberto] = useState(false);
  const [cardapioEmEdicao, setCardapioEmEdicao] = useState(null);

  const [modalCategoriaAberto, setModalCategoriaAberto] = useState(false);
  const [categoriaEmEdicao, setCategoriaEmEdicao] = useState(null);

  const [modalItemAberto, setModalItemAberto] = useState(false);
  const [categoriaAlvoItem, setCategoriaAlvoItem] = useState(null);
  const [itemEmEdicao, setItemEmEdicao] = useState(null);

  const cardapioAtual = useMemo(
    () => cardapios.find((c) => c.id === cardapioSelecionadoId) || null,
    [cardapios, cardapioSelecionadoId]
  );

  const categoriasDoCardapio = cardapioAtual?.categorias || [];

  const categoriasReutilizaveis = useMemo(() => {
    const idsJaVinculados = new Set(
      categoriasDoCardapio.map((c) => c.categoriaId)
    );
    return categoriasRestaurante.filter((cat) => !idsJaVinculados.has(cat.id));
  }, [categoriasRestaurante, categoriasDoCardapio]);

  const categoriasFiltradas = useMemo(() => {
    const termo = termoBusca.trim().toLowerCase();
    if (!termo) return categoriasDoCardapio;
    return categoriasDoCardapio.filter((cat) =>
      cat.nome.toLowerCase().includes(termo)
    );
  }, [categoriasDoCardapio, termoBusca]);

  const buscaAtiva = termoBusca.trim().length > 0;

  function atualizarCategoriasDoCardapioAtual(transformador) {
    if (!cardapioAtual) return;
    setCardapios((lista) =>
      lista.map((card) =>
        card.id !== cardapioAtual.id
          ? card
          : { ...card, categorias: transformador(card.categorias || []) }
      )
    );
  }

  function alternarExpansaoCategoria(vinculoId) {
    setIdsExpandidos((atual) => ({ ...atual, [vinculoId]: !atual[vinculoId] }));
  }

  // ==================== AÇÕES DE CARDÁPIO ====================
  function abrirNovoCardapio() {
    setCardapioEmEdicao(null);
    setModalCardapioAberto(true);
  }

  function abrirEditarCardapio() {
    if (!cardapioAtual) return;
    setCardapioEmEdicao(cardapioAtual);
    setModalCardapioAberto(true);
  }

  function salvarCardapio(dadosCardapio) {
    if (cardapioEmEdicao) {
      setCardapios((lista) =>
        lista.map((c) =>
          c.id === cardapioEmEdicao.id ? { ...c, ...dadosCardapio } : c
        )
      );
      setMensagemToast('Cardápio atualizado');
    } else {
      const novoCardapio = {
        id: gerarIdLocal('card'),
        ...dadosCardapio,
        categorias: [],
      };
      setCardapios((lista) => [...lista, novoCardapio]);
      setCardapioSelecionadoId(novoCardapio.id);
      setTermoBusca('');
      setMensagemToast('Novo cardápio criado');
    }
  }

  // ==================== DRAG AND DROP ====================
  function aoSoltarCategoria(indiceDestino) {
    atualizarCategoriasDoCardapioAtual((lista) =>
      reordenarComPrioridade(lista, indiceArrastado, indiceDestino)
    );
    setIndiceArrastado(null);
  }

  // ==================== AÇÕES DE CATEGORIA ====================
  function salvarCategoria(dados) {
    if (categoriaEmEdicao) {
      setCategoriasRestaurante((lista) =>
        lista.map((cat) =>
          cat.id === categoriaEmEdicao.categoriaId
            ? { ...cat, nome: dados.nome, descricao: dados.descricao }
            : cat
        )
      );
      setCardapios((lista) =>
        lista.map((card) => ({
          ...card,
          categorias: card.categorias.map((c) =>
            c.categoriaId === categoriaEmEdicao.categoriaId
              ? { ...c, nome: dados.nome, descricao: dados.descricao }
              : c
          ),
        }))
      );
      setMensagemToast('Categoria atualizada');
      return;
    }

    let idCategoriaGlobal = dados.categoriaExistenteId;
    if (!idCategoriaGlobal) {
      idCategoriaGlobal = gerarIdLocal('cat-global');
      setCategoriasRestaurante((lista) => [
        ...lista,
        { id: idCategoriaGlobal, nome: dados.nome, descricao: dados.descricao },
      ]);
    }

    const novoVinculo = {
      id: gerarIdLocal('vinculo'),
      categoriaId: idCategoriaGlobal,
      nome: dados.nome,
      descricao: dados.descricao,
      prioridadeExibicao: 1,
      itens: [],
    };

    atualizarCategoriasDoCardapioAtual((lista) =>
      recalcularPrioridades([...lista, novoVinculo])
    );
    setIdsExpandidos((atual) => ({ ...atual, [novoVinculo.id]: true }));
    setMensagemToast('Categoria vinculada ao cardápio');
  }

  function removerCategoria(categoriaVinculada) {
    if (
      !window.confirm(
        `Remover a categoria "${categoriaVinculada.nome}" deste cardápio?`
      )
    ) {
      return;
    }

    atualizarCategoriasDoCardapioAtual((lista) =>
      recalcularPrioridades(
        lista.filter((cat) => cat.id !== categoriaVinculada.id)
      )
    );
  }

  // ==================== AÇÕES DE ITEM DO CARDÁPIO ====================
  function salvarItem(dadosItem) {
    if (!categoriaAlvoItem) return;

    if (itemEmEdicao) {
      atualizarCategoriasDoCardapioAtual((lista) =>
        lista.map((cat) =>
          cat.id !== categoriaAlvoItem.id
            ? cat
            : {
                ...cat,
                itens: cat.itens.map((item) =>
                  item.id === itemEmEdicao.id ? { ...item, ...dadosItem } : item
                ),
              }
        )
      );
      setMensagemToast('Item atualizado');
    } else {
      const novoItem = {
        id: gerarIdLocal('item'),
        disponivel: true,
        prioridadeExibicao: 1,
        ...dadosItem,
      };
      atualizarCategoriasDoCardapioAtual((lista) =>
        lista.map((cat) =>
          cat.id !== categoriaAlvoItem.id
            ? cat
            : {
                ...cat,
                itens: recalcularPrioridades([...cat.itens, novoItem]),
              }
        )
      );
      setIdsExpandidos((atual) => ({ ...atual, [categoriaAlvoItem.id]: true }));
      setMensagemToast('Item adicionado à categoria');
    }
  }

  function reordenarItensDaCategoria(vinculoId, origem, destino) {
    atualizarCategoriasDoCardapioAtual((lista) =>
      lista.map((cat) =>
        cat.id === vinculoId
          ? { ...cat, itens: reordenarComPrioridade(cat.itens, origem, destino) }
          : cat
      )
    );
  }

  function alternarDisponibilidadeItem(vinculoCategoriaId, itemId) {
    atualizarCategoriasDoCardapioAtual((lista) =>
      lista.map((cat) =>
        cat.id !== vinculoCategoriaId
          ? cat
          : {
              ...cat,
              itens: cat.itens.map((item) =>
                item.id === itemId
                  ? { ...item, disponivel: !item.disponivel }
                  : item
              ),
            }
      )
    );
  }

  function removerItem(vinculoCategoriaId, item) {
    if (
      !window.confirm(`Remover o item "${item.nomeComercial}" da categoria?`)
    ) {
      return;
    }

    atualizarCategoriasDoCardapioAtual((lista) =>
      lista.map((cat) =>
        cat.id !== vinculoCategoriaId
          ? cat
          : {
              ...cat,
              itens: recalcularPrioridades(
                cat.itens.filter((i) => i.id !== item.id)
              ),
            }
      )
    );
  }

  return (
    <>
      <div className="pagina-estoque__cabecalho">
        <div>
          <h1 className="pagina-estoque__titulo">Cardápios</h1>
          <p className="pagina-estoque__subtitulo">
            Selecione um cardápio registrado para gerenciar suas categorias e
            itens ou cadastre um novo cardápio
          </p>
        </div>

        <Button type="button" variant="primario" onClick={abrirNovoCardapio}>
          <Plus size={16} />
          <span>Novo cardápio</span>
        </Button>
      </div>

      {/* Seletor dos Cardápios Registrados */}
      <section
        className="cardapios-seletor"
        aria-label="Cardápios registrados"
      >
        {cardapios.map((card) => {
          const selecionado = card.id === cardapioAtual?.id;
          const qtdCategorias = card.categorias?.length || 0;

          return (
            <button
              key={card.id}
              type="button"
              className={`cardapios-seletor__item ${
                selecionado ? 'cardapios-seletor__item--ativo' : ''
              }`.trim()}
              onClick={() => {
                setCardapioSelecionadoId(card.id);
                setTermoBusca('');
              }}
            >
              <div className="cardapios-seletor__topo">
                <BookOpen size={16} />
                <span
                  className={`cardapio-status-badge ${
                    card.ativo
                      ? 'cardapio-status-badge--ativo'
                      : 'cardapio-status-badge--inativo'
                  }`}
                >
                  {!card.ativo
                    ? 'Pausado'
                    : card.horariosFuncionamento?.length > 0
                    ? 'Horário específico'
                    : 'Sempre disponível'}
                </span>
              </div>
              <strong className="cardapios-seletor__nome">{card.nome}</strong>
              <span className="cardapios-seletor__meta">
                {qtdCategorias}{' '}
                {qtdCategorias === 1 ? 'categoria' : 'categorias'}
              </span>
            </button>
          );
        })}
      </section>

      {/* Visualização do Cardápio Selecionado: Banner + Categorias + Itens */}
      {cardapioAtual && (
        <>
          <section className="cardapio-banner">
            {cardapioAtual.bannerPreview ? (
              <img
                src={cardapioAtual.bannerPreview}
                alt={`Banner de ${cardapioAtual.nome}`}
                className="cardapio-banner__img"
              />
            ) : (
              <div className="cardapio-banner__placeholder" />
            )}

            <div className="cardapio-banner__overlay">
              <div className="cardapio-banner__textos">
                <span
                  className={`cardapio-status-badge ${
                    cardapioAtual.ativo
                      ? 'cardapio-status-badge--ativo'
                      : 'cardapio-status-badge--inativo'
                  }`}
                >
                  {!cardapioAtual.ativo
                    ? 'Cardápio Pausado'
                    : cardapioAtual.horariosFuncionamento?.length > 0
                    ? 'Disponível em horários específicos'
                    : 'Sempre disponível'}
                </span>
                <h2 className="cardapio-banner__titulo">
                  {cardapioAtual.nome}
                </h2>
                {cardapioAtual.descricao && (
                  <p className="cardapio-banner__descricao">
                    {cardapioAtual.descricao}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="cardapio-banner__btn-editar"
                onClick={abrirEditarCardapio}
              >
                <Pencil size={14} />
                <span>Editar cardápio</span>
              </button>
            </div>
          </section>

          <div className="cardapio-toolbar">
            <div className="cardapio-toolbar__busca">
              <Search size={16} className="cardapio-toolbar__busca-icone" />
              <input
                type="text"
                className="cardapio-toolbar__busca-input"
                placeholder="Pesquisar categorias neste cardápio..."
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
              />
            </div>

            <Button
              type="button"
              variant="primario"
              onClick={() => {
                setCategoriaEmEdicao(null);
                setModalCategoriaAberto(true);
              }}
            >
              <Plus size={16} />
              <span>Nova categoria</span>
            </Button>
          </div>

          <div className="cardapio-aviso-ordem" role="note">
            <Info size={17} className="cardapio-aviso-ordem__icone" />
            <p>
              <strong>Ordem no cardápio:</strong> arraste e solte tanto as
              categorias quanto os itens pelo ícone <strong>⋮⋮</strong> com o
              mouse para definir a ordem em que aparecerão para os clientes.
            </p>
          </div>

          {categoriasFiltradas.length === 0 ? (
            <div className="cardapio-vazio">
              {buscaAtiva
                ? `Nenhuma categoria encontrada para "${termoBusca}".`
                : 'Nenhuma categoria vinculada a este cardápio. Clique em "+ Nova categoria" para começar.'}
            </div>
          ) : (
            <div className="cardapio-lista-categorias">
              {categoriasFiltradas.map((categoria, indice) => (
                <CartaoCategoriaCardapio
                  key={categoria.id}
                  categoria={categoria}
                  expandida={Boolean(idsExpandidos[categoria.id])}
                  estaArrastando={indiceArrastado === indice}
                  arrasteDesabilitado={buscaAtiva}
                  aoAlternarExpansao={alternarExpansaoCategoria}
                  aoIniciarArraste={() => setIndiceArrastado(indice)}
                  aoPassarPorCima={(e) => e.preventDefault()}
                  aoSoltar={() => aoSoltarCategoria(indice)}
                  aoFinalizarArraste={() => setIndiceArrastado(null)}
                  aoAdicionarItem={(cat) => {
                    setCategoriaAlvoItem(cat);
                    setItemEmEdicao(null);
                    setModalItemAberto(true);
                  }}
                  aoEditarCategoria={(cat) => {
                    setCategoriaEmEdicao(cat);
                    setModalCategoriaAberto(true);
                  }}
                  aoRemoverCategoria={removerCategoria}
                  aoEditarItem={(cat, item) => {
                    setCategoriaAlvoItem(cat);
                    setItemEmEdicao(item);
                    setModalItemAberto(true);
                  }}
                  aoRemoverItem={removerItem}
                  aoAlternarDisponibilidadeItem={alternarDisponibilidadeItem}
                  aoReordenarItens={reordenarItensDaCategoria}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ModalCardapio
        aberto={modalCardapioAberto}
        cardapioEmEdicao={cardapioEmEdicao}
        aoFechar={() => setModalCardapioAberto(false)}
        aoSalvar={salvarCardapio}
      />

      <ModalCategoria
        aberto={modalCategoriaAberto}
        categoriaEmEdicao={categoriaEmEdicao}
        categoriasReutilizaveis={categoriasReutilizaveis}
        aoFechar={() => setModalCategoriaAberto(false)}
        aoSalvar={salvarCategoria}
      />

      <ModalItemCardapio
        aberto={modalItemAberto}
        nomeCategoria={categoriaAlvoItem?.nome}
        produtosDisponiveis={produtosEstoque}
        itemEmEdicao={itemEmEdicao}
        aoFechar={() => setModalItemAberto(false)}
        aoSalvar={salvarItem}
      />

      <Toast
        visivel={Boolean(mensagemToast)}
        mensagem={mensagemToast}
        posicao="topo-centro"
        duracaoMs={1500}
        aoFechar={() => setMensagemToast('')}
      />
    </>
  );
}
