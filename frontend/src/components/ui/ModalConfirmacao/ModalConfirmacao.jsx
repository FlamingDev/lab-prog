import { Button } from '../Button/Button';
import { Modal } from '../Modal/Modal';

export function ModalConfirmacao({
  aberto,
  titulo,
  mensagem,
  erro = '',
  textoConfirmar = 'Confirmar',
  varianteConfirmar = 'primario',
  processando = false,
  aoConfirmar,
  aoFechar,
}) {
  return (
    <Modal
      aberto={aberto}
      titulo={titulo}
      aoFechar={processando ? undefined : aoFechar}
    >
      <div className="form-modal">
        {erro && <div className="form-modal__erro">{erro}</div>}

        <p
          style={{
            fontSize: '0.88rem',
            color: 'var(--cor-texto-principal)',
            lineHeight: 1.5,
          }}
        >
          {mensagem}
        </p>

        <div className="form-modal__rodape">
          <Button
            type="button"
            variant="secundario"
            onClick={aoFechar}
            disabled={processando}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant={varianteConfirmar}
            onClick={aoConfirmar}
            disabled={processando}
          >
            {processando ? 'Aguarde...' : textoConfirmar}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
