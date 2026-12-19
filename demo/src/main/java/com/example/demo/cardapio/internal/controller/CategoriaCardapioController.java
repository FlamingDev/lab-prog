package com.example.demo.cardapio.internal.controller;

import com.example.demo.cardapio.internal.dto.categoria.AtualizarCategoriaCardapioRequest;
import com.example.demo.cardapio.internal.dto.categoria.AtualizarExibicaoCategoriasRequest;
import com.example.demo.cardapio.internal.dto.categoria.CategoriaCardapioResponseDto;
import com.example.demo.cardapio.internal.dto.categoria.CriarCategoriaCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.service.CategoriaCardapioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/restaurantes/{restauranteId}/categorias-cardapio")
@RequiredArgsConstructor
public class CategoriaCardapioController {

    private final CategoriaCardapioService categoriaCardapioService;

    @PostMapping("/{cardapioId}")
    public ResponseEntity<CategoriaCardapioResponseDto> criarCategoriaCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioId,
            @RequestBody @Valid CriarCategoriaCardapioRequest request
    ) {
        CardapioCategoriaEntity salva = categoriaCardapioService.criarCategoriaCardapio(restauranteId, cardapioId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CategoriaCardapioResponseDto.fromEntity(salva));
    }

    /*@GetMapping
    public ResponseEntity<List<CategoriaCardapioResponseDto>> listarPorCardapio(
            @PathVariable UUID cardapioId
    ) {
        List<CategoriaCardapioResponseDto> categorias = categoriaService.listarPorCardapio(cardapioId)
                .stream()
                .map(CategoriaCardapioResponseDto::fromEntity)
                .toList();

        return ResponseEntity.ok(categorias);
    }*/

    /*@GetMapping("/{categoriaId}")
    public ResponseEntity<CategoriaCardapioResponseDto> buscarPorId(
            @PathVariable UUID cardapioId,
            @PathVariable UUID categoriaId
    ) {
        CategoriaCategoriaEntity categoria = categoriaService.buscarPorId(cardapioId, categoriaId);
        return ResponseEntity.ok(CategoriaCardapioResponseDto.fromEntity(categoria));
    }*/

    /**
     * Utilizado no modal de categoria no frontend
     * Atualizar nome/descrição da categoria
     */
    @PutMapping("/{categoriaCardapioId}")
    public ResponseEntity<CategoriaCardapioResponseDto> atualizarCategoriaCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID categoriaCardapioId,
            @RequestBody @Valid AtualizarCategoriaCardapioRequest request
    ) {
        CardapioCategoriaEntity atualizada = categoriaCardapioService.atualizarCategoriaCardapio(restauranteId, categoriaCardapioId, request);
        return ResponseEntity.ok(CategoriaCardapioResponseDto.fromEntity(atualizada));
    }

    @PutMapping("/ordem")
    public ResponseEntity<Void> atualizarExibicaoCategorias(
            @PathVariable UUID restauranteId,
            @RequestBody @Valid AtualizarExibicaoCategoriasRequest request
    ) {
        categoriaCardapioService.atualizarExibicaoCategorias(restauranteId, request);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{categoriaCardapioId}/ativar")
    public ResponseEntity<CategoriaCardapioResponseDto> ativarCategoriaCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID categoriaCardapioId
    ) {
        CardapioCategoriaEntity atualizada = categoriaCardapioService.alterarStatusAtivoCategoria(
                restauranteId,
                categoriaCardapioId,
                true
        );
        return ResponseEntity.ok(CategoriaCardapioResponseDto.fromEntity(atualizada));
    }

    @PatchMapping("/{categoriaCardapioId}/desativar")
    public ResponseEntity<CategoriaCardapioResponseDto> desativarCategoriaCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID categoriaCardapioId
    ) {
        CardapioCategoriaEntity atualizada = categoriaCardapioService.alterarStatusAtivoCategoria(
                restauranteId,
                categoriaCardapioId,
                false
        );
        return ResponseEntity.ok(CategoriaCardapioResponseDto.fromEntity(atualizada));
    }

    @DeleteMapping("/{categoriaCardapioId}")
    public ResponseEntity<Void> deletarCategoria(
            @PathVariable UUID restauranteId,
            @PathVariable UUID categoriaCardapioId
    ) {
        categoriaCardapioService.deletarCategoria(restauranteId, categoriaCardapioId);
        return ResponseEntity.noContent().build();
    }
}
