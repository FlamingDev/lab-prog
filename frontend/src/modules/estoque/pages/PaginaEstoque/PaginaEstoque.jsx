import { useCallback, useEffect, useState } from 'react';
import { Button, Toast } from '@/components/ui';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { ModalIngrediente } from '@/modules/estoque/components/ModalIngrediente/ModalIngrediente';
import { ModalProdutoFichaTecnica } from '@/modules/estoque/components/ModalProdutoFichaTecnica/ModalProdutoFichaTecnica';
import { TabelaIngredientes } from '@/modules/estoque/components/TabelaIngredientes/TabelaIngredientes';
import { TabelaProdutos } from '@/modules/estoque/components/TabelaProdutos/TabelaProdutos';
import {
  atualizarIngrediente,
  criarIngrediente,
  excluirIngrediente,
  listarIngredientes,
  movimentarEstoqueIngrediente,
} from '@/modules/estoque/services/IngredienteService';
import {
  atualizarFichaTecnicaProduto,
  atualizarNomeProduto,
  removerProduto,
  criarProduto,
  listarProdutos,
} from '@/modules/estoque/services/ProdutoService';
import { usePainelRestaurante } from '@/modules/restaurante/components/LayoutPainelRestaurante/LayoutPainelRestaurante';
import './PaginaEstoque.css';

export function PaginaEstoque() {
  const { token } = useAuth();
  const { restaurante, abaEstoque: abaAtiva, setAbaEstoque: setAbaAtiva } =
    usePainelRestaurante();

  const [ingredientes, setIngredientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroGeral, setErroGeral] = useState('');

  const [modalIngredienteAberto, setModalIngredienteAberto] = useState(false);
  const [ingredienteEmEdicao, setIngredienteEmEdicao] = useState(null);

  const [modalProdutoAberto, setModalProdutoAberto] = useState(false);
  const [produtoEmEdicao, setProdutoEmEdicao] = useState(null);
  const [mensagemToast, setMensagemToast] = useState('');

  const carregarEstoque = useCallback(async () => {
    if (!token || !restaurante?.id) return;

    try {
      setCarregando(true);
      setErroGeral('');

      const [listaIngredientes, listaProdutos] = await Promise.all([
        listarIngredientes(restaurante.id, token),
        listarProdutos(restaurante.id, token),
      ]);

      setIngredientes(listaIngredientes);
      setProdutos(listaProdutos);
    } catch (err) {
      setErroGeral(err.message || 'Erro ao carregar os dados do estoque.');
    } finally {
      setCarregando(false);
    }
  }, [restaurante?.id, token]);

  useEffect(() => {
    carregarEstoque();
  }, [carregarEstoque]);

  // ==================== HANDLERS DE INGREDIENTES ====================
  function abrirModalNovoIngrediente() {
    setIngredienteEmEdicao(null);
    setModalIngredienteAberto(true);
  }

  function abrirModalEditarIngrediente(ingrediente) {
    setIngredienteEmEdicao(ingrediente);
    setModalIngredienteAberto(true);
  }

  async function salvarIngrediente(dadosFormulario) {
    const eraCriacao = !ingredienteEmEdicao;

    if (eraCriacao) {
      await criarIngrediente(restaurante.id, dadosFormulario, token);
    } else {
      await atualizarIngrediente(
        restaurante.id,
        ingredienteEmEdicao.id,
        dadosFormulario,
        token
      );

      if (
        dadosFormulario.operacaoEstoque &&
        dadosFormulario.operacaoEstoque !== 'NENHUMA'
      ) {
        await movimentarEstoqueIngrediente(
          restaurante.id,
          ingredienteEmEdicao.id,
          dadosFormulario.operacaoEstoque,
          dadosFormulario.quantidadeMovimentacao,
          token
        );
      }
    }

    const [novosIngredientes, novosProdutos] = await Promise.all([
      listarIngredientes(restaurante.id, token),
      listarProdutos(restaurante.id, token),
    ]);
    setIngredientes(novosIngredientes);
    setProdutos(novosProdutos);

    if (eraCriacao) {
      setMensagemToast('Ingrediente criado com sucesso');
    }
  }

  async function aoExcluirIngrediente(ingrediente) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o ingrediente "${ingrediente.nome}"?`
    );
    if (!confirmar) return;

    try {
      await excluirIngrediente(restaurante.id, ingrediente.id, token);
      setIngredientes((atual) =>
        atual.filter((item) => item.id !== ingrediente.id)
      );
      setMensagemToast('Ingrediente removido com sucesso');
    } catch (err) {
      window.alert(err.message || 'Erro ao excluir ingrediente.');
    }
  }

  // ==================== HANDLERS DE PRODUTOS E FICHAS TÉCNICAS ====================
  function abrirModalNovoProduto() {
    setProdutoEmEdicao(null);
    setModalProdutoAberto(true);
  }

  function abrirModalEditarProduto(produto) {
    setProdutoEmEdicao(produto);
    setModalProdutoAberto(true);
  }

  async function salvarProduto(dadosFormulario) {
    const cadastrouNovosInsumos =
      (dadosFormulario.novosIngredientes?.length || 0) > 0;

    if (!produtoEmEdicao) {
      const novoProduto = await criarProduto(
        restaurante.id,
        dadosFormulario,
        token
      );
      setProdutos((atual) => [...atual, novoProduto]);

      if (cadastrouNovosInsumos) {
        const listaIngredientesAtualizada = await listarIngredientes(
          restaurante.id,
          token
        );
        setIngredientes(listaIngredientesAtualizada);
      }

      setMensagemToast('Produto criado com sucesso');
    } else {
      const novosVinculosCriados = [];

      if (cadastrouNovosInsumos) {
        for (const novo of dadosFormulario.novosIngredientes) {
          const insumoCriado = await criarIngrediente(
            restaurante.id,
            novo.dadosIngrediente,
            token
          );
          novosVinculosCriados.push({
            ingredienteId: insumoCriado.id,
            quantidade: novo.quantidadeFicha,
          });
        }
      }

      if (dadosFormulario.nome !== produtoEmEdicao.nome) {
        await atualizarNomeProduto(
          restaurante.id,
          produtoEmEdicao.id,
          dadosFormulario.nome,
          token
        );
      }

      const fichaCompleta = [
        ...(dadosFormulario.ingredientesExistentes || []),
        ...novosVinculosCriados,
      ];

      const produtoAtualizado = await atualizarFichaTecnicaProduto(
        restaurante.id,
        produtoEmEdicao.id,
        fichaCompleta,
        token
      );

      if (cadastrouNovosInsumos) {
        const listaIngredientesAtualizada = await listarIngredientes(
          restaurante.id,
          token
        );
        setIngredientes(listaIngredientesAtualizada);
      }

      setProdutos((atual) =>
        atual.map((item) =>
          item.id === produtoEmEdicao.id ? produtoAtualizado : item
        )
      );
    }
  }

async function aoExcluirProduto(produto) {
  if (!restaurante?.id || !token) return;

  const confirmar = window.confirm(
    `Deseja remover o produto "${produto.nome}" da listagem?`
  );
  if (!confirmar) return;

  try {
    await removerProduto(restaurante.id, produto.id, token);
    setMensagemToast('Produto removido com sucesso')
    setProdutos((atual) => atual.filter((item) => item.id !== produto.id));
  } catch (erro) {
    console.error('Erro ao excluir produto:', erro);
    alert(erro?.message || 'Erro ao deletar produto.');
  }
}

  const naAbaIngredientes = abaAtiva === 'ingredientes';

  return (
    <>
      <div className="pagina-estoque__cabecalho">
        <div>
          <h1 className="pagina-estoque__titulo">
            {naAbaIngredientes
              ? 'Gestão de Estoque'
              : 'Produtos e Fichas Técnicas'}
          </h1>
          <p className="pagina-estoque__subtitulo">
            {naAbaIngredientes
              ? 'Acompanhe e gerencie os insumos do estoque do restaurante'
              : 'Cadastre produtos e defina os insumos consumidos em cada ficha técnica'}
          </p>
        </div>

        <Button
          type="button"
          variant="primario"
          onClick={
            naAbaIngredientes
              ? abrirModalNovoIngrediente
              : abrirModalNovoProduto
          }
        >
          <span>+</span>
          <span>
            {naAbaIngredientes ? 'Adicionar Item' : 'Adicionar Produto'}
          </span>
        </Button>
      </div>

      {/* Seletor rápido de abas */}
      <div className="pagina-estoque__abas">
        <button
          type="button"
          className={`pagina-estoque__aba ${
            naAbaIngredientes ? 'pagina-estoque__aba--ativa' : ''
          }`.trim()}
          onClick={() => setAbaAtiva('ingredientes')}
        >
          Insumos do Estoque ({ingredientes.length})
        </button>
        <button
          type="button"
          className={`pagina-estoque__aba ${
            !naAbaIngredientes ? 'pagina-estoque__aba--ativa' : ''
          }`.trim()}
          onClick={() => setAbaAtiva('produtos')}
        >
          Produtos e Fichas Técnicas ({produtos.length})
        </button>
      </div>

      {erroGeral && (
        <div className="pagina-estoque__alerta-erro">{erroGeral}</div>
      )}

      {carregando ? (
        <div className="pagina-estoque__carregando">
          Carregando dados do estoque...
        </div>
      ) : naAbaIngredientes ? (
        <TabelaIngredientes
          ingredientes={ingredientes}
          aoEditar={abrirModalEditarIngrediente}
          aoExcluir={aoExcluirIngrediente}
        />
      ) : (
        <TabelaProdutos
          produtos={produtos}
          aoEditar={abrirModalEditarProduto}
          aoExcluir={aoExcluirProduto}
        />
      )}

      <ModalIngrediente
        aberto={modalIngredienteAberto}
        ingredienteEmEdicao={ingredienteEmEdicao}
        aoFechar={() => setModalIngredienteAberto(false)}
        aoSalvar={salvarIngrediente}
      />

      <ModalProdutoFichaTecnica
        aberto={modalProdutoAberto}
        produtoEmEdicao={produtoEmEdicao}
        ingredientesDisponiveis={ingredientes}
        aoFechar={() => setModalProdutoAberto(false)}
        aoSalvar={salvarProduto}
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
