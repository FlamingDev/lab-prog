package com.example.demo.common;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.DayOfWeek;
import java.time.LocalTime;

/**
 * DTO compartilhado de resposta para uma faixa de horário semanal.
 */
public record HorarioFuncionamentoResponseDto(
        DayOfWeek diaSemana,
        @JsonFormat(pattern = "HH:mm")
        LocalTime horaAbertura,
        @JsonFormat(pattern = "HH:mm")
        LocalTime horaFechamento
) {
}
