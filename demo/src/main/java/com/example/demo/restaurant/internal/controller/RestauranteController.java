package com.example.demo.restaurant.internal.controller;

import com.example.demo.restaurant.internal.dto.*;
import com.example.demo.restaurant.internal.entity.RestauranteEntity;
import com.example.demo.restaurant.internal.service.RestauranteService;
import com.example.demo.usuario.UsuarioApi;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurantes")
@RequiredArgsConstructor
public class RestauranteController {

    private final RestauranteService restauranteService;
    private final UsuarioApi usuarioApi;


    @PatchMapping("/{restauranteId}/ativar")
    public ResponseEntity<RestauranteResponseDto> ativarRestaurante(
            @PathVariable UUID restauranteId,
            Authentication authentication
    ) {
        String username = authentication != null ? authentication.getName() : null;
        RestauranteEntity restaurante = restauranteService.ativarRestaurante(restauranteId, username);
        boolean aberto = restauranteService.restauranteEstaAberto(restaurante);

        return ResponseEntity.ok(RestauranteResponseDto.fromEntity(restaurante, aberto));
    }

    @PatchMapping("/{restauranteId}/desativar")
    public ResponseEntity<RestauranteResponseDto> desativarRestaurante(
            @PathVariable UUID restauranteId,
            Authentication authentication
    ) {
        String username = authentication != null ? authentication.getName() : null;
        RestauranteEntity restaurante = restauranteService.desativarRestaurante(restauranteId, username);
        boolean aberto = restauranteService.restauranteEstaAberto(restaurante);

        return ResponseEntity.ok(RestauranteResponseDto.fromEntity(restaurante, aberto));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RestauranteResponseDto> criarRestaurante(
            @RequestPart("dados") @Valid CriarRestauranteRequest request,
            @RequestPart(value = "logoArquivo", required = false) MultipartFile logo,
            @RequestPart(value = "bannerArquivo", required = false) MultipartFile banner,
            Authentication authentication
    ) throws IOException {
        // obtém o uuid do usuário atraves do username do spring security
        UUID usuarioId = usuarioApi.buscarIdPorUsername(authentication.getName());
        // usuário vira automaticamente admin no restaurante
        RestauranteEntity restauranteSalvo = restauranteService.criarRestaurante(request, usuarioId, logo, banner);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(RestauranteResponseDto.fromEntity(restauranteSalvo, false));
    }

    @GetMapping("/{restauranteId}")
    public ResponseEntity<RestauranteResponseDto> buscarRestaurantePorId(
            @PathVariable UUID restauranteId
    ) {
        RestauranteEntity restaurante = restauranteService.buscarPorId(restauranteId);
        boolean aberto = restauranteService.restauranteEstaAberto(restauranteId);

        return ResponseEntity.ok(RestauranteResponseDto.fromEntity(restaurante, aberto));
    }

    @PutMapping(value = "/{restauranteId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RestauranteResponseDto> atualizarRestaurante(
            @PathVariable UUID restauranteId,
            @RequestPart("dados") @Valid AtualizarRestauranteRequest request,
            @RequestPart(value = "logoArquivo", required = false) MultipartFile logo,
            @RequestPart(value = "bannerArquivo", required = false) MultipartFile banner
            ) throws IOException {
        RestauranteEntity restauranteAtualizado = restauranteService.atualizarRestaurante(restauranteId, request, logo, banner);
        boolean aberto = restauranteService.restauranteEstaAberto(restauranteAtualizado);

        return ResponseEntity.ok(RestauranteResponseDto.fromEntity(restauranteAtualizado, aberto));
    }

    @PutMapping("/{restauranteId}/horarios")
    public ResponseEntity<Void> atualizarHorariosFuncionamento(
            @PathVariable UUID restauranteId,
            @RequestBody @Valid AtualizarHorarioFuncionamentoRequest request
    ) {
        restauranteService.atualizarHorariosFuncionamento(restauranteId, request);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{restauranteId}/abrir-temporariamente")
    public ResponseEntity<Void> abrirTemporariamente(
            @PathVariable UUID restauranteId,
            @RequestBody @Valid OverrideFuncionamentoRequest request
    ) {
        restauranteService.abrirTemporariamente(restauranteId, request.validoAte());

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{restauranteId}/fechar-temporariamente")
    public ResponseEntity<Void> fecharTemporariamente(
            @PathVariable UUID restauranteId,
            @RequestBody @Valid OverrideFuncionamentoRequest request
    ) {
        restauranteService.fecharTemporariamente(restauranteId, request.validoAte());

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/meus")
    public ResponseEntity<List<ResumoRestauranteResponseDto>> meusRestaurantes(Authentication authentication){
        // obtém o uuid do usuário atraves do username do spring security
        UUID usuarioId = usuarioApi.buscarIdPorUsername(authentication.getName());
        System.out.println(usuarioId);
        // busca os restaurantes em que o usuario eh admin e calcula o status de cada um
        List<ResumoRestauranteResponseDto> resumosRestaurantes =
                restauranteService.buscarRestaurantesPorUsuarioId(usuarioId)
                        .stream()
                        .map(restaurante -> ResumoRestauranteResponseDto.fromEntity(
                                restaurante,
                                restauranteService.restauranteEstaAberto(restaurante),
                                restauranteService.restaurantePossuiCardapioComItem(restaurante.getId())
                        ))
                        .toList();

        return ResponseEntity.ok(resumosRestaurantes);
    }
}



