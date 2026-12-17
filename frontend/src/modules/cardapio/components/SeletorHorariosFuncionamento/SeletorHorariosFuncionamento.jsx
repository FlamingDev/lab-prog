import { Clock, PlusCircle, Trash2 } from 'lucide-react';
import {
  agruparHorariosEmFaixas,
  criarFaixaHorarioPadrao,
  DIAS_SEMANA,
  validarEConverterFaixasParaBackend,
} from '@/utils/horariosUtils';
import './SeletorHorariosFuncionamento.css';

export {
  agruparHorariosEmFaixas,
  criarFaixaHorarioPadrao,
  DIAS_SEMANA,
  validarEConverterFaixasParaBackend,
};

/**
 * Componente dedicado exclusivamente à edição das faixas de dias e horários de funcionamento.
 */
export function SeletorHorariosFuncionamento({ faixas, setFaixas }) {
  function alternarDia(faixaId, codigoDia) {
    setFaixas((atuais) =>
      atuais.map((faixa) => {
        if (faixa.id !== faixaId) return faixa;
        const jaSelecionado = faixa.dias.includes(codigoDia);
        return {
          ...faixa,
          dias: jaSelecionado
            ? faixa.dias.filter((d) => d !== codigoDia)
            : [...faixa.dias, codigoDia],
        };
      })
    );
  }

  function atualizarHora(faixaId, campo, valor) {
    setFaixas((atuais) =>
      atuais.map((faixa) =>
        faixa.id === faixaId ? { ...faixa, [campo]: valor } : faixa
      )
    );
  }

  function adicionarFaixa() {
    setFaixas((atuais) => [...atuais, criarFaixaHorarioPadrao()]);
  }

  function removerFaixa(faixaId) {
    setFaixas((atuais) =>
      atuais.length <= 1
        ? atuais
        : atuais.filter((faixa) => faixa.id !== faixaId)
    );
  }

  return (
    <div className="seletor-horarios">
      {faixas.map((faixa, indice) => (
        <div key={faixa.id} className="seletor-horarios__cartao">
          <div className="seletor-horarios__bloco">
            <span className="seletor-horarios__rotulo">Dias disponíveis</span>
            <div className="seletor-horarios__dias">
              {DIAS_SEMANA.map((dia) => {
                const selecionado = faixa.dias.includes(dia.codigo);
                return (
                  <button
                    key={dia.codigo}
                    type="button"
                    title={dia.nome}
                    aria-label={dia.nome}
                    aria-pressed={selecionado}
                    className={`seletor-horarios__dia-btn ${
                      selecionado ? 'seletor-horarios__dia-btn--ativo' : ''
                    }`.trim()}
                    onClick={() => alternarDia(faixa.id, dia.codigo)}
                  >
                    {dia.sigla}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="seletor-horarios__bloco">
            <span className="seletor-horarios__rotulo">Horários</span>
            <div className="seletor-horarios__controles-hora">
              <label className="seletor-horarios__campo-hora">
                <span className="seletor-horarios__icone-relogio">
                  <Clock size={14} />
                </span>
                <input
                  type="time"
                  aria-label={`Horário inicial ${indice + 1}`}
                  className="seletor-horarios__input-hora"
                  value={faixa.horaAbertura}
                  onChange={(e) =>
                    atualizarHora(faixa.id, 'horaAbertura', e.target.value)
                  }
                />
              </label>

              <span className="seletor-horarios__separador">às</span>

              <label className="seletor-horarios__campo-hora">
                <span className="seletor-horarios__icone-relogio">
                  <Clock size={14} />
                </span>
                <input
                  type="time"
                  aria-label={`Horário final ${indice + 1}`}
                  className="seletor-horarios__input-hora"
                  value={faixa.horaFechamento}
                  onChange={(e) =>
                    atualizarHora(faixa.id, 'horaFechamento', e.target.value)
                  }
                />
              </label>

              <button
                type="button"
                className="seletor-horarios__btn-excluir"
                onClick={() => removerFaixa(faixa.id)}
                disabled={faixas.length <= 1}
                title="Remover horário"
                aria-label={`Remover horário ${indice + 1}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="seletor-horarios__btn-adicionar"
        onClick={adicionarFaixa}
      >
        <PlusCircle size={16} />
        <span>Horário</span>
      </button>
    </div>
  );
}
