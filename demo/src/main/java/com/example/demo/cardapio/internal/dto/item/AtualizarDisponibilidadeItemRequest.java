package com.example.demo.cardapio.internal.dto.item;

import jakarta.validation.constraints.NotNull;

public record AtualizarDisponibilidadeItemRequest(
        @NotNull(message = "A disponibilidade do item é obrigatória")
        Boolean disponivel
) {
}
