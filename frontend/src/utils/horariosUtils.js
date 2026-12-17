export const DIAS_SEMANA = [
  { codigo: 'SUNDAY', sigla: 'D', nome: 'Domingo' },
  { codigo: 'MONDAY', sigla: 'S', nome: 'Segunda-feira' },
  { codigo: 'TUESDAY', sigla: 'T', nome: 'Terça-feira' },
  { codigo: 'WEDNESDAY', sigla: 'Q', nome: 'Quarta-feira' },
  { codigo: 'THURSDAY', sigla: 'Q', nome: 'Quinta-feira' },
  { codigo: 'FRIDAY', sigla: 'S', nome: 'Sexta-feira' },
  { codigo: 'SATURDAY', sigla: 'S', nome: 'Sábado' },
];

/** Ordem de Segunda a Domingo usada na visualização detalhada por dia */
export const DIAS_SEMANA_SEG_A_DOM = [
  ...DIAS_SEMANA.slice(1),
  DIAS_SEMANA[0],
];

const MAPA_DIAS = DIAS_SEMANA.reduce((acc, dia, idx) => {
  acc[dia.codigo] = { ...dia, ordem: idx };
  return acc;
}, {});

export function gerarIdHorario(prefixo = 'hor') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefixo}-${crypto.randomUUID()}`;
  }
  return `${prefixo}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatarHoraCurta(valor) {
  return valor ? String(valor).slice(0, 5) : '';
}

export function converterHoraParaMinutos(hora) {
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * Núcleo único de validação e ordenação de uma lista plana de horários
 * [{ diaSemana, horaAbertura, horaFechamento, rotuloContexto? }].
 * Reaproveitado tanto pelo SeletorHorariosFuncionamento quanto pela PaginaHorariosFuncionamento.
 */
export function validarListaPlanaDeHorarios(
  itens = [],
  { exigirAoMenosUm = true } = {}
) {
  const erros = [];
  const porDia = new Map();

  for (const item of itens) {
    const infoDia = MAPA_DIAS[item.diaSemana];
    if (!infoDia) continue;

    const inicio = formatarHoraCurta(item.horaAbertura);
    const fim = formatarHoraCurta(item.horaFechamento);
    const rotulo = item.rotuloContexto || infoDia.nome;

    if (!inicio || !fim) {
      erros.push(`${rotulo}: informe tanto o horário de início quanto o de fim.`);
      continue;
    }

    const inicioMin = converterHoraParaMinutos(inicio);
    const fimMin = converterHoraParaMinutos(fim);

    if (inicioMin === null || fimMin === null) {
      erros.push(`${rotulo}: informe horários em formato válido.`);
      continue;
    }

    if (inicioMin === fimMin) {
      erros.push(
        `${rotulo} (${inicio} às ${fim}): o horário de início e fim não podem ser iguais.`
      );
      continue;
    }

    if (inicioMin > fimMin) {
      erros.push(
        `${rotulo} (${inicio} às ${fim}): o horário inicial deve ser menor que o final (para turnos após meia-noite, divida entre os dias).`
      );
      continue;
    }

    if (!porDia.has(infoDia.codigo)) porDia.set(infoDia.codigo, []);
    porDia.get(infoDia.codigo).push({ inicio, fim, inicioMin, fimMin });
  }

  const horariosFuncionamento = [];

  for (const dia of DIAS_SEMANA) {
    const intervalos = porDia.get(dia.codigo);
    if (!intervalos) continue;

    intervalos.sort(
      (a, b) => a.inicioMin - b.inicioMin || a.fimMin - b.fimMin
    );

    for (let i = 0; i < intervalos.length - 1; i++) {
      const atual = intervalos[i];
      const proximo = intervalos[i + 1];

      if (
        atual.inicioMin === proximo.inicioMin &&
        atual.fimMin === proximo.fimMin
      ) {
        erros.push(
          `${dia.nome}: há horários duplicados (${atual.inicio} às ${atual.fim}).`
        );
      } else if (atual.fimMin > proximo.inicioMin) {
        erros.push(
          `${dia.nome}: os horários ${atual.inicio}–${atual.fim} e ${proximo.inicio}–${proximo.fim} estão sobrepostos.`
        );
      }
    }

    for (const intervalo of intervalos) {
      horariosFuncionamento.push({
        diaSemana: dia.codigo,
        horaAbertura: intervalo.inicio,
        horaFechamento: intervalo.fim,
      });
    }
  }

  if (
    exigirAoMenosUm &&
    horariosFuncionamento.length === 0 &&
    erros.length === 0
  ) {
    erros.push(
      'Cadastre ao menos um horário de funcionamento em algum dia da semana.'
    );
  }

  horariosFuncionamento.sort(
    (a, b) =>
      MAPA_DIAS[a.diaSemana].ordem - MAPA_DIAS[b.diaSemana].ordem ||
      a.horaAbertura.localeCompare(b.horaAbertura)
  );

  return {
    erros,
    erro: erros[0] || '',
    horariosFuncionamento,
  };
}

// ============================================================================
// Conversores para o formato compacto de FAIXAS (SeletorHorariosFuncionamento)
// ============================================================================

export function criarFaixaHorarioPadrao() {
  return {
    id: gerarIdHorario('faixa'),
    dias: [],
    horaAbertura: '00:00',
    horaFechamento: '23:59',
  };
}

export function agruparHorariosEmFaixas(horarios = []) {
  if (!horarios.length) return [criarFaixaHorarioPadrao()];

  const mapa = new Map();

  for (const item of horarios) {
    const abertura = formatarHoraCurta(item.horaAbertura);
    const fechamento = formatarHoraCurta(item.horaFechamento);
    const chave = `${abertura}|${fechamento}`;

    if (!mapa.has(chave)) {
      mapa.set(chave, {
        id: gerarIdHorario('faixa'),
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

export function validarEConverterFaixasParaBackend(
  faixas = [],
  { exigirAoMenosUm = true } = {}
) {
  if (!faixas.length) {
    return exigirAoMenosUm
      ? {
          erros: ['Adicione pelo menos um horário de funcionamento.'],
          erro: 'Adicione pelo menos um horário de funcionamento.',
          horariosFuncionamento: [],
        }
      : { erros: [], erro: '', horariosFuncionamento: [] };
  }

  // Se for opcional e todas as faixas estiverem sem nenhum dia marcado, retorna lista vazia válida
  const temAlgumDiaMarcado = faixas.some((f) => f.dias?.length > 0);
  if (!exigirAoMenosUm && !temAlgumDiaMarcado) {
    return { erros: [], erro: '', horariosFuncionamento: [] };
  }

  const itensPlanos = [];

  for (let i = 0; i < faixas.length; i++) {
    const faixa = faixas[i];
    const numero = i + 1;

    if (!faixa.dias?.length) {
      const msg = `Selecione pelo menos um dia da semana no horário ${numero}.`;
      return { erros: [msg], erro: msg, horariosFuncionamento: [] };
    }

    for (const codigoDia of faixa.dias) {
      itensPlanos.push({
        diaSemana: codigoDia,
        horaAbertura: faixa.horaAbertura,
        horaFechamento: faixa.horaFechamento,
        rotuloContexto: `Horário ${numero}`,
      });
    }
  }

  return validarListaPlanaDeHorarios(itensPlanos, { exigirAoMenosUm });
}

// ============================================================================
// Conversores para o formato detalhado POR DIA (PaginaHorariosFuncionamento)
// ============================================================================

export function agruparHorariosPorDia(listaHorarios = []) {
  const mapa = DIAS_SEMANA_SEG_A_DOM.reduce((acc, dia) => {
    acc[dia.codigo] = [];
    return acc;
  }, {});

  for (const item of listaHorarios) {
    if (!mapa[item.diaSemana]) continue;
    mapa[item.diaSemana].push({
      id: gerarIdHorario('turno'),
      horaAbertura: formatarHoraCurta(item.horaAbertura),
      horaFechamento: formatarHoraCurta(item.horaFechamento),
    });
  }

  for (const dia of DIAS_SEMANA_SEG_A_DOM) {
    mapa[dia.codigo].sort((a, b) =>
      a.horaAbertura.localeCompare(b.horaAbertura)
    );
  }

  return mapa;
}

export function validarEConverterHorariosPorDia(horariosPorDia = {}) {
  const itensPlanos = [];

  for (const dia of DIAS_SEMANA_SEG_A_DOM) {
    const turnos = horariosPorDia[dia.codigo] || [];
    turnos.forEach((turno, idx) => {
      itensPlanos.push({
        diaSemana: dia.codigo,
        horaAbertura: turno.horaAbertura,
        horaFechamento: turno.horaFechamento,
        rotuloContexto: `${dia.nome} (turno ${idx + 1})`,
      });
    });
  }

  return validarListaPlanaDeHorarios(itensPlanos, { exigirAoMenosUm: true });
}
