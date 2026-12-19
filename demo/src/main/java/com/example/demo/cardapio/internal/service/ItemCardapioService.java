package com.example.demo.cardapio.internal.service;

import com.example.demo.cardapio.internal.dto.item.AtualizarItemCardapioRequest;
import com.example.demo.cardapio.internal.dto.item.CriarItemCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;
import com.example.demo.cardapio.internal.exception.CategoriaCardapioNaoEncontradaException;
import com.example.demo.cardapio.internal.exception.ItemCardapioNaoEncontradoException;
import com.example.demo.cardapio.internal.repository.CardapioCategoriaRepository;
import com.example.demo.cardapio.internal.repository.ItemCardapioRepository;
import com.example.demo.common.ImageStorageService;
import com.example.demo.estoque.EstoqueApi;
import com.example.demo.estoque.internal.exception.ProdutoNaoEncontradoException;
import com.example.demo.restaurant.RestaurantApi;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ItemCardapioService {
    private final ItemCardapioRepository itemCardapioRepository;
    private final CardapioCategoriaRepository cardapioCategoriaRepository;
    private final RestaurantApi restaurantApi;
    private final EstoqueApi estoqueApi;
    private final ImageStorageService imageStorageService;

    @Transactional
    public ItemCardapioEntity criar(
            UUID restauranteId,
            UUID cardapioCategoriaId,
            CriarItemCardapioRequest request,
            MultipartFile imagem
    ) throws IOException {
        var cardapioCategoria = buscarCategoriaSeValida(cardapioCategoriaId, restauranteId);

        if (!estoqueApi.produtoPertenceAoRestaurante(request.produtoId(), restauranteId)) {
            throw new ProdutoNaoEncontradoException(
                    "Produto não encontrado para este restaurante"
            );
        }

        // 3. Salva a imagem (se enviada) e cria o item
        String imagemUri = (imagem != null && !imagem.isEmpty())
                ? imageStorageService.armazenar(imagem, ImageStorageService.TipoImagem.ITEM_CARDAPIO_IMAGEM)
                : null;

        ItemCardapioEntity item = CriarItemCardapioRequest.toEntity(request);
        item.setCardapioCategoria(cardapioCategoria);
        item.setImagemUrl(imagemUri);
        return itemCardapioRepository.save(item);
    }

    @Transactional
    public ItemCardapioEntity atualizar(
            UUID restauranteId,
            UUID cardapioCategoriaId,
            UUID itemId,
            AtualizarItemCardapioRequest request,
            MultipartFile imagem
    ) throws IOException {
        validarRestauranteExistente(restauranteId);
        buscarCategoriaSeValida(cardapioCategoriaId, restauranteId);

        ItemCardapioEntity item = buscarItemSeValido(itemId, cardapioCategoriaId);

        if (!estoqueApi.produtoPertenceAoRestaurante(request.produtoId(), restauranteId)) {
            throw new ProdutoNaoEncontradoException(
                    "Produto não encontrado para este restaurante"
            );
        }

        item.setProdutoId(request.produtoId());
        item.setNomeComercial(request.nomeComercial().trim());
        item.setDescricao(request.descricao().trim());
        item.setPreco(request.preco());
        item.setTempoPreparo(request.tempoPreparoMinutos());

        if (request.disponivel() != null) {
            item.setDisponivel(request.disponivel());
        }

        if (imagem != null && !imagem.isEmpty()) {
            String novaImagemUri = imageStorageService.armazenar(
                    imagem,
                    ImageStorageService.TipoImagem.ITEM_CARDAPIO_IMAGEM
            );
            item.setImagemUrl(novaImagemUri);
        } else if (Boolean.TRUE.equals(request.removerImagem())) {
            item.setImagemUrl(null);
        }

        return itemCardapioRepository.save(item);
    }

    @Transactional
    public ItemCardapioEntity alterarDisponibilidade(
            UUID restauranteId,
            UUID cardapioCategoriaId,
            UUID itemId,
            boolean disponivel
    ) {
        validarRestauranteExistente(restauranteId);
        buscarCategoriaSeValida(cardapioCategoriaId, restauranteId);

        ItemCardapioEntity item = buscarItemSeValido(itemId, cardapioCategoriaId);
        item.setDisponivel(disponivel);

        return itemCardapioRepository.save(item);
    }

    @Transactional
    public void deletar(
            UUID restauranteId,
            UUID cardapioCategoriaId,
            UUID itemId
    ) {
        validarRestauranteExistente(restauranteId);
        CardapioCategoriaEntity cardapioCategoria = buscarCategoriaSeValida(cardapioCategoriaId, restauranteId);
        ItemCardapioEntity item = buscarItemSeValido(itemId, cardapioCategoriaId);

        if (cardapioCategoria.getItensCardapio() != null) {
            cardapioCategoria.getItensCardapio().removeIf(existente -> item.getId().equals(existente.getId()));
        }
        itemCardapioRepository.delete(item);
    }

    private ItemCardapioEntity buscarItemSeValido(UUID itemId, UUID cardapioCategoriaId) {
        if (itemId == null) {
            throw new IllegalArgumentException("Item do cardápio não pode ser nulo.");
        }
        return itemCardapioRepository
                .findByIdAndCardapioCategoriaId(itemId, cardapioCategoriaId)
                .orElseThrow(() -> new ItemCardapioNaoEncontradoException(
                        "Item do cardápio não encontrado para esta categoria"
                ));
    }

    private CardapioCategoriaEntity buscarCategoriaSeValida(UUID cardapioCategoriaId, UUID restauranteId) {
        return cardapioCategoriaRepository
                .findByIdAndCardapioRestauranteId(cardapioCategoriaId, restauranteId)
                .orElseThrow(() -> new CategoriaCardapioNaoEncontradaException(
                        "Categoria do cardápio não encontrada para este restaurante"
                ));
    }

    private void validarRestauranteExistente(UUID restauranteId) {
        if (restauranteId == null) {
            throw new IllegalArgumentException("Restaurante não pode ser nulo.");
        }
        if (!Boolean.TRUE.equals(restaurantApi.existePorId(restauranteId))) {
            throw new EntityNotFoundException("Restaurante não encontrado.");
        }
    }
}
