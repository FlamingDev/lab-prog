package com.example.demo.cardapio.internal.service;

import com.example.demo.cardapio.internal.dto.cardapio.AtualizarCardapioRequest;
import com.example.demo.cardapio.internal.dto.categoria.AtualizarExibicaoCategoriasRequest;
import com.example.demo.cardapio.internal.dto.cardapio.CriarCardapioRequest;
import com.example.demo.cardapio.internal.dto.cardapio.CriarCardapioRequest.CategoriaCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.cardapio.internal.entity.CategoriaEntity;
import com.example.demo.cardapio.internal.exception.CardapioNaoEncontradoException;
import com.example.demo.cardapio.internal.exception.CategoriaJaCadastradaException;
import com.example.demo.cardapio.internal.repository.CardapioCategoriaRepository;
import com.example.demo.cardapio.internal.repository.CardapioRepository;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import com.example.demo.restaurant.RestaurantApi;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CardapioControllerTest {

    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Mock
    private CardapioRepository cardapioRepository;

    @Mock
    private CardapioCategoriaRepository cardapioCategoriaRepository;

    @Mock
    private CategoriaCardapioService categoriaCardapioService;

    @Mock
    private RestaurantApi restaurantApi;

    @InjectMocks
    private CardapioService cardapioService;

    @Test
    @DisplayName("Deve permitir criar cardápio vazio sem categorias e sem horários restritos")
    void deveCriarCardapioVazioComSucesso() {
        UUID restauranteId = UUID.randomUUID();
        var request = new CriarCardapioRequest("Cardápio Principal", "Menu do dia", null, true, List.of());

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, "Cardápio Principal"))
                .thenReturn(false);
        when(cardapioRepository.save(any(CardapioEntity.class))).thenAnswer(i -> i.getArgument(0));

        CardapioEntity salvo = cardapioService.criarCardapio(restauranteId, request);

        assertThat(salvo.getNome()).isEqualTo("Cardápio Principal");
        assertThat(salvo.getCategorias()).isEmpty();
        assertThat(salvo.getHorariosFuncionamento()).isEmpty();
        verify(cardapioRepository).save(any(CardapioEntity.class));
    }

    @Test
    @DisplayName("Deve criar cardápio com horários de funcionamento e categorias vinculadas")
    void deveCriarCardapioComHorariosECategorias() {
        UUID restauranteId = UUID.randomUUID();
        UUID categoriaId = UUID.randomUUID();
        CategoriaEntity categoria = new CategoriaEntity(restauranteId, "Executivos", "Almoço");
        categoria.setId(categoriaId);

        var horarios = List.of(
                new ItemHorarioFuncionamentoDto(DayOfWeek.MONDAY, LocalTime.of(11, 0), LocalTime.of(15, 0)),
                new ItemHorarioFuncionamentoDto(DayOfWeek.TUESDAY, LocalTime.of(11, 0), LocalTime.of(15, 0))
        );

        var request = new CriarCardapioRequest(
                "Cardápio Almoço",
                "Almoço executivo",
                null,
                true,
                List.of(new CategoriaCardapioRequest(categoriaId, 10, true)),
                horarios
        );

        assertThat(validator.validate(request)).isEmpty();

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.existsByRestauranteIdAndNomeIgnoreCase(restauranteId, "Cardápio Almoço"))
                .thenReturn(false);
        when(categoriaCardapioService.buscarPorId(restauranteId, categoriaId)).thenReturn(categoria);
        when(cardapioRepository.save(any(CardapioEntity.class))).thenAnswer(i -> i.getArgument(0));

        CardapioEntity salvo = cardapioService.criarCardapio(restauranteId, request);

        assertThat(salvo.getCategorias()).hasSize(1);
        assertThat(salvo.getHorariosFuncionamento()).hasSize(2);
        assertThat(salvo.getHorariosFuncionamento().get(0).getDiaSemana()).isEqualTo(DayOfWeek.MONDAY);
        assertThat(salvo.getHorariosFuncionamento().get(0).getHoraAbertura()).isEqualTo(LocalTime.of(11, 0));
        assertThat(salvo.getHorariosFuncionamento().get(0).getHoraFechamento()).isEqualTo(LocalTime.of(15, 0));
    }

    @Test
    @DisplayName("Deve rejeitar criação ou atualização de cardápio com horários sobrepostos no Bean Validation e no Service")
    void deveRejeitarHorariosSobrepostosNoCardapio() {
        UUID restauranteId = UUID.randomUUID();
        var horariosSobrepostos = List.of(
                new ItemHorarioFuncionamentoDto(DayOfWeek.FRIDAY, LocalTime.of(11, 0), LocalTime.of(15, 0)),
                new ItemHorarioFuncionamentoDto(DayOfWeek.FRIDAY, LocalTime.of(14, 0), LocalTime.of(18, 0))
        );

        var criarRequest = new CriarCardapioRequest(
                "Cardápio Inválido",
                "Desc",
                null,
                true,
                List.of(),
                horariosSobrepostos
        );

        assertThat(validator.validate(criarRequest)).isNotEmpty();

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        assertThatThrownBy(() -> cardapioService.criarCardapio(restauranteId, criarRequest))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Horários de funcionamento do cardápio são inválidos");
    }

    @Test
    @DisplayName("Deve atualizar horários de funcionamento do cardápio e permitir limpar restrições com lista vazia")
    void deveAtualizarELimparHorariosDoCardapio() {
        UUID restauranteId = UUID.randomUUID();
        UUID cardapioId = UUID.randomUUID();

        CardapioEntity cardapio = new CardapioEntity(restauranteId, "Almoço", "Desc");
        cardapio.setId(cardapioId);

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.findByIdAndRestauranteId(cardapioId, restauranteId))
                .thenReturn(Optional.of(cardapio));

        var requestComHorarios = new AtualizarCardapioRequest(
                "Almoço Executivo",
                "De seg a qua",
                null,
                List.of(
                        new ItemHorarioFuncionamentoDto(DayOfWeek.MONDAY, LocalTime.of(11, 30), LocalTime.of(14, 30)),
                        new ItemHorarioFuncionamentoDto(DayOfWeek.WEDNESDAY, LocalTime.of(11, 30), LocalTime.of(14, 30))
                )
        );

        cardapioService.atualizarCardapio(restauranteId, cardapioId, requestComHorarios);

        assertThat(cardapio.getNome()).isEqualTo("Almoço Executivo");
        assertThat(cardapio.getHorariosFuncionamento()).hasSize(2);

        // Quando horariosFuncionamento == null, mantém os horários existentes intactos
        cardapioService.atualizarCardapio(restauranteId, cardapioId, new AtualizarCardapioRequest("Almoço Executivo", "Nova desc"));
        assertThat(cardapio.getHorariosFuncionamento()).hasSize(2);

        // Quando horariosFuncionamento == List.of(), remove restrição de horário
        cardapioService.atualizarCardapio(restauranteId, cardapioId, new AtualizarCardapioRequest(null, null, null, List.of()));
        assertThat(cardapio.getHorariosFuncionamento()).isEmpty();
    }

    @Test
    @DisplayName("Deve exibir na vitrine apenas cardápios dentro da janela de horário ou sem restrição")
    void deveFiltrarCardapiosForaDoHorarioNaVitrine() {
        UUID restauranteId = UUID.randomUUID();
        // Segunda-feira às 12:30
        LocalDateTime segundaMeioDiaEMeia = LocalDateTime.of(2026, 12, 14, 12, 30);

        CardapioEntity almoco = new CriarCardapioRequest(
                "Almoço", "11h às 15h", null, true, List.of(),
                List.of(new ItemHorarioFuncionamentoDto(DayOfWeek.MONDAY, LocalTime.of(11, 0), LocalTime.of(15, 0)))
        ).toEntity(restauranteId);

        CardapioEntity jantar = new CriarCardapioRequest(
                "Jantar", "18h às 23h", null, true, List.of(),
                List.of(new ItemHorarioFuncionamentoDto(DayOfWeek.MONDAY, LocalTime.of(18, 0), LocalTime.of(23, 0)))
        ).toEntity(restauranteId);
        UUID jantarId = UUID.randomUUID();
        jantar.setId(jantarId);

        CardapioEntity bebidasLivre = new CriarCardapioRequest(
                "Bebidas", "Dia todo", null, true, List.of()
        ).toEntity(restauranteId);

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.findAllByRestauranteIdAndAtivoTrue(restauranteId))
                .thenReturn(List.of(almoco, jantar, bebidasLivre));

        List<CardapioEntity> visiveis = cardapioService.listarCardapiosParaCliente(restauranteId, segundaMeioDiaEMeia);

        assertThat(visiveis)
                .extracting(CardapioEntity::getNome)
                .containsExactly("Almoço", "Bebidas");

        when(cardapioRepository.findByIdAndRestauranteId(jantarId, restauranteId))
                .thenReturn(Optional.of(jantar));

        assertThatThrownBy(() -> cardapioService.buscarCardapioParaCliente(restauranteId, jantarId, segundaMeioDiaEMeia))
                .isInstanceOf(CardapioNaoEncontradoException.class);
    }

    @Test
    @DisplayName("Deve customizar prioridade e status ativo da categoria em um cardápio específico")
    void deveCustomizarPrioridadeEStatusNoCardapio() {
        UUID restauranteId = UUID.randomUUID();
        UUID cardapioId = UUID.randomUUID();
        UUID categoriaId = UUID.randomUUID();

        CardapioEntity cardapio = new CardapioEntity(restauranteId, "Cardápio Jantar", "Noturno");
        cardapio.setId(cardapioId);
        CategoriaEntity categoria = new CategoriaEntity(restauranteId, "Bebidas", "Geladas");
        categoria.setId(categoriaId);

        CardapioCategoriaEntity vinculo = new CardapioCategoriaEntity(cardapio, categoria, 1, true);

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.findByIdAndRestauranteId(cardapioId, restauranteId))
                .thenReturn(Optional.of(cardapio));
        when(cardapioCategoriaRepository.findByCardapioIdAndCategoriaId(cardapioId, categoriaId))
                .thenReturn(Optional.of(vinculo));

        CardapioCategoriaEntity atualizado = cardapioService.atualizarCategoriaNoCardapio(
                restauranteId,
                cardapioId,
                categoriaId,
                new AtualizarExibicaoCategoriasRequest(99, false)
        );

        assertThat(atualizado.getPrioridadeExibicao()).isEqualTo(99);
        assertThat(atualizado.getAtivo()).isFalse();
    }

    @Test
    @DisplayName("Deve impedir vincular a mesma categoria duas vezes no mesmo cardápio")
    void deveImpedirCategoriaDuplicadaNoMesmoCardapio() {
        UUID restauranteId = UUID.randomUUID();
        UUID cardapioId = UUID.randomUUID();
        UUID categoriaId = UUID.randomUUID();

        CardapioEntity cardapio = new CardapioEntity(restauranteId, "Cardápio Principal", "Desc");
        cardapio.setId(cardapioId);
        CategoriaEntity categoria = new CategoriaEntity(restauranteId, "Lanches", "Desc");
        categoria.setId(categoriaId);

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.findByIdAndRestauranteId(cardapioId, restauranteId))
                .thenReturn(Optional.of(cardapio));
        when(categoriaCardapioService.buscarPorId(restauranteId, categoriaId)).thenReturn(categoria);
        when(cardapioCategoriaRepository.existsByCardapioIdAndCategoriaId(cardapioId, categoriaId))
                .thenReturn(true);

        assertThatThrownBy(() -> cardapioService.adicionarCategoriaAoCardapio(
                restauranteId,
                cardapioId,
                new CategoriaCardapioRequest(categoriaId, 5, true)
        )).isInstanceOf(CategoriaJaCadastradaException.class);
    }

    @Test
    @DisplayName("Deve filtrar apenas categorias ativas no cardápio para visualização do cliente")
    void deveFiltrarCategoriasInativasParaCliente() {
        UUID restauranteId = UUID.randomUUID();
        UUID cardapioId = UUID.randomUUID();
        CardapioEntity cardapio = new CardapioEntity(restauranteId, "Vitrine", "Desc");
        cardapio.setId(cardapioId);

        CategoriaEntity ativa = new CategoriaEntity(restauranteId, "Burgers", "Desc");
        CategoriaEntity inativa = new CategoriaEntity(restauranteId, "Sazonais", "Desc");

        cardapio.adicionarCategoria(new CardapioCategoriaEntity(cardapio, ativa, 10, true));
        cardapio.adicionarCategoria(new CardapioCategoriaEntity(cardapio, inativa, 5, false));

        when(restaurantApi.existePorId(restauranteId)).thenReturn(true);
        when(cardapioRepository.findByIdAndRestauranteId(cardapioId, restauranteId))
                .thenReturn(Optional.of(cardapio));

        CardapioEntity resultado = cardapioService.buscarCardapioParaCliente(restauranteId, cardapioId);

        assertThat(resultado.getCategorias()).hasSize(1);
        assertThat(resultado.getCategorias().get(0).getCategoria().getNome()).isEqualTo("Burgers");
    }
}
