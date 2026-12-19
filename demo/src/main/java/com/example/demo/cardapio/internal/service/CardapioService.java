package com.example.demo.cardapio.internal.service;

import com.example.demo.cardapio.internal.dto.cardapio.AtualizarCardapioRequest;
import com.example.demo.cardapio.internal.dto.cardapio.CriarCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.cardapio.internal.entity.CategoriaEntity;
import com.example.demo.cardapio.internal.entity.HorarioCardapioEntity;
import com.example.demo.cardapio.internal.exception.CardapioJaCadastradoException;
import com.example.demo.cardapio.internal.exception.CardapioNaoEncontradoException;
import com.example.demo.cardapio.internal.exception.CategoriaJaCadastradaException;
import com.example.demo.cardapio.internal.exception.CategoriaNaoEncontradaException;
import com.example.demo.cardapio.internal.repository.CardapioCategoriaRepository;
import com.example.demo.cardapio.internal.repository.CardapioRepository;
import com.example.demo.common.HorarioFuncionamentoValidator;
import com.example.demo.common.ImageStorageService;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import com.example.demo.restaurant.RestaurantApi;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CardapioService {

    private final CardapioRepository cardapioRepository;
    private final CardapioCategoriaRepository cardapioCategoriaRepository;
    private final RestaurantApi restaurantApi;
    private final ImageStorageService storageService;


    /*@Transactional(readOnly = true)
    public List<CardapioEntity> listarCardapiosParaCliente(UUID restauranteId) {
        LocalDateTime dataHoraAtual = LocalDateTime.now();
        validarRestauranteExistente(restauranteId);
        // encontra cardapios ativos
        List<CardapioEntity> cardapios = cardapioRepository.findAllByRestauranteIdAndAtivoTrue(restauranteId)
                .stream()
                .filter(cardapio -> estaNoHorario(cardapio, dataHoraAtual))
                .toList();
        // filtra categorias ativas
        cardapios.forEach(cardapio ->
                cardapio.getCategorias().removeIf(cc -> !Boolean.TRUE.equals(cc.getAtivo()))
        );
        return cardapios;
    }*/

    /*@Transactional(readOnly = true)
    public CardapioEntity buscarCardapioParaCliente(UUID restauranteId, UUID cardapioId) {
        return buscarCardapioParaCliente(restauranteId, cardapioId, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public CardapioEntity buscarCardapioParaCliente(UUID restauranteId, UUID cardapioId, LocalDateTime dataHoraAtual) {
        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);
        if (!Boolean.TRUE.equals(cardapio.getAtivo()) || !estaNoHorario(cardapio, dataHoraAtual)) {
            throw new CardapioNaoEncontradoException("Este cardápio não está disponível no momento.");
        }
        cardapio.getCategorias().removeIf(cc -> !Boolean.TRUE.equals(cc.getAtivo()));
        return cardapio;
    }*/

    /**
     * Lista todos os cardápios do restaurante (ativos e inativos) com todas as suas categorias vinculadas.
     */
    @Transactional(readOnly = true)
    public List<CardapioEntity> obterTodos(UUID restauranteId) {
        validarRestauranteExistente(restauranteId);
        return cardapioRepository.findAllByRestauranteId(restauranteId);
    }

    /**
     * Cria um novo cardápio (podendo nascer vazio e com horários de funcionamento).
     */
    @Transactional
    public CardapioEntity criarCardapio(
            UUID restauranteId, CriarCardapioRequest request, MultipartFile banner
    ) throws IOException {
        validarRestauranteExistente(restauranteId);

        if (request == null) {
            throw new IllegalArgumentException("Os dados do cardápio são obrigatórios.");
        }

        validarHorariosSeInformados(request.horariosFuncionamento());

        if (cardapioRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, request.nome())) {
            throw new CardapioJaCadastradoException("Já existe um cardápio cadastrado com esse nome neste restaurante.");
        }

        CardapioEntity novoCardapio = request.toEntity(restauranteId);
        if (banner != null)
            novoCardapio.setBannerUri(storageService.armazenar(banner, ImageStorageService.TipoImagem.BANNER_CARDAPIO));

        return cardapioRepository.save(novoCardapio);
    }

    /**
     * Atualiza dados básicos do cardápio (nome, descrição, banner) e, quando informado, seus horários de funcionamento.
     * Caso horariosFuncionamento seja enviado como lista vazia, remove as restrições de horário do cardápio.
     */
    @Transactional
    public CardapioEntity atualizarCardapio(
            UUID restauranteId,
            UUID cardapioId,
            AtualizarCardapioRequest request,
            MultipartFile banner
    ) throws IOException {
        if (request == null) {
            throw new IllegalArgumentException("Os dados para atualização do cardápio são obrigatórios.");
        }

        validarHorariosSeInformados(request.horariosFuncionamento());

        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);

        if (request.nome() != null && !request.nome().isBlank()) {
            boolean mudouNome = !cardapio.getNome().equalsIgnoreCase(request.nome());
            if (mudouNome && cardapioRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, request.nome())) {
                throw new CardapioJaCadastradoException("Já existe um cardápio cadastrado com esse nome neste restaurante.");
            }
            cardapio.setNome(request.nome());
        }

        if (request.descricao() != null) {
            cardapio.setDescricao(request.descricao());
        }

        if (request.bannerUrl() != null) {
            cardapio.setBannerUri(request.bannerUrl());
        }

        if (request.horariosFuncionamento() != null) {
            List<HorarioCardapioEntity> novosHorarios = request.horariosFuncionamento().stream()
                    .map(item -> new HorarioCardapioEntity(
                            cardapio,
                            item.diaSemana(),
                            item.horaAbertura(),
                            item.horaFechamento()
                    ))
                    .toList();
            cardapio.atualizarHorarios(novosHorarios);
        }

        if (request.ativo() != null) {
            cardapio.setAtivo(request.ativo());
        }

        if (banner != null && !banner.isEmpty())
            cardapio.setBannerUri(storageService.armazenar(banner, ImageStorageService.TipoImagem.BANNER_RESTAURANTE));

        return cardapio;
    }

    /**
     * [GERENCIAMENTO - ADMIN]
     * Ativa um cardápio do restaurante.
     */
    @Transactional
    public CardapioEntity ativarCardapio(UUID restauranteId, UUID cardapioId) {
        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);
        cardapio.ativar();
        return cardapio;
    }

    /**
     * [GERENCIAMENTO - ADMIN]
     * Desativa um cardápio do restaurante.
     */
    @Transactional
    public CardapioEntity desativarCardapio(UUID restauranteId, UUID cardapioId) {
        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);
        cardapio.desativar();
        return cardapio;
    }

    /**
     * [GERENCIAMENTO - ADMIN]
     * Vincula uma categoria existente do restaurante a um cardápio.
     */
    @Transactional
    public CardapioCategoriaEntity adicionarCategoriaAoCardapio(
            UUID restauranteId,
            UUID cardapioId,
            CategoriaEntity categoria
    ) {
        if (categoria == null) {
            throw new IllegalArgumentException("Os dados da categoria são obrigatórios.");
        }

        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);

        if (cardapioCategoriaRepository.existsByCardapioIdAndCategoriaId(cardapioId, categoria.getId())) {
            throw new CategoriaJaCadastradaException("Esta categoria já está vinculada a este cardápio.");
        }

        CardapioCategoriaEntity novoVinculo = new CardapioCategoriaEntity(cardapio, categoria);
        cardapio.adicionarCategoria(novoVinculo);

        return cardapioCategoriaRepository.save(novoVinculo);
    }

    /*@Transactional
    public CardapioCategoriaEntity atualizarCategoriaNoCardapio(
            UUID restauranteId,
            UUID cardapioId,
            UUID categoriaId,
            AtualizarExibicaoCategoriasRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException("Os dados para atualização da categoria no cardápio são obrigatórios.");
        }

        CardapioCategoriaEntity vinculo = consultaVinculoSeValido(restauranteId, cardapioId, categoriaId);

        if (request.prioridadeExibicao() != null) {
            vinculo.setPrioridadeExibicao(request.prioridadeExibicao());
        }

        if (request.ativo() != null) {
            vinculo.setAtivo(request.ativo());
        }

        return vinculo;
    }*/

    /**
     * [GERENCIAMENTO - ADMIN]
     * Ativa uma categoria específica dentro de um cardápio.
     */
    @Transactional
    public void ativarCategoriaNoCardapio(UUID restauranteId, UUID cardapioId, UUID categoriaId) {
        CardapioCategoriaEntity vinculo = consultaVinculoSeValido(restauranteId, cardapioId, categoriaId);
        vinculo.ativar();
    }

    /**
     * [GERENCIAMENTO - ADMIN]
     * Desativa uma categoria específica dentro de um cardápio.
     */
    @Transactional
    public void desativarCategoriaNoCardapio(UUID restauranteId, UUID cardapioId, UUID categoriaId) {
        CardapioCategoriaEntity vinculo = consultaVinculoSeValido(restauranteId, cardapioId, categoriaId);
        vinculo.desativar();
    }

    /**
     * [GERENCIAMENTO - ADMIN]
     * Desvincula uma categoria de um cardápio (mantendo a categoria pura cadastrada no restaurante).
     */
    @Transactional
    public void removerCategoriaDoCardapio(UUID restauranteId, UUID cardapioId, UUID categoriaId) {
        CardapioEntity cardapio = consultaCardapioSeValido(restauranteId, cardapioId);
        CardapioCategoriaEntity vinculo = consultaVinculoSeValido(restauranteId, cardapioId, categoriaId);
        cardapio.removerCategoria(vinculo);
    }

    // ------------------------------ MÉTODOS PRIVADOS/AUXILIARES -----------------------------------

    public boolean estaNoHorario(CardapioEntity cardapio, LocalDateTime dataHoraAtual) {
        if (cardapio.getHorariosFuncionamento() == null || cardapio.getHorariosFuncionamento().isEmpty()) {
            return true;
        }

        DayOfWeek diaAtual = dataHoraAtual.getDayOfWeek();
        LocalTime horaAtual = dataHoraAtual.toLocalTime();

        return cardapio.getHorariosFuncionamento().stream()
                .anyMatch(horario -> horario.getDiaSemana() == diaAtual
                        && !horaAtual.isBefore(horario.getHoraAbertura())
                        && horaAtual.isBefore(horario.getHoraFechamento()));
    }


    private void validarHorariosSeInformados(List<ItemHorarioFuncionamentoDto> horarios) {
        if (horarios != null && !HorarioFuncionamentoValidator.validarLista(horarios)) {
            throw new IllegalArgumentException("Horários de funcionamento do cardápio são inválidos ou possuem sobreposição.");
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

    /**
     * Valida se o restaurante existe e o cardapio pertence a ele.
     */
    public CardapioEntity consultaCardapioSeValido(UUID restauranteId, UUID cardapioId) {
        validarRestauranteExistente(restauranteId);
        if (cardapioId == null) {
            throw new IllegalArgumentException("Cardápio não pode ser nulo.");
        }

        return cardapioRepository.findByIdAndRestauranteId(cardapioId, restauranteId)
                .orElseThrow(() -> new CardapioNaoEncontradoException(
                        "Não foi encontrado um cardápio com esse id neste restaurante."
                ));
    }

    public CardapioCategoriaEntity consultaVinculoSeValido(UUID restauranteId, UUID cardapioId, UUID categoriaId) {
        consultaCardapioSeValido(restauranteId, cardapioId);
        if (categoriaId == null) {
            throw new IllegalArgumentException("Categoria não pode ser nula.");
        }

        return cardapioCategoriaRepository.findByCardapioIdAndCategoriaId(cardapioId, categoriaId)
                .orElseThrow(() -> new CategoriaNaoEncontradaException(
                        "Não foi encontrada uma categoria vinculada com esse id neste cardápio."
                ));
    }
}
