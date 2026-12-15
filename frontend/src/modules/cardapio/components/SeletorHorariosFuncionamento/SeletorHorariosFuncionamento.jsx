import { Clock, PlusCircle, Trash2 } from 'lucide-react';
import { gerarIdLocal } from '@/modules/cardapio/mocks/cardapioMock';
import './SeletorHorariosFuncionamento.css';

export const DIAS_SEMANA = [
  { codigo: 'SUNDAY', sigla: 'D', nome: 'Domingo' },
  { codigo: 'MONDAY', sigla: 'S', nome: 'Segunda-feira' },
  { codigo: 'TUESDAY', sigla: 'T', nome: 'Terça-feira' },
  { codigo: 'WEDNESDAY', sigla: 'Q', nome: 'Quarta-feira' },
  { codigo: 'THURSDAY', sigla: 'Q', nome: 'Quinta-feira' },
  { codigo: 'FRIDAY', sigla: 'S', nome: 'Sexta-feira' },
  { codigo: 'SATURDAY', sigla: 'S', nome: 'Sábado' },
];

const ORDEM_DIAS = DIAS_SEMANA.reduce((acc, dia, idx) => {
  acc[dia.codigo] = idx;
  return acc;
}, {});

function formatarHora(valor) {
  return valor ? String(valor).slice(0, 5) : '';
}

function paraMinutos(hora) {
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function criarFaixaHorarioPadrao() {
  return {
    id: gerarIdLocal('faixa'),
    dias: [],
    horaAbertura: '00:00',
    horaFechamento: '23:59',
  };
}

/**
 * Agrupa a lista plana do backend [{ diaSemana, horaAbertura, horaFechamento }]
 * em faixas visuais compactas [{ id, dias: [...], horaAbertura, horaFechamento }].
 */
export function agruparHorariosEmFaixas(horarios = []) {
  if (!horarios.length) return [criarFaixaHorarioPadrao()];

  const mapa = new Map();

  for (const item of horarios) {
    const abertura = formatarHora(item.horaAbertura);
    const fechamento = formatarHora(item.horaFechamento);
    const chave = `${abertura}|${fechamento}`;

    if (!mapa.has(chave)) {
      mapa.set(chave, {
        id: gerarIdLocal('faixa'),
        dias: [],
        horaAbertura: abertura,
        horaFechamento: fechamento,
      });
    }

    const faixa = mapa.get(chave);
    if (!faixa.dias.includes(item.diaSemana)) {
      faixa.dias.push(item.diaSemana);
    }
  }

  return Array.from(mapa.values());
}

/**
 * Valida as faixas visuais e expande para o formato esperado pelo backend:
 * [{ diaSemana, horaAbertura, horaFechamento }] sem sobreposições no mesmo dia.
 */
export function validarEConverterFaixasParaBackend(faixas = []) {
  if (!faixas.length) {
    return { erro: 'Adicione pelo menos um horário de funcionamento.' };
  }

  const porDia = new Map();

  for (let i = 0; i < faixas.length; i++) {
    const faixa = faixas[i];
    const numero = i + 1;
    const abertura = formatarHora(faixa.horaAbertura);
    const fechamento = formatarHora(faixa.horaFechamento);

    if (!faixa.dias.length) {
      return { erro: `Selecione pelo menos um dia da semana no horário ${numero}.` };
    }

    const inicioMin = paraMinutos(abertura);
    const fimMin = paraMinutos(fechamento);

    if (inicioMin === null || fimMin === null) {
      return { erro: `Informe o horário de início e fim no horário ${numero}.` };
    }

    if (inicioMin >= fimMin) {
      return {
        erro: `No horário ${numero} (${abertura} às ${fechamento}), o horário inicial deve ser menor que o final.`,
      };
    }

    for (const codigoDia of faixa.dias) {
      if (!porDia.has(codigoDia)) porDia.set(codigoDia, []);
      porDia.get(codigoDia).push({ abertura, fechamento, inicioMin, fimMin });
    }
  }

  const horariosExpandidos = [];

  for (const dia of DIAS_SEMANA) {
    const intervalos = porDia.get(dia.codigo);
    if (!intervalos) continue;

    intervalos.sort((a, b) => a.inicioMin - b.inicioMin);

    for (let i = 0; i < intervalos.length - 1; i++) {
      if (intervalos[i].fimMin > intervalos[i + 1].inicioMin) {
        return {
          erro: `${dia.nome} possui horários sobrepostos (${intervalos[i].abertura}–${intervalos[i].fechamento} e ${intervalos[i + 1].abertura}–${intervalos[i + 1].fechamento}).`,
        };
      }
    }

    for (const intervalo of intervalos) {
      horariosExpandidos.push({
        diaSemana: dia.codigo,
        horaAbertura: intervalo.abertura,
        horaFechamento: intervalo.fechamento,
      });
    }
  }

  horariosExpandidos.sort(
    (a, b) =>
      ORDEM_DIAS[a.diaSemana] - ORDEM_DIAS[b.diaSemana] ||
      a.horaAbertura.localeCompare(b.horaAbertura)
  );

  return { erro: '', horariosFuncionamento: horariosExpandidos };
}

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
      atuais.length <= 1 ? atuais : atuais.filter((faixa) => faixa.id !== faixaId)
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
