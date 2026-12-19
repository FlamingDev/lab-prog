package com.example.demo.cardapio;

import com.example.demo.cardapio.internal.repository.ItemCardapioRepository;
import com.example.demo.common.VerificadorCardapioRestaurante;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CardapioApi implements VerificadorCardapioRestaurante {
    private final ItemCardapioRepository itemCardapioRepository;

    public boolean produtoEstaAssociadoComItemCardapio(UUID produtoId) {
        return itemCardapioRepository.existsByProdutoId(produtoId);
    }

    @Override
    public boolean restaurantePossuiCardapioComItem(UUID restauranteId) {
        return itemCardapioRepository.existeItemCadastradoNoRestaurante(restauranteId);
    }
}
