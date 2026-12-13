import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Pencil, Plus, Search } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import '../ModalEstoque.css';

const UNIDADES_DISPONIVEIS = [
  { valor: 'UN', rotulo: 'UN' },
  { valor: 'KG', rotulo: 'KG' },
  { valor: 'G', rotulo: 'G' },
  { valor: 'L', rotulo: 'L' },
  { valor: 'ML', rotulo: 'ML' },
];

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function gerarIdLocal() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function criarRascunhoNovoInsumo(nomeInicial = '') {
  return {
    idEdicao: null,
    nome: nomeInicial,
    unidade: 'UN',
    custoUnidade: '',
    quantidadeInicial: '',
  };
}

function clicouEmBarraDeRolagem(evento) {
  const alvo = evento.target;
  if (!(alvo instanceof HTMLElement)) return false;

  const rect = alvo.getBoundingClientRect();
  const temConteudoRolavelVertical = alvo.scrollHeight > alvo.clientHeight;
  const temConteudoRolavelHorizontal = alvo.scrollWidth > alvo.clientWidth;

  if (temConteudoRolavelVertical) {
    const limiteConteudoDireita =
      alvo.offsetWidth > alvo.clientWidth
        ? rect.left + alvo.clientLeft + alvo.clientWidth - 2
        : rect.right - 18;

    if (
      evento.clientX >= limiteConteudoDireita &&
      evento.clientX <= rect.right + 2
    ) {
      return true;
    }
  }

  if (temConteudoRolavelHorizontal) {
    const limiteConteudoBase =
      alvo.offsetHeight > alvo.clientHeight
        ? rect.top + alvo.clientTop + alvo.clientHeight - 2
        : rect.bottom - 18;

    if (
      evento.clientY >= limiteConteudoBase &&
      evento.clientY <= rect.bottom + 2
    ) {
      return true;
    }
  }

  return false;
}

function SeletorInsumo({
  catalogoInsumos,
  valorSelecionado,
  aoSelecionar,
  aoSolicitarNovoInsumo,
  aoEditarInsumoNovo,
}) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const containerRef = useRef(null);
  const inputBuscaRef = useRef(null);

  const insumoAtual = useMemo(
    () => catalogoInsumos.find((item) => item.id === valorSelecionado) || null,
    [catalogoInsumos, valorSelecionado]
  );

  const opcoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return catalogoInsumos;
    return catalogoInsumos.filter((item) =>
      item.nome.toLowerCase().includes(termo)
    );
  }, [catalogoInsumos, busca]);

  const existeMatchExato = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return false;
    return catalogoInsumos.some((item) => item.nome.toLowerCase() === termo);
  }, [catalogoInsumos, busca]);

  useEffect(() => {
    if (!aberto) return undefined;

    function aoClicarFora(evento) {
      if (clicouEmBarraDeRolagem(evento)) {
        return;
      }

      if (
        containerRef.current &&
        !containerRef.current.contains(evento.target)
      ) {
        setAberto(false);
      }
    }

    document.addEventListener('mousedown', aoClicarFora);
    return () => document.removeEventListener('mousedown', aoClicarFora);
  }, [aberto]);

  useEffect(() => {
    if (aberto) {
      setBusca('');
      setTimeout(() => inputBuscaRef.current?.focus({ preventScroll: true }), 0);
    }
  }, [aberto]);

  function selecionarOpcao(id) {
    aoSelecionar(id);
    setAberto(false);
  }

  function acionarCriacao() {
    const sugestaoNome = busca.trim();
    setAberto(false);
    aoSolicitarNovoInsumo(sugestaoNome);
  }

  return (
    <div className="seletor-insumo" ref={containerRef}>
      <button
        type="button"
        className={`seletor-insumo__gatilho ${
          aberto ? 'seletor-insumo__gatilho--aberto' : ''
        }`.trim()}
        onClick={() => setAberto((v) => !v)}
      >
        <span className="seletor-insumo__gatilho-conteudo">
          {insumoAtual ? (
            <>
              <span className="seletor-insumo__gatilho-texto">
                {insumoAtual.nome} ({insumoAtual.unidade}) —{' '}
                {formatarMoeda(insumoAtual.custoUnidade)}/{insumoAtual.unidade}
              </span>
              {insumoAtual.ehNovo && (
                <span className="seletor-insumo__badge-novo">Novo</span>
              )}
            </>
          ) : (
            <span className="seletor-insumo__placeholder">
              Selecione ou busque um insumo...
            </span>
          )}
        </span>

        <span className="seletor-insumo__acoes-direita">
          {insumoAtual?.ehNovo && (
            <span
              role="button"
              tabIndex={0}
              className="seletor-insumo__btn-editar-novo"
              title="Editar dados deste novo insumo"
              onClick={(e) => {
                e.stopPropagation();
                setAberto(false);
                aoEditarInsumoNovo(insumoAtual);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setAberto(false);
                  aoEditarInsumoNovo(insumoAtual);
                }
              }}
            >
              <Pencil size={13} />
            </span>
          )}
          <ChevronDown size={15} />
        </span>
      </button>

      {aberto && (
        <div className="seletor-insumo__menu">
          <div className="seletor-insumo__busca-box">
            <Search size={14} />
            <input
              ref={inputBuscaRef}
              type="text"
              className="seletor-insumo__busca-input"
              placeholder="Buscar insumo..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setAberto(false);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  if (opcoesFiltradas.length === 1) {
                    selecionarOpcao(opcoesFiltradas[0].id);
                  } else if (opcoesFiltradas.length === 0 && busca.trim()) {
                    acionarCriacao();
                  }
                }
              }}
            />
          </div>

          <ul className="seletor-insumo__lista">
            {opcoesFiltradas.length === 0 ? (
              <li className="seletor-insumo__vazio">
                Nenhum insumo encontrado para &quot;{busca.trim()}&quot;.
              </li>
            ) : (
              opcoesFiltradas.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`seletor-insumo__opcao ${
                      item.id === valorSelecionado
                        ? 'seletor-insumo__opcao--selecionada'
                        : ''
                    }`.trim()}
                    onClick={() => selecionarOpcao(item.id)}
                  >
                    <span className="seletor-insumo__gatilho-conteudo">
                      <span className="seletor-insumo__gatilho-texto">
                        {item.nome}
                      </span>
                      {item.ehNovo && (
                        <span className="seletor-insumo__badge-novo">Novo</span>
                      )}
                    </span>
                    <span className="seletor-insumo__opcao-meta">
                      {formatarMoeda(item.custoUnidade)}/{item.unidade}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>

          {(!busca.trim() || !existeMatchExato) && (
            <button
              type="button"
              className="seletor-insumo__criar-rodape"
              onClick={acionarCriacao}
            >
              <Plus size={14} />
              <span>
                {busca.trim()
                  ? `Criar novo insumo "${busca.trim()}"`
                  : 'Criar novo insumo...'}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ModalProdutoFichaTecnica({
  aberto,
  produtoEmEdicao,
  ingredientesDisponiveis,
  aoFechar,
  aoSalvar,
}) {
  const modoEdicao = Boolean(produtoEmEdicao);

  const [nome, setNome] = useState('');
  const [itensFicha, setItensFicha] = useState([]);
  const [novosInsumosLocais, setNovosInsumosLocais] = useState([]);

  // Mini-formulário sob demanda para cadastrar um novo insumo
  const [criandoInsumo, setCriandoInsumo] = useState(false);
  const [linhaAlvoNovoInsumo, setLinhaAlvoNovoInsumo] = useState(null);
  const [rascunhoInsumo, setRascunhoInsumo] = useState(
    criarRascunhoNovoInsumo
  );
  const [erroNovoInsumo, setErroNovoInsumo] = useState('');

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return;

    setNovosInsumosLocais([]);
    setErroNovoInsumo('');
    setErro('');

    if (produtoEmEdicao) {
      setNome(produtoEmEdicao.nome || '');
      const existentes =
        produtoEmEdicao.ingredientes?.length > 0
          ? produtoEmEdicao.ingredientes.map((ing) => ({
              idLinha: gerarIdLocal(),
              ingredienteId: ing.ingredienteId,
              quantidade: String(ing.quantidade ?? ''),
            }))
          : [
              {
                idLinha: gerarIdLocal(),
                ingredienteId: '',
                quantidade: '',
              },
            ];
      setItensFicha(existentes);
      setCriandoInsumo(false);
      setLinhaAlvoNovoInsumo(null);
    } else {
      const idPrimeiraLinha = gerarIdLocal();
      setNome('');
      setItensFicha([
        {
          idLinha: idPrimeiraLinha,
          ingredienteId: ingredientesDisponiveis[0]?.id || '',
          quantidade: '',
        },
      ]);

      if (ingredientesDisponiveis.length === 0) {
        setCriandoInsumo(true);
        setLinhaAlvoNovoInsumo(idPrimeiraLinha);
        setRascunhoInsumo(criarRascunhoNovoInsumo());
      } else {
        setCriandoInsumo(false);
        setLinhaAlvoNovoInsumo(null);
      }
    }
  }, [produtoEmEdicao, ingredientesDisponiveis, aberto]);

  // Catálogo único combinando insumos já existentes no estoque + novos insumos criados neste modal
  const catalogoInsumos = useMemo(() => {
    const existentes = ingredientesDisponiveis.map((ing) => ({
      id: ing.id,
      nome: ing.nome,
      unidade: ing.unidade,
      custoUnidade: Number(ing.custoUnidade || 0),
      ehNovo: false,
    }));

    const novos = novosInsumosLocais.map((novo) => ({
      id: novo.id,
      nome: novo.nome,
      unidade: novo.unidade,
      custoUnidade: Number(novo.custoUnidade || 0),
      quantidadeInicial: Number(novo.quantidadeInicial || 0),
      ehNovo: true,
    }));

    return [...existentes, ...novos];
  }, [ingredientesDisponiveis, novosInsumosLocais]);

  const custoEstimadoTotal = useMemo(() => {
    return itensFicha.reduce((acumulador, item) => {
      const insumo = catalogoInsumos.find((i) => i.id === item.ingredienteId);
      const qtd = Number(item.quantidade || 0);
      if (!insumo || Number.isNaN(qtd) || qtd <= 0) return acumulador;
      return acumulador + Number(insumo.custoUnidade || 0) * qtd;
    }, 0);
  }, [itensFicha, catalogoInsumos]);

  function atualizarLinha(idLinha, campo, valor) {
    setItensFicha((atual) =>
      atual.map((linha) =>
        linha.idLinha === idLinha ? { ...linha, [campo]: valor } : linha
      )
    );
  }

  function adicionarLinha() {
    setItensFicha((atual) => [
      ...atual,
      { idLinha: gerarIdLocal(), ingredienteId: '', quantidade: '' },
    ]);
  }

  function removerLinha(idLinha) {
    setItensFicha((atual) => atual.filter((linha) => linha.idLinha !== idLinha));
  }

  function abrirCriacaoNovoInsumo(nomeSugerido = '', idLinhaAlvo = null) {
    setErroNovoInsumo('');
    setLinhaAlvoNovoInsumo(idLinhaAlvo);
    setRascunhoInsumo(criarRascunhoNovoInsumo(nomeSugerido));
    setCriandoInsumo(true);
  }

  function abrirEdicaoInsumoNovo(insumoNovo) {
    const original = novosInsumosLocais.find((n) => n.id === insumoNovo.id);
    if (!original) return;

    setErroNovoInsumo('');
    setLinhaAlvoNovoInsumo(null);
    setRascunhoInsumo({
      idEdicao: original.id,
      nome: original.nome,
      unidade: original.unidade,
      custoUnidade: String(original.custoUnidade ?? ''),
      quantidadeInicial: String(original.quantidadeInicial ?? ''),
    });
    setCriandoInsumo(true);
  }

  function cancelarNovoInsumo() {
    setCriandoInsumo(false);
    setLinhaAlvoNovoInsumo(null);
    setErroNovoInsumo('');
  }

  function confirmarNovoInsumo() {
    setErroNovoInsumo('');
    const nomeLimpo = rascunhoInsumo.nome.trim();

    if (!nomeLimpo) {
      setErroNovoInsumo('Informe o nome do novo insumo.');
      return;
    }

    if (nomeLimpo.length > 100) {
      setErroNovoInsumo('O nome do insumo deve ter no máximo 100 caracteres.');
      return;
    }

    const chaveNome = nomeLimpo.toLowerCase();
    const conflitoNoCatalogo = catalogoInsumos.some(
      (item) =>
        item.id !== rascunhoInsumo.idEdicao &&
        item.nome.trim().toLowerCase() === chaveNome
    );

    if (conflitoNoCatalogo) {
      setErroNovoInsumo(
        `Já existe um insumo chamado "${nomeLimpo}". Basta selecioná-lo na lista.`
      );
      return;
    }

    if (
      rascunhoInsumo.custoUnidade === '' ||
      Number.isNaN(Number(rascunhoInsumo.custoUnidade)) ||
      Number(rascunhoInsumo.custoUnidade) < 0
    ) {
      setErroNovoInsumo('Informe um custo por unidade válido.');
      return;
    }

    if (
      rascunhoInsumo.quantidadeInicial !== '' &&
      (Number.isNaN(Number(rascunhoInsumo.quantidadeInicial)) ||
        Number(rascunhoInsumo.quantidadeInicial) < 0)
    ) {
      setErroNovoInsumo('O estoque inicial não pode ser negativo.');
      return;
    }

    if (
      rascunhoInsumo.unidade === 'UN' &&
      rascunhoInsumo.quantidadeInicial !== '' &&
      !Number.isInteger(Number(rascunhoInsumo.quantidadeInicial))
    ) {
      setErroNovoInsumo(
        'Para a unidade "UN", o estoque inicial deve ser um número inteiro.'
      );
      return;
    }

    if (rascunhoInsumo.idEdicao) {
      setNovosInsumosLocais((atual) =>
        atual.map((item) =>
          item.id === rascunhoInsumo.idEdicao
            ? {
                ...item,
                nome: nomeLimpo,
                unidade: rascunhoInsumo.unidade,
                custoUnidade: Number(rascunhoInsumo.custoUnidade),
                quantidadeInicial: Number(
                  rascunhoInsumo.quantidadeInicial || 0
                ),
              }
            : item
        )
      );
    } else {
      const novoId = `novo:${gerarIdLocal()}`;
      const novoObjeto = {
        id: novoId,
        nome: nomeLimpo,
        unidade: rascunhoInsumo.unidade,
        custoUnidade: Number(rascunhoInsumo.custoUnidade),
        quantidadeInicial: Number(rascunhoInsumo.quantidadeInicial || 0),
      };

      setNovosInsumosLocais((atual) => [...atual, novoObjeto]);

      // Já vincula o novo insumo como uma linha normal da receita
      setItensFicha((atual) => {
        if (
          linhaAlvoNovoInsumo &&
          atual.some((l) => l.idLinha === linhaAlvoNovoInsumo)
        ) {
          return atual.map((l) =>
            l.idLinha === linhaAlvoNovoInsumo
              ? { ...l, ingredienteId: novoId }
              : l
          );
        }

        const indiceLinhaVazia = atual.findIndex((l) => !l.ingredienteId);
        if (indiceLinhaVazia !== -1) {
          return atual.map((l, idx) =>
            idx === indiceLinhaVazia ? { ...l, ingredienteId: novoId } : l
          );
        }

        return [
          ...atual,
          { idLinha: gerarIdLocal(), ingredienteId: novoId, quantidade: '' },
        ];
      });
    }

    setCriandoInsumo(false);
    setLinhaAlvoNovoInsumo(null);
  }

  async function aoSubmeter(evento) {
    evento.preventDefault();
    setErro('');

    if (criandoInsumo) {
      setErro(
        'Confirme ou cancele o cadastro do novo insumo antes de salvar o produto.'
      );
      return;
    }

    if (!nome.trim()) {
      setErro('O nome do produto é obrigatório.');
      return;
    }

    if (nome.trim().length > 120) {
      setErro('O nome do produto deve ter no máximo 120 caracteres.');
      return;
    }

    if (itensFicha.length === 0) {
      setErro('A ficha técnica deve possuir pelo menos um ingrediente.');
      return;
    }

    for (const item of itensFicha) {
      if (!item.ingredienteId) {
        setErro('Selecione o ingrediente em todas as linhas da composição.');
        return;
      }
      if (!item.quantidade || Number(item.quantidade) <= 0) {
        setErro('A quantidade de cada ingrediente deve ser maior que zero.');
        return;
      }

      const insumoSelecionado = catalogoInsumos.find(
        (i) => i.id === item.ingredienteId
      );
      if (
        insumoSelecionado?.unidade === 'UN' &&
        !Number.isInteger(Number(item.quantidade))
      ) {
        setErro(
          `O ingrediente "${insumoSelecionado.nome}" é medido em Unidades (UN) e deve ter quantidade inteira na receita.`
        );
        return;
      }
    }

    const idsUnicos = new Set(itensFicha.map((i) => i.ingredienteId));
    if (idsUnicos.size !== itensFicha.length) {
      setErro(
        'Não é permitido informar o mesmo ingrediente mais de uma vez na composição.'
      );
      return;
    }

    const mapaNovos = new Map(
      novosInsumosLocais.map((novo) => [novo.id, novo])
    );
    const ingredientesExistentes = [];
    const novosIngredientes = [];

    for (const item of itensFicha) {
      const novoLocal = mapaNovos.get(item.ingredienteId);
      if (novoLocal) {
        novosIngredientes.push({
          dadosIngrediente: {
            nome: novoLocal.nome,
            unidade: novoLocal.unidade,
            custoUnidade: novoLocal.custoUnidade,
            quantidadeInicial: novoLocal.quantidadeInicial,
          },
          quantidadeFicha: Number(item.quantidade),
        });
      } else {
        ingredientesExistentes.push({
          ingredienteId: item.ingredienteId,
          quantidade: Number(item.quantidade),
        });
      }
    }

    try {
      setSalvando(true);
      await aoSalvar({
        nome: nome.trim(),
        ingredientesExistentes,
        novosIngredientes,
      });
      aoFechar();
    } catch (err) {
      setErro(err.message || 'Erro ao salvar produto e ficha técnica.');
    } finally {
      setSalvando(false);
    }
  }

  const passoNovoEstoque = rascunhoInsumo.unidade === 'UN' ? '1' : '0.001';

  return (
    <Modal
      aberto={aberto}
      tamanho="largo"
      titulo={
        modoEdicao
          ? 'Editar Produto e Ficha Técnica'
          : 'Adicionar Produto e Ficha Técnica'
      }
      subtitulo="Defina o nome do produto e os insumos consumidos no seu preparo"
      aoFechar={aoFechar}
    >
      <form className="form-modal" onSubmit={aoSubmeter} noValidate>
        {erro && <div className="form-modal__erro">{erro}</div>}

        <div className="form-modal__campo">
          <label htmlFor="prod-nome" className="form-modal__label">
            Nome do Produto *
          </label>
          <input
            id="prod-nome"
            type="text"
            className="form-modal__input"
            placeholder="Ex: X-Burger Clássico"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="form-modal__secao-ficha">
          <div className="form-modal__secao-topo">
            <span className="form-modal__label">
              Composição / Ingredientes *
            </span>

            <div className="form-modal__secao-acoes">
              {!criandoInsumo && (
                <button
                  type="button"
                  className="form-modal__btn-criar-discreto"
                  onClick={() => abrirCriacaoNovoInsumo('', null)}
                >
                  + Criar insumo
                </button>
              )}

              <button
                type="button"
                className="form-modal__btn-adicionar-linha"
                onClick={adicionarLinha}
              >
                + Adicionar Ingrediente
              </button>
            </div>
          </div>

          {criandoInsumo && (
            <div
              className="form-modal__box-novo-insumo"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  confirmarNovoInsumo();
                } else if (e.key === 'Escape') {
                  e.stopPropagation();
                  cancelarNovoInsumo();
                }
              }}
            >
              <div className="form-modal__box-novo-topo">
                <span className="form-modal__box-novo-titulo">
                  {rascunhoInsumo.idEdicao
                    ? 'Editar Novo Insumo'
                    : 'Novo Insumo do Estoque'}
                </span>
              </div>

              {erroNovoInsumo && (
                <div className="form-modal__erro">{erroNovoInsumo}</div>
              )}

              <div className="form-modal__box-novo-grade">
                <div className="form-modal__campo">
                  <label htmlFor="novo-ins-nome" className="form-modal__label">
                    Nome *
                  </label>
                  <input
                    id="novo-ins-nome"
                    type="text"
                    className="form-modal__input"
                    placeholder="Ex: Molho Especial"
                    value={rascunhoInsumo.nome}
                    onChange={(e) =>
                      setRascunhoInsumo((atual) => ({
                        ...atual,
                        nome: e.target.value,
                      }))
                    }
                    autoFocus
                  />
                </div>

                <div className="form-modal__campo">
                  <label htmlFor="novo-ins-un" className="form-modal__label">
                    Unidade *
                  </label>
                  <select
                    id="novo-ins-un"
                    className="form-modal__select"
                    value={rascunhoInsumo.unidade}
                    onChange={(e) =>
                      setRascunhoInsumo((atual) => ({
                        ...atual,
                        unidade: e.target.value,
                      }))
                    }
                  >
                    {UNIDADES_DISPONIVEIS.map((op) => (
                      <option key={op.valor} value={op.valor}>
                        {op.rotulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-modal__campo">
                  <label htmlFor="novo-ins-custo" className="form-modal__label">
                    Custo/{rascunhoInsumo.unidade} (R$) *
                  </label>
                  <input
                    id="novo-ins-custo"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-modal__input"
                    placeholder="1.50"
                    value={rascunhoInsumo.custoUnidade}
                    onChange={(e) =>
                      setRascunhoInsumo((atual) => ({
                        ...atual,
                        custoUnidade: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-modal__campo">
                  <label htmlFor="novo-ins-est" className="form-modal__label">
                    Estoque Inicial
                  </label>
                  <input
                    id="novo-ins-est"
                    type="number"
                    step={passoNovoEstoque}
                    min="0"
                    className="form-modal__input"
                    placeholder="0"
                    value={rascunhoInsumo.quantidadeInicial}
                    onChange={(e) =>
                      setRascunhoInsumo((atual) => ({
                        ...atual,
                        quantidadeInicial: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="form-modal__box-novo-acoes">
                <button
                  type="button"
                  className="form-modal__btn-mini-cancelar"
                  onClick={cancelarNovoInsumo}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="form-modal__btn-mini-confirmar"
                  onClick={confirmarNovoInsumo}
                >
                  {rascunhoInsumo.idEdicao
                    ? 'Atualizar insumo'
                    : 'Criar e selecionar'}
                </button>
              </div>
            </div>
          )}

          {itensFicha.map((linha, indice) => {
            const insumoDaLinha = catalogoInsumos.find(
              (i) => i.id === linha.ingredienteId
            );
            const ehUnidadeInteira = insumoDaLinha?.unidade === 'UN';
            const passoLinha = ehUnidadeInteira ? '1' : '0.001';

            return (
              <div key={linha.idLinha} className="form-modal__linha-ficha">
                <div className="form-modal__campo">
                  {indice === 0 && (
                    <span className="form-modal__label">Ingrediente *</span>
                  )}
                  <SeletorInsumo
                    catalogoInsumos={catalogoInsumos}
                    valorSelecionado={linha.ingredienteId}
                    aoSelecionar={(novoId) =>
                      atualizarLinha(linha.idLinha, 'ingredienteId', novoId)
                    }
                    aoSolicitarNovoInsumo={(nomeSugerido) =>
                      abrirCriacaoNovoInsumo(nomeSugerido, linha.idLinha)
                    }
                    aoEditarInsumoNovo={abrirEdicaoInsumoNovo}
                  />
                </div>

                <div className="form-modal__campo">
                  {indice === 0 && (
                    <span className="form-modal__label">
                      Quantidade
                      {insumoDaLinha ? ` (${insumoDaLinha.unidade})` : ''} *
                    </span>
                  )}
                  <input
                    type="number"
                    step={passoLinha}
                    min={passoLinha}
                    className="form-modal__input"
                    placeholder={
                      insumoDaLinha ? `Qtd (${insumoDaLinha.unidade})` : 'Qtd'
                    }
                    value={linha.quantidade}
                    onChange={(e) =>
                      atualizarLinha(linha.idLinha, 'quantidade', e.target.value)
                    }
                  />
                </div>

                <button
                  type="button"
                  className="form-modal__btn-remover-linha"
                  onClick={() => removerLinha(linha.idLinha)}
                  disabled={itensFicha.length === 1}
                  title="Remover ingrediente da ficha técnica"
                >
                  &times;
                </button>
              </div>
            );
          })}
        </div>

        <div className="form-modal__resumo-custo">
          <span>Custo de Produção Calculado:</span>
          <strong>{formatarMoeda(custoEstimadoTotal)}</strong>
        </div>

        <div className="form-modal__rodape">
          <Button type="button" variant="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" variant="primario" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : modoEdicao
              ? 'Salvar Alterações'
              : 'Adicionar Produto'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
