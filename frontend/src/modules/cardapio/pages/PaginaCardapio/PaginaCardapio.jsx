import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Info, Pencil, Plus, Power, PowerOff, Search } from 'lucide-react';
import { Button, ModalConfirmacao, Toast } from '@/components/ui';
import { CartaoCategoriaCardapio } from '@/modules/cardapio/components/CartaoCategoriaCardapio/CartaoCategoriaCardapio';
import { ModalCardapio } from '@/modules/cardapio/components/ModalCardapio/ModalCardapio';
import { ModalCategoria } from '@/modules/cardapio/components/ModalCategoria/ModalCategoria';
import { ModalItemCardapio } from '@/modules/cardapio/components/ModalItemCardapio/ModalItemCardapio';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { usePainelRestaurante } from '@/modules/restaurante/components/LayoutPainelRestaurante/LayoutPainelRestaurante';
import {
  recalcularPrioridades,
  reordenarComPrioridade,
} from '@/modules/cardapio/mocks/cardapioMock';
import {
  ativarCardapio,
  atualizarCardapio,
  criarCardapio,
  desativarCardapio,
  obterTodosCardapios,
} from '@/modules/cardapio/services/CardapioService';
import {
  ativarCategoriaCardapio,
  atualizarCategoria,
  atualizarExibicaoCategorias,
  criarCategoria,
  desativarCategoriaCardapio,
  excluirCategoria,
} from '@/modules/cardapio/services/CategoriaService';
import {
  alterarDisponibilidadeItemCardapio,
  atualizarItemCardapio,
  criarItemCardapio,
  deletarItemCardapio,
} from '@/modules/cardapio/services/ItemCardapioService';
import { listarProdutos } from '@/modules/estoque/services/ProdutoService';
import { resolverUrlRecurso } from '@/utils/urlUtils';
import './PaginaCardapio.css';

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
  const [erroOperacao, setErroOperacao] = useState('');
  const [produtosEstoque, setProdutosEstoque] = useState([]);
  const [categoriasRestaurante, setCategoriasRestaurante] = useState([]);
  const [cardapios, setCardapios] = useState([]);
  const [cardapioSelecionadoId, setCardapioSelecionadoId] = useState(null);
  const [idsExpandidos, setIdsExpandidos] = useState({});
  const [indiceArrastado, setIndiceArrastado] = useState(null);
  const [carregandoDados, setCarregandoDados] = useState(true);

  const [categoriasProcessando, setCategoriasProcessando] = useState({});
  const [itensProcessando, setItensProcessando] = useState({});

  const [modalCardapio, setModalCardapio] = useState(null);
  const [modalCategoria, setModalCategoria] = useState(null);
  const [modalItem, setModalItem] = useState(null);

  const [confirmacao, setConfirmacao] = useState(null);
  const [processandoConfirmacao, setProcessandoConfirmacao] = useState(false);
  const [erroConfirmacao, setErroConfirmacao] = useState('');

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
        setCardapios(dadosCardapios);
        setProdutosEstoque(Array.isArray(listaProdutos) ? listaProdutos : []);
        if (dadosCardapios.length > 0) {
          setCardapioSelecionadoId((atual) => atual ?? dadosCardapios[0].id);
        }
      })
      .catch((erro) => {
        if (ativo) setErroOperacao(erro?.message || 'Erro ao carregar cardápios.');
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

  function atualizarCategorias(transformador, idAlvo = cardapioAtual?.id) {
    if (!idAlvo) return;
    setCardapios((lista) =>
      lista.map((card) =>
        card.id === idAlvo
          ? { ...card, categorias: transformador(card.categorias || []) }
          : card
      )
    );
  }

  function atualizarItens(vinculoId, transformador) {
    atualizarCategorias((lista) =>
      lista.map((cat) =>
        cat.id === vinculoId ? { ...cat, itens: transformador(cat.itens || []) } : cat
      )
    );
  }

  function abrirConfirmacao(config) {
    setErroConfirmacao('');
    setConfirmacao(config);
  }

  async function executarConfirmacao() {
    if (!confirmacao) return;
    try {
      setProcessandoConfirmacao(true);
      setErroConfirmacao('');
      await confirmacao.acao();
      setConfirmacao(null);
    } catch (erro) {
      setErroConfirmacao(erro?.message || 'Não foi possível concluir a operação.');
    } finally {
      setProcessandoConfirmacao(false);
    }
  }

  // ==================== CARDÁPIOS ====================
  async function salvarCardapio(dados) {
    if (!restaurante?.id) return;
    const emEdicao = modalCardapio?.emEdicao;
    try {
      setErroOperacao('');
      if (emEdicao) {
        const atualizado = await atualizarCardapio(restaurante.id, emEdicao.id, dados, token);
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
      setErroOperacao(erro?.message || 'Erro ao salvar cardápio.');
    }
  }

  function solicitarStatusCardapio(cardapio) {
    const ativar = !cardapio.ativo;
    abrirConfirmacao({
      titulo: ativar ? 'Ativar cardápio' : 'Desativar cardápio',
      mensagem: ativar
        ? `Deseja ativar o cardápio "${cardapio.nome}"? Ele ficará disponível para os clientes.`
        : `Deseja pausar o cardápio "${cardapio.nome}"? Ele deixará de aparecer para os clientes.`,
      textoConfirmar: ativar ? 'Ativar cardápio' : 'Desativar cardápio',
      varianteConfirmar: ativar ? 'sucesso' : 'perigo',
      acao: async () => {
        const atualizado = ativar
          ? await ativarCardapio(restaurante.id, cardapio.id, token)
          : await desativarCardapio(restaurante.id, cardapio.id, token);
        setCardapios((lista) =>
          lista.map((c) => (c.id === cardapio.id ? { ...c, ...atualizado } : c))
        );
        setToast(ativar ? 'Cardápio ativado' : 'Cardápio desativado');
      },
    });
  }

  // ==================== CATEGORIAS ====================
  async function aoSoltarCategoria(indiceDestino) {
    if (!cardapioAtual || indiceArrastado === null || indiceArrastado === indiceDestino) {
      setIndiceArrastado(null);
      return;
    }
    const listaAnterior = cardapioAtual.categorias || [];
    const novaLista = reordenarComPrioridade(listaAnterior, indiceArrastado, indiceDestino);
    atualizarCategorias(() => novaLista);
    setIndiceArrastado(null);

    const trocados = novaLista
      .map((cat, i) =>
        listaAnterior[i]?.id !== cat.id
          ? { categoriaCardapioId: cat.id, prioridadeExibicao: i }
          : null
      )
      .filter(Boolean);

    try {
      await atualizarExibicaoCategorias(restaurante.id, { categorias: trocados }, token);
    } catch {
      atualizarCategorias(() => listaAnterior);
    }
  }

  async function salvarCategoria(dados) {
    if (!restaurante?.id || !cardapioAtual?.id) return;
    const emEdicao = modalCategoria?.emEdicao;
    try {
      setErroOperacao('');
      if (emEdicao) {
        const res = await atualizarCategoria(restaurante.id, emEdicao.id, dados, token);
        const atualizarObj = (c) => ({
          ...c,
          nome: res?.nome ?? dados.nome,
          descricao: res?.descricao ?? dados.descricao,
        });
        setCategoriasRestaurante((l) =>
          l.map((cat) => (cat.id === emEdicao.categoriaId ? atualizarObj(cat) : cat))
        );
        setCardapios((l) =>
          l.map((card) => ({
            ...card,
            categorias: (card.categorias || []).map((c) =>
              c.categoriaId === emEdicao.categoriaId ? atualizarObj(c) : c
            ),
          }))
        );
        setToast('Categoria atualizada');
      } else {
        const nova = await criarCategoria(restaurante.id, cardapioAtual.id, dados, token);
        const vinculo = { ...nova, itens: nova.itens || [] };
        if (!dados.categoriaExistenteId && vinculo.categoriaId) {
          setCategoriasRestaurante((l) => [
            ...l,
            { id: vinculo.categoriaId, nome: vinculo.nome, descricao: vinculo.descricao },
          ]);
        }
        atualizarCategorias((l) => recalcularPrioridades([...l, vinculo]));
        setIdsExpandidos((a) => ({ ...a, [vinculo.id]: true }));
        setToast('Categoria adicionada');
      }
    } catch (erro) {
      setErroOperacao(erro?.message || 'Erro ao salvar categoria.');
    }
  }

  async function alternarAtivoCategoria(categoria) {
    if (!restaurante?.id || !cardapioAtual?.id || categoriasProcessando[categoria.id]) return;
    const ativar = categoria.ativo === false;
    const cardapioIdAlvo = cardapioAtual.id;

    try {
      setErroOperacao('');
      setCategoriasProcessando((a) => ({ ...a, [categoria.id]: true }));
      const atualizada = ativar
        ? await ativarCategoriaCardapio(restaurante.id, categoria.id, token)
        : await desativarCategoriaCardapio(restaurante.id, categoria.id, token);

      atualizarCategorias(
        (lista) =>
          lista.map((c) =>
            c.id === categoria.id ? { ...c, ...atualizada, itens: atualizada.itens || [] } : c
          ),
        cardapioIdAlvo
      );
      setToast(ativar ? 'Categoria e itens ativados' : 'Categoria e itens desativados');
    } catch (erro) {
      setErroOperacao(erro?.message || 'Erro ao alterar categoria.');
    } finally {
      setCategoriasProcessando((a) => ({ ...a, [categoria.id]: false }));
    }
  }

  function solicitarRemocaoCategoria(cat) {
    abrirConfirmacao({
      titulo: 'Remover categoria',
      mensagem: `Deseja remover a categoria "${cat.nome}" deste cardápio?`,
      textoConfirmar: 'Remover',
      varianteConfirmar: 'perigo',
      acao: async () => {
        await excluirCategoria(restaurante.id, cat.id, token);
        atualizarCategorias((l) => recalcularPrioridades(l.filter((c) => c.id !== cat.id)));
        setToast('Categoria removida');
      },
    });
  }

  // ==================== ITENS ====================
  async function salvarItem(dadosItem) {
    if (!restaurante?.id || !modalItem?.categoria) return;
    const { categoria, emEdicao } = modalItem;
    setErroOperacao('');

    if (emEdicao) {
      const atualizado = await atualizarItemCardapio(
        restaurante.id,
        categoria.id,
        emEdicao.id,
        dadosItem,
        token
      );
      atualizarItens(categoria.id, (itens) =>
        itens.map((i) => (i.id === emEdicao.id ? atualizado : i))
      );
      setToast('Item atualizado');
    } else {
      const novo = await criarItemCardapio(restaurante.id, categoria.id, dadosItem, token);
      atualizarItens(categoria.id, (itens) => recalcularPrioridades([...itens, novo]));
      setIdsExpandidos((a) => ({ ...a, [categoria.id]: true }));
      setToast('Item adicionado');
    }
  }

  async function alternarDisponibilidadeItem(vinculoId, item) {
    if (!restaurante?.id || itensProcessando[item.id]) return;
    const novoStatus = !item.disponivel;

    try {
      setErroOperacao('');
      setItensProcessando((a) => ({ ...a, [item.id]: true }));
      const atualizado = await alterarDisponibilidadeItemCardapio(
        restaurante.id,
        vinculoId,
        item.id,
        novoStatus,
        token
      );
      atualizarItens(vinculoId, (itens) =>
        itens.map((i) => (i.id === item.id ? atualizado : i))
      );
      setToast(novoStatus ? 'Item ativado' : 'Item desativado');
    } catch (erro) {
      setErroOperacao(erro?.message || 'Erro ao alterar disponibilidade do item.');
    } finally {
      setItensProcessando((a) => ({ ...a, [item.id]: false }));
    }
  }

  function solicitarRemocaoItem(vinculoId, item) {
    abrirConfirmacao({
      titulo: 'Excluir item',
      mensagem: `Deseja remover "${item.nomeComercial}" do cardápio?`,
      textoConfirmar: 'Excluir',
      varianteConfirmar: 'perigo',
      acao: async () => {
        await deletarItemCardapio(restaurante.id, vinculoId, item.id, token);
        atualizarItens(vinculoId, (itens) =>
          recalcularPrioridades(itens.filter((i) => i.id !== item.id))
        );
        setToast('Item removido');
      },
    });
  }

  const statusAtual = cardapioAtual ? obterStatusCardapio(cardapioAtual, true) : null;

  return (
    <>
      <div className="pagina-estoque__cabecalho">
        <div>
          <h1 className="pagina-estoque__titulo">Cardápios</h1>
          <p className="pagina-estoque__subtitulo">
            Selecione um cardápio para gerenciar suas categorias e itens ou crie um novo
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

      {erroOperacao && (
        <div className="pagina-restaurantes__alerta-erro" role="alert">
          {erroOperacao}
        </div>
      )}

      {!carregandoDados && produtosEstoque.length === 0 && (
        <div className="pagina-restaurantes__alerta-erro" role="alert">
          Cadastre produtos na aba de Estoque antes de adicionar itens ao cardápio.
        </div>
      )}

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
                  <p className="cardapio-banner__descricao">{cardapioAtual.descricao}</p>
                )}
              </div>

              <div className="cardapio-banner__acoes">
                <button
                  type="button"
                  className={`cardapio-banner__btn-acao ${
                    cardapioAtual.ativo
                      ? 'cardapio-banner__btn-acao--desativar'
                      : 'cardapio-banner__btn-acao--ativar'
                  }`}
                  onClick={() => solicitarStatusCardapio(cardapioAtual)}
                >
                  {cardapioAtual.ativo ? <PowerOff size={14} /> : <Power size={14} />}
                  <span>{cardapioAtual.ativo ? 'Desativar cardápio' : 'Ativar cardápio'}</span>
                </button>

                <button
                  type="button"
                  className="cardapio-banner__btn-editar"
                  onClick={() => setModalCardapio({ emEdicao: cardapioAtual })}
                >
                  <Pencil size={14} />
                  <span>Editar cardápio</span>
                </button>
              </div>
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
              Arraste categorias e itens pelo ícone <strong>⋮⋮</strong> para definir a
              ordem de exibição.
            </p>
          </div>

          {categoriasFiltradas.length === 0 ? (
            <div className="cardapio-vazio">
              {buscaAtiva
                ? `Nenhuma categoria encontrada para "${termoBusca}".`
                : 'Nenhuma categoria neste cardápio. Clique em "+ Nova categoria" para começar.'}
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
                  processandoCategoria={Boolean(categoriasProcessando[categoria.id])}
                  itensProcessando={itensProcessando}
                  aoAlternarExpansao={(id) =>
                    setIdsExpandidos((a) => ({ ...a, [id]: !a[id] }))
                  }
                  aoIniciarArraste={() => setIndiceArrastado(indice)}
                  aoPassarPorCima={(e) => e.preventDefault()}
                  aoSoltar={() => aoSoltarCategoria(indice)}
                  aoFinalizarArraste={() => setIndiceArrastado(null)}
                  aoAdicionarItem={(cat) => setModalItem({ categoria: cat, emEdicao: null })}
                  aoAlternarAtivoCategoria={alternarAtivoCategoria}
                  aoEditarCategoria={(cat) => setModalCategoria({ emEdicao: cat })}
                  aoRemoverCategoria={solicitarRemocaoCategoria}
                  aoEditarItem={(cat, item) => setModalItem({ categoria: cat, emEdicao: item })}
                  aoRemoverItem={solicitarRemocaoItem}
                  aoAlternarDisponibilidadeItem={alternarDisponibilidadeItem}
                  aoReordenarItens={(id, orig, dest) =>
                    atualizarItens(id, (itens) => reordenarComPrioridade(itens, orig, dest))
                  }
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

      <ModalConfirmacao
        aberto={Boolean(confirmacao)}
        titulo={confirmacao?.titulo}
        mensagem={confirmacao?.mensagem}
        erro={erroConfirmacao}
        textoConfirmar={confirmacao?.textoConfirmar}
        varianteConfirmar={confirmacao?.varianteConfirmar}
        processando={processandoConfirmacao}
        aoConfirmar={executarConfirmacao}
        aoFechar={() => setConfirmacao(null)}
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
