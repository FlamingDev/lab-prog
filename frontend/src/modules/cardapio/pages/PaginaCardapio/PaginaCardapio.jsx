import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Info, Pencil, Plus, Search } from 'lucide-react';
import { Button, Toast } from '@/components/ui';
import { CartaoCategoriaCardapio } from '@/modules/cardapio/components/CartaoCategoriaCardapio/CartaoCategoriaCardapio';
import { ModalCardapio } from '@/modules/cardapio/components/ModalCardapio/ModalCardapio';
import { ModalCategoria } from '@/modules/cardapio/components/ModalCategoria/ModalCategoria';
import { ModalItemCardapio } from '@/modules/cardapio/components/ModalItemCardapio/ModalItemCardapio';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { usePainelRestaurante } from '@/modules/restaurante/components/LayoutPainelRestaurante/LayoutPainelRestaurante';
import {
  gerarIdLocal,
  recalcularPrioridades,
  reordenarComPrioridade,
} from '@/modules/cardapio/mocks/cardapioMock';
import {
  atualizarCardapio,
  criarCardapio,
  obterTodosCardapios,
} from '@/modules/cardapio/services/CardapioService';
import {
  atualizarCategoria,
  criarCategoria,
  atualizarExibicaoCategorias,
  excluirCategoria
} from '@/modules/cardapio/services/CategoriaService';
import {
  listarProdutos
} from '@/modules/estoque/services/ProdutoService'
import { resolverUrlRecurso } from '@/utils/urlUtils';
import './PaginaCardapio.css';

import {
  criarItemCardapio,
} from '@/modules/cardapio/services/ItemCardapioService';

function obterStatusCardapio(card, completo = false) {
  if (!card.ativo) {
    return {
      classe: 'cardapio-status-badge--inativo',
      texto: completo ? 'Cardápio Pausado' : 'Pausado',
    };
  }
  const porHorario = card.horariosFuncionamento?.length > 0;
  return {
    classe: 'cardapio-status-badge--ativo',
    texto: porHorario
      ? completo
        ? 'Disponível em horários específicos'
        : 'Horário específico'
      : 'Sempre disponível',
  };
}

export function PaginaCardapio() {
  const { token } = useAuth();
  const { restaurante } = usePainelRestaurante();

  const [termoBusca, setTermoBusca] = useState('');
  const [toast, setToast] = useState('');
  const [produtosEstoque, setProdutosEstoque] = useState([]);
  const [categoriasRestaurante, setCategoriasRestaurante] = useState([]);
  const [cardapios, setCardapios] = useState([]);
  const [cardapioSelecionadoId, setCardapioSelecionadoId] = useState(null);
  const [idsExpandidos, setIdsExpandidos] = useState({});
  const [indiceArrastado, setIndiceArrastado] = useState(null);
  const [carregandoDados, setCarregandoDados] = useState(true);

  // null = modal fechado | objeto = modal aberto
  const [modalCardapio, setModalCardapio] = useState(null);
  const [modalCategoria, setModalCategoria] = useState(null);
  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    if (!restaurante?.id || !token) return;
    let ativo = true;

    setCarregandoDados(true);

    Promise.all([
      obterTodosCardapios(restaurante.id, token),
      listarProdutos(restaurante.id, token), 
    ])
      .then(([listaCardapios, listaProdutos]) => {
        if (!ativo) return;

        const dadosCardapios = Array.isArray(listaCardapios) ? listaCardapios : [];
        const dadosProdutos = Array.isArray(listaProdutos) ? listaProdutos : [];

        setCardapios(dadosCardapios);
        setProdutosEstoque(dadosProdutos);

        if (dadosCardapios.length > 0) {
          setCardapioSelecionadoId((atual) => atual ?? dadosCardapios[0].id);
        }
      })
      .catch((erro) => {
        if (!ativo) return;
        console.error('Erro ao carregar dados do cardápio:', erro);
        setToast(erro?.message || 'Erro ao carregar dados do cardápio');
      })
      .finally(() => {
        if (ativo) setCarregandoDados(false);
      });

    return () => {
      ativo = false;
    };
  }, [restaurante?.id, token]);

  const cardapioAtual = useMemo(
    () => cardapios.find((c) => c.id === cardapioSelecionadoId) || null,
    [cardapios, cardapioSelecionadoId]
  );

  const categoriasDoCardapio = cardapioAtual?.categorias || [];
  const buscaAtiva = termoBusca.trim().length > 0;

  const categoriasReutilizaveis = useMemo(() => {
    const idsVinculados = new Set(categoriasDoCardapio.map((c) => c.categoriaId));
    return categoriasRestaurante.filter((cat) => !idsVinculados.has(cat.id));
  }, [categoriasRestaurante, categoriasDoCardapio]);

  const categoriasFiltradas = useMemo(() => {
    const termo = termoBusca.trim().toLowerCase();
    return termo
      ? categoriasDoCardapio.filter((c) => c.nome.toLowerCase().includes(termo))
      : categoriasDoCardapio;
  }, [categoriasDoCardapio, termoBusca]);

  // ==================== HELPERS DE ESTADO ====================
  function atualizarCategorias(transformador) {
    if (!cardapioAtual) return;
    setCardapios((lista) =>
      lista.map((card) =>
        card.id === cardapioAtual.id
          ? { ...card, categorias: transformador(card.categorias || []) }
          : card
      )
    );
  }

  function atualizarItens(vinculoId, transformador) {
    atualizarCategorias((lista) =>
      lista.map((cat) =>
        cat.id === vinculoId ? { ...cat, itens: transformador(cat.itens) } : cat
      )
    );
  }

  function alternarExpansao(vinculoId) {
    setIdsExpandidos((atual) => ({ ...atual, [vinculoId]: !atual[vinculoId] }));
  }

  // ==================== CARDÁPIOS ====================
  async function salvarCardapio(dados) {
    if (!restaurante?.id) return;
    const emEdicao = modalCardapio?.emEdicao;

    try {
      if (emEdicao) {
        const atualizado = await atualizarCardapio(
          restaurante.id,
          emEdicao.id,
          dados,
          token
        );
        setCardapios((lista) =>
          lista.map((c) => (c.id === emEdicao.id ? { ...c, ...atualizado } : c))
        );
        setToast('Cardápio atualizado');
      } else {
        const novo = await criarCardapio(restaurante.id, dados, token);
        setCardapios((lista) => [...lista, novo]);
        setCardapioSelecionadoId(novo.id);
        setTermoBusca('');
        setToast('Novo cardápio criado');
      }
    } catch (erro) {
      console.error('Erro ao salvar cardápio:', erro);
      setToast(erro?.message || 'Erro ao salvar cardápio');
    }
  }

  // ==================== CATEGORIAS ====================
  async function aoSoltarCategoria(indiceDestino) {
    if (!cardapioAtual || indiceArrastado === null || indiceArrastado === indiceDestino) {
      setIndiceArrastado(null);
      return;
    }

    const listaAnterior = cardapioAtual.categorias || []
    const novaLista = reordenarComPrioridade(
      listaAnterior,
      indiceArrastado,
      indiceDestino
    );

    // Atualiza a lista na tela
    atualizarCategorias(() => novaLista);
      setIndiceArrastado(null);

    let prioridadesAnteriores = {}
    let cont = 0
    for (const cat of listaAnterior) {
      prioridadesAnteriores[cont++] = cat
    }

    let objetosTrocados = []
    for (let i = 0; i < novaLista.length; i++) {
      // elementos trocados
      if (prioridadesAnteriores[i].id !== novaLista[i].id) {
        objetosTrocados.push({
          "categoriaCardapioId" : novaLista[i].id,
          "prioridadeExibicao" : i
        })
      }
    }
    console.log('Alteradas:', objetosTrocados);

    try {
      await atualizarExibicaoCategorias(
        restaurante.id,
        { categorias : objetosTrocados },
        token
      )
    }
    catch (erro) {
      atualizarCategorias(() => listaAnterior);
      console.error('Erro ao atualizar ordem das categorias:', erro);
    }
  }

  async function salvarCategoria(dados) {
    if (!restaurante?.id || !cardapioAtual?.id) return;
    const emEdicao = modalCategoria?.emEdicao;

    try {
      if (emEdicao) {
        const res = await atualizarCategoria(
          restaurante.id,
          emEdicao.id,
          dados,
          token
        );
        const novoNome = res?.nome ?? dados.nome;
        const novaDescricao = res?.descricao ?? dados.descricao;
        const idCat = emEdicao.categoriaId;

        const atualizarObj = (c) => ({ ...c, nome: novoNome, descricao: novaDescricao });

        setCategoriasRestaurante((lista) =>
          lista.map((cat) => (cat.id === idCat ? atualizarObj(cat) : cat))
        );
        setCardapios((lista) =>
          lista.map((card) => ({
            ...card,
            categorias: card.categorias.map((c) =>
              c.categoriaId === idCat ? atualizarObj(c) : c
            ),
          }))
        );
        setToast('Categoria atualizada');
      } else {
        const nova = await criarCategoria(
          restaurante.id,
          cardapioAtual.id,
          dados,
          token
        );
        const vinculo = { ...nova, itens: nova.itens || [] };

        if (!dados.categoriaExistenteId && vinculo.categoriaId) {
          setCategoriasRestaurante((lista) => [
            ...lista,
            { id: vinculo.categoriaId, nome: vinculo.nome, descricao: vinculo.descricao },
          ]);
        }

        atualizarCategorias((lista) => recalcularPrioridades([...lista, vinculo]));
        setIdsExpandidos((atual) => ({ ...atual, [vinculo.id]: true }));
        setToast('Categoria vinculada ao cardápio');
      }
    } catch (erro) {
      console.error('Erro ao salvar categoria:', erro);
      setToast(erro?.message || 'Erro ao salvar categoria');
    }
  }

  async function removerCategoria(cat) {
  if (!restaurante?.id) return;

  if (!window.confirm(`Remover a categoria "${cat.nome}" deste cardápio?`)) return;

  const listaAnterior = cardapioAtual?.categorias || [];

  atualizarCategorias((lista) =>
    recalcularPrioridades(lista.filter((c) => c.id !== cat.id))
  );

  try {
    await excluirCategoria(restaurante.id, cat.id, token);
    setToast('Categoria removida do cardápio');
  } catch (error) {
    console.error(error);
    atualizarCategorias(() => listaAnterior);
  }
}

  // ==================== ITENS ====================
// ==================== ITENS ====================
  async function salvarItem(dadosItem) {
    if (!restaurante?.id) return;
    const categoria = modalItem?.categoria;
    const emEdicao = modalItem?.emEdicao;
    if (!categoria) return;

    try {
      if (emEdicao) {
        atualizarItens(categoria.id, (itens) =>
          itens.map((i) => (i.id === emEdicao.id ? { ...i, ...dadosItem } : i))
        );
        setToast('Item atualizado');
      } else {
        const novoItem = await criarItemCardapio(
          restaurante.id,
          categoria.id,
          dadosItem,
          token
        );

        atualizarItens(categoria.id, (itens) =>
          recalcularPrioridades([...(itens || []), novoItem])
        );
        setIdsExpandidos((atual) => ({ ...atual, [categoria.id]: true }));
        setToast('Item adicionado à categoria');
      }
    } catch (erro) {
      console.error('Erro ao salvar item:', erro);
      setToast(erro?.message || 'Erro ao adicionar item à categoria');
    }
  }

  function reordenarItens(vinculoId, origem, destino) {
    atualizarItens(vinculoId, (itens) =>
      reordenarComPrioridade(itens, origem, destino)
    );
  }

  function alternarDisponibilidadeItem(vinculoId, itemId) {
    atualizarItens(vinculoId, (itens) =>
      itens.map((i) => (i.id === itemId ? { ...i, disponivel: !i.disponivel } : i))
    );
  }

  function removerItem(vinculoId, item) {
    if (!window.confirm(`Remover o item "${item.nomeComercial}" da categoria?`)) return;
    atualizarItens(vinculoId, (itens) =>
      recalcularPrioridades(itens.filter((i) => i.id !== item.id))
    );
  }

  const statusAtual = cardapioAtual ? obterStatusCardapio(cardapioAtual, true) : null;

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

        <Button
          type="button"
          variant="primario"
          onClick={() => setModalCardapio({ emEdicao: null })}
        >
          <Plus size={16} />
          <span>Novo cardápio</span>
        </Button>
      </div>

      {!carregandoDados && produtosEstoque.length === 0 && (
            <div className="pagina-restaurantes__alerta-erro" role="alert">
              <p>
                <strong>Nenhum produto disponível:</strong> você precisará criar
                produtos e suas fichas técnicas na aba de Estoque antes de associá-los aos itens
                do cardápio.
              </p>
            </div>
            )
          }

      <section className="cardapios-seletor" aria-label="Cardápios registrados">
        {cardapios.map((card) => {
          const selecionado = card.id === cardapioAtual?.id;
          const qtd = card.categorias?.length || 0;
          const status = obterStatusCardapio(card);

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
                <span className={`cardapio-status-badge ${status.classe}`}>
                  {status.texto}
                </span>
              </div>
              <strong className="cardapios-seletor__nome">{card.nome}</strong>
              <span className="cardapios-seletor__meta">
                {qtd} {qtd === 1 ? 'categoria' : 'categorias'}
              </span>
            </button>
          );
        })}
      </section>

      {cardapioAtual && (
        <>
          <section className="cardapio-banner">
            {cardapioAtual.bannerUri ? (
              <img
                src={resolverUrlRecurso(cardapioAtual.bannerUri)}
                alt={`Banner de ${cardapioAtual.nome}`}
                className="cardapio-banner__img"
              />
            ) : (
              <div className="cardapio-banner__placeholder" />
            )}

            <div className="cardapio-banner__overlay">
              <div className="cardapio-banner__textos">
                <span className={`cardapio-status-badge ${statusAtual.classe}`}>
                  {statusAtual.texto}
                </span>
                <h2 className="cardapio-banner__titulo">{cardapioAtual.nome}</h2>
                {cardapioAtual.descricao && (
                  <p className="cardapio-banner__descricao">
                    {cardapioAtual.descricao}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="cardapio-banner__btn-editar"
                onClick={() => setModalCardapio({ emEdicao: cardapioAtual })}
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
              onClick={() => setModalCategoria({ emEdicao: null })}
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
                  aoAlternarExpansao={alternarExpansao}
                  aoIniciarArraste={() => setIndiceArrastado(indice)}
                  aoPassarPorCima={(e) => e.preventDefault()}
                  aoSoltar={() => aoSoltarCategoria(indice)}
                  aoFinalizarArraste={() => setIndiceArrastado(null)}
                  aoAdicionarItem={(cat) =>
                    setModalItem({ categoria: cat, emEdicao: null })
                  }
                  aoEditarCategoria={(cat) =>
                    setModalCategoria({ emEdicao: cat })
                  }
                  aoRemoverCategoria={removerCategoria}
                  aoEditarItem={(cat, item) =>
                    setModalItem({ categoria: cat, emEdicao: item })
                  }
                  aoRemoverItem={removerItem}
                  aoAlternarDisponibilidadeItem={alternarDisponibilidadeItem}
                  aoReordenarItens={reordenarItens}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ModalCardapio
        aberto={Boolean(modalCardapio)}
        cardapioEmEdicao={modalCardapio?.emEdicao || null}
        bannerUrl={resolverUrlRecurso(modalCardapio?.emEdicao?.bannerUri)}
        aoFechar={() => setModalCardapio(null)}
        aoSalvar={salvarCardapio}
      />

      <ModalCategoria
        aberto={Boolean(modalCategoria)}
        categoriaEmEdicao={modalCategoria?.emEdicao || null}
        categoriasReutilizaveis={categoriasReutilizaveis}
        aoFechar={() => setModalCategoria(null)}
        aoSalvar={salvarCategoria}
      />

      <ModalItemCardapio
        aberto={Boolean(modalItem)}
        nomeCategoria={modalItem?.categoria?.nome}
        produtosDisponiveis={produtosEstoque}
        itemEmEdicao={modalItem?.emEdicao || null}
        imagemUrl={resolverUrlRecurso(modalItem?.emEdicao?.imagemUri)}
        aoFechar={() => setModalItem(null)}
        aoSalvar={salvarItem}
      />

      <Toast
        visivel={Boolean(toast)}
        mensagem={toast}
        posicao="topo-centro"
        duracaoMs={1500}
        aoFechar={() => setToast('')}
      />
    </>
  );
}