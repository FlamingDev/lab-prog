package com.example.demo.cardapio.internal.service;

import com.example.demo.cardapio.internal.dto.categoria.AtualizarCategoriaCardapioRequest;
import com.example.demo.cardapio.internal.dto.categoria.AtualizarExibicaoCategoriasRequest;
import com.example.demo.cardapio.internal.dto.categoria.CriarCategoriaCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.entity.CategoriaEntity;
import com.example.demo.cardapio.internal.exception.*;
import com.example.demo.cardapio.internal.repository.CardapioCategoriaRepository;
import com.example.demo.cardapio.internal.repository.CategoriaRepository;
import com.example.demo.restaurant.RestaurantApi;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.function.Function;
import java.util.stream.Collectors;

import java.util.HashSet;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoriaCardapioService {

    private final CategoriaRepository categoriaRepository;
    private final CardapioCategoriaRepository cardapioCategoriaRepository;
    private final RestaurantApi restaurantApi;
    private final CardapioService cardapioService;

    @Transactional
    public CardapioCategoriaEntity criarCategoriaCardapio(
            UUID restauranteId,
            UUID cardapioId,
            CriarCategoriaCardapioRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException("Os dados da categoria são obrigatórios.");
        }

        var nomeLimpo = request.nome().trim();
        if (categoriaRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, nomeLimpo)) {
            throw new CategoriaJaCadastradaException("Já existe uma categoria com esse nome neste restaurante.");
        }

        CategoriaEntity novaCategoria = new CategoriaEntity(restauranteId, nomeLimpo, request.descricao());
        var saved = categoriaRepository.save(novaCategoria);

        return cardapioService.adicionarCategoriaAoCardapio(restauranteId, cardapioId, saved);
    }

    public void atualizarExibicaoCategoria(
            UUID restauranteId,
            UUID categoriaCardapioId,
            Integer posicao
    ) {
        if (posicao < 0){
            throw new PosicaoException("A posição da categoria no cardapio não pode ser negativa");
        }

        var categoriaCardapio = consultaCategoriaCardapioSeValida(restauranteId, categoriaCardapioId);
        categoriaCardapio.setPrioridadeExibicao(posicao);
    }

    private CardapioCategoriaEntity consultaCategoriaCardapioSeValida(
            UUID restauranteId, UUID categoriaCardapioId
    ) {
        validarRestauranteExistente(restauranteId);
        if (categoriaCardapioId == null){
            throw new IllegalArgumentException("CategoriaCardapio não pode ser nula");
        }

        var categoriaCardapioOpt = cardapioCategoriaRepository.findById(categoriaCardapioId);
        if (categoriaCardapioOpt.isEmpty()){
            throw new CategoriaCardapioNaoEncontradaException("Não foi encontrada uma CategoriaCardapio com esse ID.");
        }

        var categoriaCardapio = categoriaCardapioOpt.get();

        if (!categoriaCardapio.getCardapio().getRestauranteId().equals(restauranteId)){
            throw new TenantException("O cardapio não pertence ao restaurante informado.");
        }
        return categoriaCardapio;
    }

    @Transactional
    public void atualizarExibicaoCategorias(
            UUID restauranteId,
            AtualizarExibicaoCategoriasRequest request
    ) {
        validarRestauranteExistente(restauranteId);

        var categorias = request.categorias();

        // Verifica IDs duplicados
        var ids = categorias.stream()
                .map(AtualizarExibicaoCategoriasRequest.CategoriaPrioridadeRequest::categoriaCardapioId)
                .toList();

        if (new HashSet<>(ids).size() != ids.size()) {
            throw new IllegalArgumentException("A lista contém categorias duplicadas.");
        }

        // Busca todas as associações de uma vez
        var entidades = cardapioCategoriaRepository.findAllById(ids);

        // Falha se alguma das associações não existe no banco
        if (entidades.size() != ids.size()) {
            throw new CategoriaCardapioNaoEncontradaException(
                    "Uma ou mais categorias informadas não foram encontradas."
            );
        }

        // Valida e atualiza cada associação
        var entidadesPorId = entidades.stream()
                .collect(Collectors.toMap(
                        CardapioCategoriaEntity::getId,
                        Function.identity()
                ));

        for (var categoria : categorias) {
            var entidade = entidadesPorId.get(
                    categoria.categoriaCardapioId()
            );

            if (!entidade.getCardapio().getRestauranteId().equals(restauranteId)) {
                throw new TenantException(
                        "Uma ou mais categorias não pertencem ao restaurante informado."
                );
            }
            if (entidade.getPrioridadeExibicao().compareTo(categoria.prioridadeExibicao()) != 0)
                entidade.setPrioridadeExibicao(
                        categoria.prioridadeExibicao()
                );
        }
    }

    @Transactional
    public CardapioCategoriaEntity atualizarCategoriaCardapio(
            UUID restauranteId,
            UUID categoriaCardapioId,
            AtualizarCategoriaCardapioRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException("Os dados para atualização da categoria são obrigatórios.");
        }

        CardapioCategoriaEntity categoriaCardapio = consultaCategoriaCardapioSeValida(restauranteId, categoriaCardapioId);
        CategoriaEntity categoria = categoriaCardapio.getCategoria();

        String nomeLimpo = request.nome().trim();
        boolean mudouNome = !categoria.getNome().equalsIgnoreCase(nomeLimpo);
        if (mudouNome && categoriaRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, nomeLimpo)) {
            throw new CategoriaJaCadastradaException("Já existe uma categoria com esse nome neste restaurante.");
        }

        categoria.setNome(nomeLimpo);
        categoria.setDescricao(request.descricao());

        return categoriaCardapio;
    }

    @Transactional
    public CardapioCategoriaEntity alterarStatusAtivoCategoria(
            UUID restauranteId,
            UUID categoriaCardapioId,
            boolean ativo
    ) {
        CardapioCategoriaEntity categoriaCardapio = consultaCategoriaCardapioSeValida(restauranteId, categoriaCardapioId);
        if (ativo) {
            categoriaCardapio.ativar();
        } else {
            categoriaCardapio.desativar();
        }

        if (categoriaCardapio.getItensCardapio() != null) {
            categoriaCardapio.getItensCardapio().forEach(item -> item.setDisponivel(ativo));
        }

        return categoriaCardapio;
    }

    @Transactional
    public void deletarCategoria(UUID restauranteId, UUID categoriaCardapioId) {
        CardapioCategoriaEntity categoriaCardapio =
                consultaCategoriaCardapioSeValida(restauranteId, categoriaCardapioId);

        cardapioCategoriaRepository.delete(categoriaCardapio);

        if (!cardapioCategoriaRepository.existsByCategoriaId(categoriaCardapio.getCategoria().getId())) {
            categoriaRepository.delete(categoriaCardapio.getCategoria());
        }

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
