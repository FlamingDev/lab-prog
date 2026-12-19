package com.example.demo.restaurant.internal.service;

import com.example.demo.common.ImageStorageService;
import com.example.demo.common.ItemHorarioFuncionamentoDto;
import com.example.demo.common.VerificadorCardapioRestaurante;
import com.example.demo.restaurant.internal.dto.AtualizarRestauranteRequest;
import com.example.demo.restaurant.internal.dto.AtualizarHorarioFuncionamentoRequest;
import com.example.demo.restaurant.internal.dto.CriarRestauranteRequest;
import com.example.demo.restaurant.internal.entity.HorarioFuncionamentoEntity;
import com.example.demo.restaurant.internal.entity.OverrideFuncionamento;
import com.example.demo.restaurant.internal.entity.RestauranteEntity;
import com.example.demo.restaurant.internal.exception.RestauranteException;
import com.example.demo.restaurant.internal.exception.RestauranteJaCadastradoException;
import com.example.demo.restaurant.internal.exception.RestauranteNaoEncontradoException;
import com.example.demo.restaurant.internal.repository.RestauranteRepository;
import com.example.demo.usuario.UsuarioApi;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RestauranteService {
    private final RestauranteRepository restauranteRepository;
    private final UsuarioApi usuarioApi;
    private final ImageStorageService storageService;
    private final VerificadorCardapioRestaurante verificadorCardapioRestaurante;

    @Transactional
    public RestauranteEntity criarRestaurante(
            CriarRestauranteRequest request,
            UUID usuarioCriadorId,
            MultipartFile logo,
            MultipartFile banner
    ) throws IOException {
        if (usuarioCriadorId == null) {
            throw new IllegalArgumentException("Usuário criador é obrigatório para cadastrar o restaurante.");
        }

        if (restauranteRepository.existsByNome(request.nome())) {
            throw new RestauranteJaCadastradoException("Já existe um restaurante cadastrado com o mesmo nome.");
        }

        RestauranteEntity novoRestaurante = request.toEntity();

        novoRestaurante.setLogoUrl(storageService.armazenar(logo, ImageStorageService.TipoImagem.LOGO_RESTAURANTE));
        novoRestaurante.setBannerUrl(storageService.armazenar(banner, ImageStorageService.TipoImagem.BANNER_RESTAURANTE));
        RestauranteEntity restauranteSalvo = restauranteRepository.save(novoRestaurante);

        // Vincula o usuário criador como ADMIN através da API pública do módulo usuario
        usuarioApi.vincularUsuarioComoAdmin(usuarioCriadorId, restauranteSalvo.getId());

        return restauranteSalvo;
    }

    @Transactional
    public RestauranteEntity atualizarRestaurante(
            UUID restauranteId,
            AtualizarRestauranteRequest request,
            MultipartFile logo,
            MultipartFile banner
    ) throws IOException {
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);

        if (restauranteRepository.existsByNomeAndIdNot(request.nome(), restauranteId)) {
            throw new RestauranteJaCadastradoException("Já existe um restaurante cadastrado com o mesmo nome.");
        }

        if (request.nome() != null && !request.nome().isBlank())
            restaurante.setNome(request.nome());

        if (request.descricao() != null && !request.descricao().isBlank())
            restaurante.setDescricao(request.descricao());

        if (request.telefone() != null && !request.telefone().isBlank())
            restaurante.setTelefone(request.telefone());


        restaurante.setValorMinimoPedido(
                request.valorMinimoPedido() != null ? request.valorMinimoPedido() : BigDecimal.ZERO
        );

        if (request.endereco() != null)
            restaurante.setEndereco(request.endereco().toEmbeddable());

        var horarios = request.horariosFuncionamento();
        if (horarios != null && !horarios.isEmpty())
            atualizarHorarios(restaurante, horarios);

        if (logo != null && !logo.isEmpty())
            restaurante.setLogoUrl(storageService.armazenar(logo, ImageStorageService.TipoImagem.LOGO_RESTAURANTE));

        if (banner != null && !banner.isEmpty())
            restaurante.setBannerUrl(storageService.armazenar(banner, ImageStorageService.TipoImagem.BANNER_RESTAURANTE));


        return restauranteRepository.save(restaurante);
    }

    @Transactional
    public void atualizarHorariosFuncionamento(UUID restauranteId, AtualizarHorarioFuncionamentoRequest dto){
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);
        atualizarHorarios(restaurante, dto.horarios());
    }

    @Transactional
    public RestauranteEntity ativarRestaurante(UUID restauranteId, String username) {
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);

        // 1. Valida se o usuário possui permissão para administrar aquele restaurante
        usuarioApi.validarAdminDoRestaurante(username, restauranteId);

        // 2. Valida se possui pelo menos um cardápio com item cadastrado
        boolean possuiCardapioComItem = verificadorCardapioRestaurante.restaurantePossuiCardapioComItem(restauranteId);

        // 3. Valida se possui pelo menos um horário de funcionamento cadastrado
        boolean possuiHorarioFuncionamento = restaurante.getHorariosFuncionamento() != null
                && !restaurante.getHorariosFuncionamento().isEmpty();

        if (!possuiCardapioComItem && !possuiHorarioFuncionamento) {
            throw new RestauranteException(
                    "Não é possível ativar o restaurante: cadastre pelo menos um cardápio com item e ao menos um horário de funcionamento."
            );
        }
        if (!possuiCardapioComItem) {
            throw new RestauranteException(
                    "Não é possível ativar o restaurante: é necessário possuir pelo menos um cardápio com ao menos um item cadastrado."
            );
        }
        if (!possuiHorarioFuncionamento) {
            throw new RestauranteException(
                    "Não é possível ativar o restaurante: é necessário cadastrar pelo menos um horário de funcionamento."
            );
        }

        restaurante.ativar();
        return restauranteRepository.save(restaurante);
    }

    @Transactional
    public RestauranteEntity desativarRestaurante(UUID restauranteId, String username) {
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);
        usuarioApi.validarAdminDoRestaurante(username, restauranteId);

        restaurante.desativar();
        return restauranteRepository.save(restaurante);
    }

    @Transactional(readOnly = true)
    public RestauranteEntity buscarPorId(UUID restauranteId) {
        return consultaRestauranteSeValido(restauranteId);
    }

    @Transactional(readOnly = true)
    public boolean restauranteEstaAberto(RestauranteEntity restaurante){
        if (!Boolean.TRUE.equals(restaurante.getAtivo())) {
            return false;
        }
        if (restauranteEstaTemporariamenteEm(restaurante, OverrideFuncionamento.TipoOverride.FECHAR)) {
            return false;
        }
        return estaNoHorario(restaurante)
                || restauranteEstaTemporariamenteEm(restaurante, OverrideFuncionamento.TipoOverride.ABRIR);
    }

    public boolean restauranteEstaTemporariamenteEm(RestauranteEntity restaurante,
                                                    OverrideFuncionamento.TipoOverride estado){
        OverrideFuncionamento override = restaurante.getOverrideFuncionamento();
        if (override == null
                || override.getTipo() == null
                || override.getValidoAte() == null) {
            return false;
        }
        return override.getTipo() == estado
                && Instant.now().isBefore(override.getValidoAte());
    }

    @Transactional(readOnly = true)
    public boolean restauranteEstaAberto(UUID restauranteId){
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);

        return restauranteEstaAberto(restaurante);
    }

    @Transactional
    public void abrirTemporariamente(UUID restauranteId, Instant validoAte) {
        validarInstanteFuturo(validoAte);
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);

        if (!Boolean.TRUE.equals(restaurante.getAtivo())) {
            throw new RestauranteException("Não é possível abrir temporariamente um restaurante inativo na plataforma.");
        }

        if (restauranteEstaAberto(restaurante)) {
            throw new RestauranteException("O restaurante já se encontra aberto.");
        }

        restaurante.abrirTemporariamente(validoAte);
    }

    @Transactional
    public void fecharTemporariamente(UUID restauranteId, Instant validoAte) {
        validarInstanteFuturo(validoAte);
        RestauranteEntity restaurante = consultaRestauranteSeValido(restauranteId);

        if (!Boolean.TRUE.equals(restaurante.getAtivo())) {
            throw new RestauranteException("Não é possível fechar temporariamente um restaurante inativo na plataforma.");
        }

        if (!restauranteEstaAberto(restaurante)) {
            throw new RestauranteException("O restaurante já se encontra fechado.");
        }

        restaurante.fecharTemporariamente(validoAte);
    }

    @Transactional(readOnly = true)
    public List<RestauranteEntity> buscarRestaurantesPorUsuarioId(UUID usuarioId){
        List<UUID> restaurantesIds = usuarioApi.consultarRestaurantesPorUsuarioId(usuarioId);
        return restauranteRepository.findAllById(restaurantesIds);
    }

    public boolean estaNoHorario(RestauranteEntity restaurante) {
        return estaNoHorario(restaurante, LocalDateTime.now());
    }

    public boolean existePorId(UUID restauranteId) {
        return restauranteRepository.existsById(restauranteId);
    }

    @Transactional(readOnly = true)
    public boolean restaurantePossuiCardapioComItem(UUID restauranteId) {
        return verificadorCardapioRestaurante.restaurantePossuiCardapioComItem(restauranteId);
    }

    private boolean estaNoHorario(RestauranteEntity restaurante, LocalDateTime dataHoraAtual) {
        if (restaurante.getHorariosFuncionamento() == null || restaurante.getHorariosFuncionamento().isEmpty()) {
            return false;
        }

        DayOfWeek diaAtual = dataHoraAtual.getDayOfWeek();
        LocalTime horaAtual = dataHoraAtual.toLocalTime();

        return restaurante.getHorariosFuncionamento().stream()
                .anyMatch(horario -> horario.getDiaSemana() == diaAtual
                        && !horaAtual.isBefore(horario.getHoraAbertura())
                        && horaAtual.isBefore(horario.getHoraFechamento()));
    }

    private void validarInstanteFuturo(Instant validoAte) {
        if (validoAte == null || !validoAte.isAfter(Instant.now())) {
            throw new IllegalArgumentException("A data/hora limite do funcionamento temporário deve estar no futuro.");
        }
    }

    private RestauranteEntity consultaRestauranteSeValido(UUID restauranteId){
        if (restauranteId == null){
            throw new IllegalArgumentException("Restaurante não pode ser nulo");
        }

        Optional<RestauranteEntity> restauranteOpt = restauranteRepository.findById(restauranteId);
        if (restauranteOpt.isEmpty()){
            throw new RestauranteNaoEncontradoException("Nao foi encontrado um restaurante com esse id");
        }
        return restauranteOpt.get();
    }

    public void atualizarHorarios(RestauranteEntity restaurante, List<ItemHorarioFuncionamentoDto> horarios){
        List<HorarioFuncionamentoEntity> horariosFuncionamento = horarios
                .stream()
                .map(
                        item -> item.toEntity(restaurante)
                ).toList();

        restaurante.atualizarHorarios(horariosFuncionamento);
    }
}



