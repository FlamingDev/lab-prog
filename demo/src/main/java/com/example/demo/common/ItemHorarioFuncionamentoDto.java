package com.example.demo.common;

import com.example.demo.restaurant.internal.entity.HorarioFuncionamentoEntity;
import com.example.demo.restaurant.internal.entity.RestauranteEntity;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.time.LocalTime;

/**
 * DTO compartilhado para entrada de uma faixa de horário semanal (dia da semana + abertura + fechamento).
 */
public record ItemHorarioFuncionamentoDto(
        @NotNull(message = "O dia da semana é obrigatório")
        DayOfWeek diaSemana,

        @NotNull(message = "O horário de abertura é obrigatório")
        @JsonFormat(pattern = "HH:mm")
        LocalTime horaAbertura,

        @NotNull(message = "O horário de fechamento é obrigatório")
        @JsonFormat(pattern = "HH:mm")
        LocalTime horaFechamento
) implements IntervaloHorario {

    public HorarioFuncionamentoEntity toEntity(RestauranteEntity restaurante) {
        return new HorarioFuncionamentoEntity(restaurante, diaSemana, horaAbertura, horaFechamento);
    }
}
