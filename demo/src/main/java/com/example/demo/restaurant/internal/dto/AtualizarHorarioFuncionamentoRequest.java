package com.example.demo.restaurant.internal.dto;

import com.example.demo.common.HorarioFuncionamentoValido;
import com.example.demo.common.IntervaloHorario;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import com.example.demo.common.PossuiHorariosFuncionamento;
import com.example.demo.restaurant.internal.entity.HorarioFuncionamentoEntity;
import com.example.demo.restaurant.internal.entity.RestauranteEntity;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

@HorarioFuncionamentoValido
public record AtualizarHorarioFuncionamentoRequest(

        @NotEmpty(message = "A lista de horários de funcionamento não pode ser vazia")
        List<@Valid ItemHorarioFuncionamentoDto> horarios
) implements PossuiHorariosFuncionamento {

}
