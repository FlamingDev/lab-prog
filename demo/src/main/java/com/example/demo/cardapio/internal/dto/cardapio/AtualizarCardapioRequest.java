package com.example.demo.cardapio.internal.dto.cardapio;

import com.example.demo.common.HorarioFuncionamentoValido;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AtualizarCardapioRequest(
        @Size(max = 100, message = "O nome do cardápio deve ter no máximo 100 caracteres")
        String nome,

        String descricao,

        @Size(max = 500, message = "O caminho do banner deve ter no máximo 500 caracteres")
        String bannerUrl,
        Boolean ativo,

        @HorarioFuncionamentoValido
        List<@Valid ItemHorarioFuncionamentoDto> horariosFuncionamento
) {
    public AtualizarCardapioRequest(String nome, String descricao, String bannerUrl, Boolean ativo) {
        this(nome, descricao, bannerUrl, ativo, null);
    }

    public AtualizarCardapioRequest(String nome, String descricao, Boolean ativo) {
        this(nome, descricao, null, ativo);
    }
}
