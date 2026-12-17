package com.example.demo.cardapio;

import com.example.demo.cardapio.internal.repository.ItemCardapioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CardapioApi {
    private final ItemCardapioRepository itemCardapioRepository;

    public boolean produtoEstaAssociadoComItemCardapio(UUID produtoId) {
        return itemCardapioRepository.existsByProdutoId(produtoId);
    }
}
