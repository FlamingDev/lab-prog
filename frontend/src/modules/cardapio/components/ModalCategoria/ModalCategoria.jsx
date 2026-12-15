import { useEffect, useState } from 'react';
import { Button, Modal } from '@/components/ui';
import '@/modules/estoque/components/ModalEstoque.css';
import './ModalCategoria.css';

/**
 * Modal para adicionar uma categoria ao cardápio:
 * permite reutilizar uma categoria já existente no restaurante ou criar uma nova.
 */
export function ModalCategoria({
  aberto,
  categoriaEmEdicao = null,
  categoriasReutilizaveis = [],
  aoFechar,
  aoSalvar,
}) {
  const modoEdicao = Boolean(categoriaEmEdicao);

  const [categoriaExistenteId, setCategoriaExistenteId] = useState('');
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!aberto) return;
    setCategoriaExistenteId('');
    setNome(categoriaEmEdicao?.nome || '');
    setDescricao(categoriaEmEdicao?.descricao || '');
    setErro('');
  }, [categoriaEmEdicao, aberto]);

  function aoSubmeter(evento) {
    evento.preventDefault();

    // Se o usuário escolheu reutilizar uma categoria já salva no restaurante
    if (!modoEdicao && categoriaExistenteId) {
      const escolhida = categoriasReutilizaveis.find(
        (cat) => cat.id === categoriaExistenteId
      );
      if (escolhida) {
        aoSalvar({
          categoriaExistenteId: escolhida.id,
          nome: escolhida.nome,
          descricao: escolhida.descricao || '',
        });
        aoFechar();
        return;
      }
    }

    if (!nome.trim()) {
      setErro('Informe o nome da categoria.');
      return;
    }

    aoSalvar({
      categoriaExistenteId: null,
      nome: nome.trim(),
      descricao: descricao.trim(),
    });
    aoFechar();
  }

  return (
    <Modal
      aberto={aberto}
      titulo={modoEdicao ? 'Editar Categoria' : 'Adicionar Categoria ao Cardápio'}
      subtitulo="Crie uma nova categoria ou reutilize uma categoria já salva no restaurante"
      aoFechar={aoFechar}
    >
      <form className="form-modal" onSubmit={aoSubmeter} noValidate>
        {erro && <div className="form-modal__erro">{erro}</div>}

        {!modoEdicao && categoriasReutilizaveis.length > 0 && (
          <div className="form-modal__campo">
            <label htmlFor="cat-existente" className="form-modal__label">
              Reutilizar categoria do restaurante (opcional)
            </label>
            <select
              id="cat-existente"
              className="form-modal__select"
              value={categoriaExistenteId}
              onChange={(e) => setCategoriaExistenteId(e.target.value)}
            >
              <option value="">+ Criar uma nova categoria abaixo</option>
              {categoriasReutilizaveis.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                  {cat.descricao ? ` — ${cat.descricao}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {(modoEdicao || !categoriaExistenteId) && (
          <>
            <div className="form-modal__campo">
              <label htmlFor="cat-nome" className="form-modal__label">
                Nome da Categoria *
              </label>
              <input
                id="cat-nome"
                type="text"
                maxLength={80}
                className="form-modal__input"
                placeholder="Ex: Lanches"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                autoFocus
              />
            </div>

            <div className="form-modal__campo">
              <label htmlFor="cat-descricao" className="form-modal__label">
                Descrição / Rótulo (opcional)
              </label>
              <textarea
                id="cat-descricao"
                rows={2}
                className="form-modal__input form-modal__textarea"
                placeholder="Ex: Itens principais"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="form-modal__rodape">
          <Button type="button" variant="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" variant="primario">
            {modoEdicao
              ? 'Salvar Alterações'
              : categoriaExistenteId
              ? 'Vincular Categoria'
              : 'Criar Categoria'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
