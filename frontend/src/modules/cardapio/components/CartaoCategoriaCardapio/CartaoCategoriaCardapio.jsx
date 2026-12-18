import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  ImageIcon,
  Pencil,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { resolverUrlRecurso } from '@/utils/urlUtils';

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Cartão de uma categoria dentro do cardápio selecionado.
 * Permite reordenar a própria categoria por drag-and-drop, expandir/recolher pela seta
 * e também reposicionar os itens internos via drag-and-drop.
 */
export function CartaoCategoriaCardapio({
  categoria,
  expandida,
  estaArrastando,
  arrasteDesabilitado,
  aoAlternarExpansao,
  aoIniciarArraste,
  aoPassarPorCima,
  aoSoltar,
  aoFinalizarArraste,
  aoAdicionarItem,
  aoEditarCategoria,
  aoRemoverCategoria,
  aoEditarItem,
  aoRemoverItem,
  aoAlternarDisponibilidadeItem,
  aoReordenarItens,
}) {
  const itens = categoria.itens || [];
  const [indiceItemArrastado, setIndiceItemArrastado] = useState(null);

  return (
    <section
      className={`cat-card ${
        estaArrastando ? 'cat-card--arrastando' : ''
      }`.trim()}
      draggable={!arrasteDesabilitado && indiceItemArrastado === null}
      onDragStart={aoIniciarArraste}
      onDragOver={aoPassarPorCima}
      onDrop={aoSoltar}
      onDragEnd={aoFinalizarArraste}
    >
      {/* Cabeçalho da Categoria */}
      <div className="cat-card__cabecalho">
        <div className="cat-card__esquerda">
          <span
            className={`cat-card__alca ${
              arrasteDesabilitado ? 'cat-card__alca--desabilitada' : ''
            }`.trim()}
            title={
              arrasteDesabilitado
                ? 'Limpe a busca para reordenar as categorias'
                : 'Arraste para mudar a posição da categoria'
            }
          >
            <GripVertical size={18} />
          </span>

          <div className="cat-card__info">
            <h2 className="cat-card__nome">{categoria.nome}</h2>

            {categoria.descricao && (
              <span className="cat-card__tag-descricao">
                {categoria.descricao}
              </span>
            )}

            <button
              type="button"
              className="cat-card__btn-add-item"
              onClick={() => aoAdicionarItem(categoria)}
            >
              <PlusCircle size={15} />
              <span>Adicionar Item</span>
            </button>
          </div>
        </div>

        <div className="cat-card__direita">
          <span className="cat-card__contador">
            {itens.length} {itens.length === 1 ? 'item' : 'itens'}
          </span>

          <button
            type="button"
            className="cat-card__btn-icone"
            onClick={() => aoEditarCategoria(categoria)}
            title="Editar categoria"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            className="cat-card__btn-icone cat-card__btn-icone--perigo"
            onClick={() => aoRemoverCategoria(categoria)}
            title="Remover categoria deste cardápio"
          >
            <Trash2 size={15} />
          </button>

          <button
            type="button"
            className="cat-card__btn-seta"
            onClick={() => aoAlternarExpansao(categoria.id)}
            aria-expanded={expandida}
            aria-label={
              expandida
                ? 'Recolher itens da categoria'
                : 'Expandir itens da categoria'
            }
          >
            {expandida ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {/* Lista expansível e reordenável de Itens da Categoria */}
      {expandida && (
        <div className="cat-card__lista-itens">
          {itens.length === 0 ? (
            <p className="cat-card__vazio">
              Nenhum item cadastrado nesta categoria. Clique em &quot;Adicionar
              Item&quot; para vincular um produto.
            </p>
          ) : (
            itens.map((item, indiceItem) => {
              const urlImagem =
                item.imagemPreview ||
                (item.imagemUri ? resolverUrlRecurso(item.imagemUri) : '');

              return (
                <div
                  key={item.id}
                  className={`item-linha ${
                    !item.disponivel ? 'item-linha--esgotado' : ''
                  } ${
                    indiceItemArrastado === indiceItem
                      ? 'item-linha--arrastando'
                      : ''
                  }`.trim()}
                  draggable
                  onDragStart={(e) => {
                    e.stopPropagation();
                    setIndiceItemArrastado(indiceItem);
                  }}
                  onDragOver={(e) => {
                    if (indiceItemArrastado === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    if (indiceItemArrastado === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                    aoReordenarItens(
                      categoria.id,
                      indiceItemArrastado,
                      indiceItem
                    );
                    setIndiceItemArrastado(null);
                  }}
                  onDragEnd={(e) => {
                    e.stopPropagation();
                    setIndiceItemArrastado(null);
                  }}
                >
                  <div className="item-linha__principal">
                    <span
                      className="cat-card__alca"
                      title="Arraste para reposicionar este item na categoria"
                    >
                      <GripVertical size={17} />
                    </span>

                    {urlImagem ? (
                      <img
                        src={urlImagem}
                        alt={item.nomeComercial}
                        className="item-linha__foto"
                      />
                    ) : (
                      <div className="item-linha__foto-vazia" aria-hidden="true">
                        <ImageIcon size={20} />
                      </div>
                    )}

                    <div className="item-linha__textos">
                      <span className="item-linha__nome">
                        {item.nomeComercial}
                      </span>
                      <span className="item-linha__descricao">
                        {item.descricao}
                      </span>
                    </div>
                  </div>

                  <div className="item-linha__gerenciamento">
                    <div className="item-linha__bloco-preco">
                      <span className="item-linha__rotulo-pequeno">Preço</span>
                      <strong className="item-linha__preco">
                        {formatarMoeda(item.preco)}
                      </strong>
                      <span className="item-linha__tempo">
                        <Clock size={12} /> {item.tempoPreparoMinutos} min
                      </span>
                    </div>

                    <label className="item-linha__switch-box">
                      <span className="item-linha__rotulo-pequeno">
                        {item.disponivel ? 'Disponível' : 'Esgotado'}
                      </span>
                      <input
                        type="checkbox"
                        checked={item.disponivel}
                        onChange={() =>
                          aoAlternarDisponibilidadeItem(categoria.id, item.id)
                        }
                      />
                    </label>

                    <div className="item-linha__acoes">
                      <button
                        type="button"
                        className="cat-card__btn-icone"
                        onClick={() => aoEditarItem(categoria, item)}
                        title="Editar item"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="cat-card__btn-icone cat-card__btn-icone--perigo"
                        onClick={() => aoRemoverItem(categoria.id, item)}
                        title="Remover item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}