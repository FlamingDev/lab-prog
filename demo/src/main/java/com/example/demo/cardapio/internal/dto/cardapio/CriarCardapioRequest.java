package com.example.demo.cardapio.internal.dto.cardapio;

import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.cardapio.internal.entity.HorarioCardapioEntity;
import com.example.demo.common.HorarioFuncionamentoValido;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record CriarCardapioRequest(
        @NotBlank(message = "O nome do cardápio é obrigatório")
        @Size(max = 100, message = "O nome do cardápio deve ter no máximo 100 caracteres")
        String nome,

        String descricao,

        Boolean ativo,

        @HorarioFuncionamentoValido
        List<@Valid ItemHorarioFuncionamentoDto> horariosFuncionamento
) {

    public CardapioEntity toEntity(UUID restauranteId) {
        CardapioEntity cardapio = new CardapioEntity(
                restauranteId,
                this.nome,
                this.descricao,
                this.ativo
        );
        if (this.horariosFuncionamento != null && !this.horariosFuncionamento.isEmpty()) {
            List<HorarioCardapioEntity> horarios = this.horariosFuncionamento.stream()
                    .map(h -> new HorarioCardapioEntity(
                            cardapio,
                            h.diaSemana(),
                            h.horaAbertura(),
                            h.horaFechamento()
                    ))
                    .toList();
            cardapio.atualizarHorarios(horarios);
        }
        return cardapio;
    }
}
