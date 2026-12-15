import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import {
  agruparHorariosEmFaixas,
  criarFaixaHorarioPadrao,
  SeletorHorariosFuncionamento,
  validarEConverterFaixasParaBackend,
} from '@/modules/cardapio/components/SeletorHorariosFuncionamento/SeletorHorariosFuncionamento';
import '@/modules/estoque/components/ModalEstoque.css';
import '@/modules/restaurante/components/FormularioRestaurante/FormularioRestaurante.css';
import './ModalCardapio.css';

const MODOS_DISPONIBILIDADE = {
  SEMPRE: 'SEMPRE',
  PAUSADO: 'PAUSADO',
  ESPECIFICO: 'ESPECIFICO',
};

const OPCOES_DISPONIBILIDADE = [
  {
    valor: MODOS_DISPONIBILIDADE.SEMPRE,
    titulo: 'Sempre disponível',
    subtitulo:
      'O cardápio ficará disponível sempre que o estabelecimento estiver aberto',
  },
  {
    valor: MODOS_DISPONIBILIDADE.PAUSADO,
    titulo: 'Pausado e não disponível para clientes',
    subtitulo: 'Não aparecerá na vitrine digital',
  },
  {
    valor: MODOS_DISPONIBILIDADE.ESPECIFICO,
    titulo: 'Disponível em dias e horários específicos',
    subtitulo: 'Escolha quando o cardápio aparece para os clientes',
  },
];

function obterModoInicial(cardapio) {
  if (!cardapio) return MODOS_DISPONIBILIDADE.SEMPRE;
  if (cardapio.ativo === false) return MODOS_DISPONIBILIDADE.PAUSADO;
  if (cardapio.horariosFuncionamento?.length > 0) {
    return MODOS_DISPONIBILIDADE.ESPECIFICO;
  }
  return MODOS_DISPONIBILIDADE.SEMPRE;
}

/**
 * Modal para cadastrar um novo Cardápio ou editar um existente,
 * incluindo upload de banner e configuração de disponibilidade/horários.
 */
export function ModalCardapio({
  aberto,
  cardapioEmEdicao = null,
  aoFechar,
  aoSalvar,
}) {
  const modoEdicao = Boolean(cardapioEmEdicao);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [bannerArquivo, setBannerArquivo] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');
  const [modoDisponibilidade, setModoDisponibilidade] = useState(
    MODOS_DISPONIBILIDADE.SEMPRE
  );
  const [faixasHorario, setFaixasHorario] = useState(() => [
    criarFaixaHorarioPadrao(),
  ]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!aberto) return;

    setNome(cardapioEmEdicao?.nome || '');
    setDescricao(cardapioEmEdicao?.descricao || '');
    setBannerArquivo(cardapioEmEdicao?.bannerArquivo || null);
    setBannerPreview(cardapioEmEdicao?.bannerPreview || '');
    setModoDisponibilidade(obterModoInicial(cardapioEmEdicao));
    setFaixasHorario(
      agruparHorariosEmFaixas(cardapioEmEdicao?.horariosFuncionamento)
    );
    setErro('');
  }, [aberto, cardapioEmEdicao]);

  function aoSelecionarBanner(evento) {
    const arquivo = evento.target.files?.[0] || null;
    if (bannerPreview.startsWith('blob:')) {
      URL.revokeObjectURL(bannerPreview);
    }
    setBannerArquivo(arquivo);
    setBannerPreview(arquivo ? URL.createObjectURL(arquivo) : '');
  }

  function removerBanner() {
    if (bannerPreview.startsWith('blob:')) {
      URL.revokeObjectURL(bannerPreview);
    }
    setBannerArquivo(null);
    setBannerPreview('');
  }

  function aoSubmeter(evento) {
    evento.preventDefault();

    if (!nome.trim()) {
      setErro('Informe o nome do cardápio.');
      return;
    }

    let horariosFuncionamento = [];

    if (modoDisponibilidade === MODOS_DISPONIBILIDADE.ESPECIFICO) {
      const resultado = validarEConverterFaixasParaBackend(faixasHorario);
      if (resultado.erro) {
        setErro(resultado.erro);
        return;
      }
      horariosFuncionamento = resultado.horariosFuncionamento;
    }

    const ativo = modoDisponibilidade !== MODOS_DISPONIBILIDADE.PAUSADO;

    aoSalvar({
      nome: nome.trim(),
      descricao: descricao.trim(),
      ativo,
      horariosFuncionamento,
      bannerArquivo,
      bannerPreview,
    });
    aoFechar();
  }

  return (
    <Modal
      aberto={aberto}
      titulo={modoEdicao ? 'Editar Cardápio' : 'Novo Cardápio'}
      subtitulo="Defina o nome, descrição, banner e a disponibilidade deste cardápio"
      aoFechar={aoFechar}
    >
      <form className="form-modal" onSubmit={aoSubmeter} noValidate>
        {erro && <div className="form-modal__erro">{erro}</div>}

        <div className="form-modal__campo">
          <label htmlFor="cardapio-nome" className="form-modal__label">
            Nome do Cardápio *
          </label>
          <input
            id="cardapio-nome"
            type="text"
            maxLength={100}
            className="form-modal__input"
            placeholder="Ex: Cardápio Principal — Noite"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoFocus
          />
        </div>

        <div className="form-modal__campo">
          <label htmlFor="cardapio-desc" className="form-modal__label">
            Descrição (opcional)
          </label>
          <textarea
            id="cardapio-desc"
            rows={2}
            className="form-modal__input"
            placeholder="Ex: Disponível todos os dias a partir das 18h"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </div>

        <div className="form-modal__campo">
          <span className="form-modal__label">Banner do Cardápio (opcional)</span>

          {!bannerPreview ? (
            <label
              htmlFor="cardapio-banner"
              className="formulario-restaurante__upload"
            >
              <input
                id="cardapio-banner"
                type="file"
                accept="image/*"
                className="formulario-restaurante__input-arquivo"
                onChange={aoSelecionarBanner}
              />
              <Upload
                size={20}
                className="formulario-restaurante__upload-icone"
              />
              <span className="formulario-restaurante__upload-texto">
                Selecionar imagem do banner
              </span>
              <span className="formulario-restaurante__upload-dica">
                PNG, JPG ou WEBP
              </span>
            </label>
          ) : (
            <div className="formulario-restaurante__preview-box">
              <img
                src={bannerPreview}
                alt="Pré-visualização do banner do cardápio"
                className="formulario-restaurante__preview-img formulario-restaurante__preview-img--banner"
              />
              <div className="formulario-restaurante__preview-info">
                <span className="formulario-restaurante__preview-nome">
                  {bannerArquivo?.name || 'Banner selecionado'}
                </span>
                <button
                  type="button"
                  className="formulario-restaurante__preview-remover"
                  onClick={removerBanner}
                >
                  Remover imagem
                </button>
              </div>
            </div>
          )}
        </div>

        <section
          className="modal-cardapio__disponibilidade"
          aria-label="Disponibilidade"
        >
          <h3 className="modal-cardapio__disp-titulo">Disponibilidade</h3>

          <div className="modal-cardapio__disp-opcoes" role="radiogroup">
            {OPCOES_DISPONIBILIDADE.map((opcao) => (
              <label key={opcao.valor} className="modal-cardapio__disp-opcao">
                <input
                  type="radio"
                  name="disponibilidade-cardapio"
                  className="modal-cardapio__disp-radio"
                  checked={modoDisponibilidade === opcao.valor}
                  onChange={() => setModoDisponibilidade(opcao.valor)}
                />
                <span className="modal-cardapio__disp-textos">
                  <span className="modal-cardapio__disp-rotulo">
                    {opcao.titulo}
                  </span>
                  <span className="modal-cardapio__disp-dica">
                    {opcao.subtitulo}
                  </span>
                </span>
              </label>
            ))}
          </div>

          {modoDisponibilidade === MODOS_DISPONIBILIDADE.ESPECIFICO && (
            <SeletorHorariosFuncionamento
              faixas={faixasHorario}
              setFaixas={setFaixasHorario}
            />
          )}
        </section>

        <div className="form-modal__rodape">
          <Button type="button" variant="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" variant="primario">
            {modoEdicao ? 'Salvar Alterações' : 'Criar Cardápio'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
