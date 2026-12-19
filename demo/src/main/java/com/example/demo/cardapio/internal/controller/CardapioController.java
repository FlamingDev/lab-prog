package com.example.demo.cardapio.internal.controller;

import com.example.demo.cardapio.internal.dto.cardapio.AtualizarCardapioRequest;
import com.example.demo.cardapio.internal.dto.cardapio.CardapioResponseDto;
import com.example.demo.cardapio.internal.dto.cardapio.CriarCardapioRequest;
import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.cardapio.internal.service.CardapioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurantes/{restauranteId}/cardapios")
@RequiredArgsConstructor
public class CardapioController {

    private final CardapioService cardapioService;

    /**
     *
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CardapioResponseDto> criarCardapio(
            @PathVariable UUID restauranteId,
            @RequestPart("dados") @Valid CriarCardapioRequest dto,
            @RequestPart(value = "bannerArquivo", required = false) MultipartFile banner
    ) throws IOException {
        CardapioEntity response = cardapioService.criarCardapio(restauranteId, dto, banner);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CardapioResponseDto.fromEntity(response));
    }

    @GetMapping
    public ResponseEntity<List<CardapioResponseDto>> obterTodos(
            @PathVariable UUID restauranteId
    ) {
        List<CardapioEntity> cardapios = cardapioService.obterTodos(restauranteId);

        return ResponseEntity.status(HttpStatus.OK)
                .body(CardapioResponseDto.fromEntities(cardapios));
    }

    @PutMapping(value = "/{cardapioId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CardapioResponseDto> atualizarCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioId,
            @RequestPart("dados") @Valid AtualizarCardapioRequest dto,
            @RequestPart(value = "bannerArquivo", required = false) MultipartFile banner
    ) throws IOException {
        CardapioEntity cardapio = cardapioService.atualizarCardapio(restauranteId, cardapioId, dto, banner);
        return ResponseEntity.status(HttpStatus.OK)
                .body(CardapioResponseDto.fromEntity(cardapio));
    }

    @PatchMapping("/{cardapioId}/ativar")
    public ResponseEntity<CardapioResponseDto> ativarCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioId
    ) {
        CardapioEntity cardapio = cardapioService.ativarCardapio(restauranteId, cardapioId);
        return ResponseEntity.ok(CardapioResponseDto.fromEntity(cardapio));
    }

    @PatchMapping("/{cardapioId}/desativar")
    public ResponseEntity<CardapioResponseDto> desativarCardapio(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioId
    ) {
        CardapioEntity cardapio = cardapioService.desativarCardapio(restauranteId, cardapioId);
        return ResponseEntity.ok(CardapioResponseDto.fromEntity(cardapio));
    }
}
