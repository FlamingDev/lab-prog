import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import '@/modules/estoque/components/ModalEstoque.css';
import '@/modules/restaurante/components/FormularioRestaurante/FormularioRestaurante.css';

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Modal para cadastrar ou editar um Item do Cardápio.
 * Um item associa um Produto (ficha técnica do estoque) a uma Categoria do Cardápio,
 * adicionando foto, nome comercial, descrição, preço de venda e tempo de preparo.
 */
export function ModalItemCardapio({
  aberto,
  nomeCategoria,
  produtosDisponiveis = [],
  itemEmEdicao = null,
  imagemUrl = '',
  aoFechar,
  aoSalvar,
}) {
  const modoEdicao = Boolean(itemEmEdicao);

  const [produtoId, setProdutoId] = useState('');
  const [nomeComercial, setNomeComercial] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [tempoPreparoMinutos, setTempoPreparoMinutos] = useState('');
  const [disponivel, setDisponivel] = useState(true);
  const [imagemArquivo, setImagemArquivo] = useState(null);
  const [imagemPreview, setImagemPreview] = useState('');
  const [removeuImagemExistente, setRemoveuImagemExistente] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  // Preenche os campos ao abrir o modal (modo criação ou edição)
  useEffect(() => {
    if (!aberto) return;

    if (itemEmEdicao) {
      setProdutoId(itemEmEdicao.produtoId || '');
      setNomeComercial(itemEmEdicao.nomeComercial || '');
      setDescricao(itemEmEdicao.descricao || '');
      setPreco(String(itemEmEdicao.preco ?? ''));
      setTempoPreparoMinutos(String(itemEmEdicao.tempoPreparoMinutos ?? ''));
      setDisponivel(itemEmEdicao.disponivel ?? true);
      setImagemArquivo(null);
      setImagemPreview(imagemUrl || '');
    } else {
      setProdutoId(produtosDisponiveis[0]?.id || '');
      setNomeComercial('');
      setDescricao('');
      setPreco('');
      setTempoPreparoMinutos('15');
      setDisponivel(true);
      setImagemArquivo(null);
      setImagemPreview('');
    }
    setRemoveuImagemExistente(false);
    setSalvando(false);
    setErro('');
  }, [aberto, itemEmEdicao, imagemUrl, produtosDisponiveis]);

  function aoSelecionarFoto(evento) {
    const arquivo = evento.target.files?.[0] || null;
    if (imagemPreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagemPreview);
    }
    setImagemArquivo(arquivo);
    setImagemPreview(arquivo ? URL.createObjectURL(arquivo) : '');
    setRemoveuImagemExistente(false);
  }

  function removerFoto() {
    if (imagemPreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagemPreview);
    }
    setImagemArquivo(null);
    setImagemPreview('');
    if (itemEmEdicao?.imagemUri) {
      setRemoveuImagemExistente(true);
    }
  }

  function aoTrocarProduto(novoProdutoId) {
    setProdutoId(novoProdutoId);
    const produto = produtosDisponiveis.find((p) => p.id === novoProdutoId);
    if (produto && !nomeComercial.trim()) {
      setNomeComercial(produto.nome);
    }
  }

  async function aoSubmeter(evento) {
    evento.preventDefault();
    setErro('');

    if (!produtoId) {
      setErro('Selecione o produto do estoque vinculado a este item.');
      return;
    }
    if (!nomeComercial.trim()) {
      setErro('Informe o nome comercial do item.');
      return;
    }
    if (!preco || Number(preco) <= 0) {
      setErro('Informe um preço de venda maior que zero.');
      return;
    }
    if (!tempoPreparoMinutos || Number(tempoPreparoMinutos) <= 0) {
      setErro('Informe o tempo estimado de preparo em minutos.');
      return;
    }
    if (!descricao.trim()) {
      setErro('Informe uma breve descrição para o item.');
      return;
    }

    try {
      setSalvando(true);
      await aoSalvar({
        produtoId,
        nomeComercial: nomeComercial.trim(),
        descricao: descricao.trim(),
        preco: Number(preco),
        tempoPreparoMinutos: Number(tempoPreparoMinutos),
        disponivel,
        imagemArquivo,
        removerImagem: removeuImagemExistente && !imagemArquivo,
      });
      aoFechar();
    } catch (err) {
      setErro(err?.message || 'Não foi possível salvar o item do cardápio.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal
      aberto={aberto}
      titulo={modoEdicao ? 'Editar Item do Cardápio' : 'Adicionar Item'}
      subtitulo={`Categoria: ${nomeCategoria || ''}`}
      aoFechar={salvando ? undefined : aoFechar}
    >
      <form className="form-modal" onSubmit={aoSubmeter} noValidate>
        {erro && <div className="form-modal__erro">{erro}</div>}

        <div className="form-modal__campo">
          <label htmlFor="item-produto" className="form-modal__label">
            Produto Vinculado (Estoque / Ficha Técnica) *
          </label>
          <select
            id="item-produto"
            className="form-modal__select"
            value={produtoId}
            onChange={(e) => aoTrocarProduto(e.target.value)}
            disabled={salvando}
          >
            <option value="">Selecione um produto...</option>
            {produtosDisponiveis.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.nome} (Custo ficha: {formatarMoeda(prod.custoProducao)})
              </option>
            ))}
          </select>
        </div>

        <div className="form-modal__campo">
          <label htmlFor="item-nome" className="form-modal__label">
            Nome Comercial no Cardápio *
          </label>
          <input
            id="item-nome"
            type="text"
            maxLength={120}
            className="form-modal__input"
            placeholder="Ex: X-Salada Artesanal"
            value={nomeComercial}
            onChange={(e) => setNomeComercial(e.target.value)}
            disabled={salvando}
          />
        </div>

        <div className="form-modal__grade">
          <div className="form-modal__campo">
            <label htmlFor="item-preco" className="form-modal__label">
              Preço de Venda (R$) *
            </label>
            <input
              id="item-preco"
              type="number"
              step="0.01"
              min="0.01"
              className="form-modal__input"
              placeholder="Ex: 18.00"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              disabled={salvando}
            />
          </div>

          <div className="form-modal__campo">
            <label htmlFor="item-tempo" className="form-modal__label">
              Tempo de Preparo (min) *
            </label>
            <input
              id="item-tempo"
              type="number"
              step="1"
              min="1"
              className="form-modal__input"
              placeholder="Ex: 20"
              value={tempoPreparoMinutos}
              onChange={(e) => setTempoPreparoMinutos(e.target.value)}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="form-modal__campo">
          <label htmlFor="item-descricao" className="form-modal__label">
            Descrição no Cardápio *
          </label>
          <textarea
            id="item-descricao"
            rows={2}
            className="form-modal__input"
            placeholder="Descreva os ingredientes e diferenciais do prato"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            disabled={salvando}
          />
        </div>

        <div className="form-modal__campo">
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: 'var(--cor-primaria-escura)',
              cursor: salvando ? 'not-allowed' : 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={disponivel}
              onChange={(e) => setDisponivel(e.target.checked)}
              disabled={salvando}
            />
            <span>Item ativo e disponível para clientes no cardápio</span>
          </label>
        </div>

        {/* Upload de foto do produto idêntico ao padrão de FormularioRestaurante */}
        <div className="form-modal__campo">
          <span className="form-modal__label">Foto do Produto (opcional)</span>

          {!imagemPreview ? (
            <label
              htmlFor="item-foto"
              className="formulario-restaurante__upload"
            >
              <input
                id="item-foto"
                type="file"
                accept="image/*"
                className="formulario-restaurante__input-arquivo"
                onChange={aoSelecionarFoto}
                disabled={salvando}
              />
              <Upload
                size={20}
                className="formulario-restaurante__upload-icone"
              />
              <span className="formulario-restaurante__upload-texto">
                Selecionar imagem do produto
              </span>
              <span className="formulario-restaurante__upload-dica">
                PNG, JPG ou WEBP
              </span>
            </label>
          ) : (
            <div className="formulario-restaurante__preview-box">
              <img
                src={imagemPreview}
                alt="Pré-visualização do produto"
                className="formulario-restaurante__preview-img formulario-restaurante__preview-img--logo"
              />
              <div className="formulario-restaurante__preview-info">
                <span className="formulario-restaurante__preview-nome">
                  {imagemArquivo?.name || 'Foto atual do item'}
                </span>
                <button
                  type="button"
                  className="formulario-restaurante__preview-remover"
                  onClick={removerFoto}
                  disabled={salvando}
                >
                  Remover imagem
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="form-modal__rodape">
          <Button
            type="button"
            variant="secundario"
            onClick={aoFechar}
            disabled={salvando}
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primario" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : modoEdicao
              ? 'Salvar Item'
              : 'Adicionar Item'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
