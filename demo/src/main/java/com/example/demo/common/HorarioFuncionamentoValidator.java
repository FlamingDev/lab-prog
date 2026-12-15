package com.example.demo.common;

import java.util.Comparator;
import java.util.List;

/**
 * Regra pura e compartilhada de validação de faixas de horário semanais.
 */
public final class HorarioFuncionamentoValidator {

    private HorarioFuncionamentoValidator() {
    }

    public static boolean validarLista(List<? extends IntervaloHorario> horarios) {
        if (horarios == null || horarios.isEmpty()) {
            return true;
        }

        if (horarios.stream().anyMatch(item ->
                item == null
                        || item.diaSemana() == null
                        || item.horaAbertura() == null
                        || item.horaFechamento() == null
        )) {
            return false;
        }

        boolean horariosDiferentesNaoAtravessandoMadrugada = horarios.stream()
                .allMatch(item -> item.horaAbertura().isBefore(item.horaFechamento()));

        if (!horariosDiferentesNaoAtravessandoMadrugada) {
            return false;
        }

        List<? extends IntervaloHorario> ordenados = horarios.stream()
                .sorted(Comparator.comparing(IntervaloHorario::diaSemana)
                        .thenComparing(IntervaloHorario::horaAbertura))
                .toList();

        for (int i = 0; i < ordenados.size() - 1; i++) {
            IntervaloHorario atual = ordenados.get(i);
            IntervaloHorario proximo = ordenados.get(i + 1);
            if (atual.diaSemana() == proximo.diaSemana()
                    && atual.horaFechamento().isAfter(proximo.horaAbertura())) {
                return false;
            }
        }

        return true;
    }
}
