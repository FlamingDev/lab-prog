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

export function CartaoCategoriaCardapio({
  categoria,
  expandida,
  estaArrastando,
  arrasteDesabilitado,
  processandoCategoria = false,
  itensProcessando = {},
  aoAlternarExpansao,
  aoIniciarArraste,
  aoPassarPorCima,
  aoSoltar,
  aoFinalizarArraste,
  aoAdicionarItem,
  aoAlternarAtivoCategoria,
  aoEditarCategoria,
  aoRemoverCategoria,
  aoEditarItem,
  aoRemoverItem,
  aoAlternarDisponibilidadeItem,
  aoReordenarItens,
}) {
  const itens = categoria.itens || [];
  const categoriaAtiva = categoria.ativo !== false;
  const [indiceItemArrastado, setIndiceItemArrastado] = useState(null);

  return (
    <section
      className={`cat-card ${!categoriaAtiva ? 'cat-card--inativa' : ''} ${
        estaArrastando ? 'cat-card--arrastando' : ''
      }`.trim()}
      draggable={!arrasteDesabilitado && indiceItemArrastado === null}
      onDragStart={aoIniciarArraste}
      onDragOver={aoPassarPorCima}
      onDrop={aoSoltar}
      onDragEnd={aoFinalizarArraste}
    >
      <div className="cat-card__cabecalho">
        <div className="cat-card__esquerda">
          <span
            className={`cat-card__alca ${
              arrasteDesabilitado ? 'cat-card__alca--desabilitada' : ''
            }`.trim()}
            title={
              arrasteDesabilitado
                ? 'Limpe a busca para reordenar'
                : 'Arraste para mudar a posição'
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

          <label
            className={`ui-toggle ${
              processandoCategoria ? 'ui-toggle--desabilitado' : ''
            }`}
            title="Ativar ou desativar categoria e seus itens"
          >
            <input
              type="checkbox"
              className="ui-toggle__input"
              checked={categoriaAtiva}
              disabled={processandoCategoria}
              onChange={() => aoAlternarAtivoCategoria(categoria)}
            />
            <span className="ui-toggle__trilho" aria-hidden="true">
              <span className="ui-toggle__bolinha" />
            </span>
            <span className="ui-toggle__texto">
              {categoriaAtiva ? 'Ativa' : 'Inativa'}
            </span>
          </label>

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
            title="Remover categoria"
          >
            <Trash2 size={15} />
          </button>

          <button
            type="button"
            className="cat-card__btn-seta"
            onClick={() => aoAlternarExpansao(categoria.id)}
            aria-expanded={expandida}
            aria-label={expandida ? 'Recolher itens' : 'Expandir itens'}
          >
            {expandida ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {expandida && (
        <div className="cat-card__lista-itens">
          {itens.length === 0 ? (
            <p className="cat-card__vazio">
              Nenhum item cadastrado nesta categoria.
            </p>
          ) : (
            itens.map((item, indiceItem) => {
              const urlImagem = item.imagemUri
                ? resolverUrlRecurso(item.imagemUri)
                : '';
              const processandoItem = Boolean(itensProcessando[item.id]);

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
                      title="Arraste para reposicionar"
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
                      <strong className="item-linha__preco">
                        {formatarMoeda(item.preco)}
                      </strong>
                      <span className="item-linha__tempo">
                        <Clock size={12} /> {item.tempoPreparoMinutos} min
                      </span>
                    </div>

                    <label
                      className={`ui-toggle ${
                        processandoItem ? 'ui-toggle--desabilitado' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="ui-toggle__input"
                        checked={Boolean(item.disponivel)}
                        disabled={processandoItem}
                        onChange={() =>
                          aoAlternarDisponibilidadeItem(categoria.id, item)
                        }
                      />
                      <span className="ui-toggle__trilho" aria-hidden="true">
                        <span className="ui-toggle__bolinha" />
                      </span>
                      <span className="ui-toggle__texto">
                        {item.disponivel ? 'Ativo' : 'Inativo'}
                      </span>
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
                        title="Excluir item"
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
