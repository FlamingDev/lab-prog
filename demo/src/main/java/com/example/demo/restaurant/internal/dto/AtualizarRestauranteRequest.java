package com.example.demo.restaurant.internal.dto;

import com.example.demo.common.HorarioFuncionamentoValido;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record AtualizarRestauranteRequest(

        @NotBlank(message = "O nome do restaurante é obrigatório")
        @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres")
        String nome,

        @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres")
        String descricao,

        @NotBlank(message = "O telefone é obrigatório")
        @Pattern(regexp = "^\\d{10,11}$", message = "O telefone deve conter 10 ou 11 dígitos numéricos")
        String telefone,

        @PositiveOrZero(message = "O valor mínimo do pedido não pode ser negativo")
        BigDecimal valorMinimoPedido,

        @NotNull(message = "O endereço é obrigatório")
        @Valid
        CriarRestauranteRequest.EnderecoRequestDto endereco,

        @HorarioFuncionamentoValido
        List<@Valid ItemHorarioFuncionamentoDto> horariosFuncionamento
) {
}
