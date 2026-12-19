package com.example.demo.cardapio.internal.controller;

import com.example.demo.cardapio.internal.dto.item.AtualizarDisponibilidadeItemRequest;
import com.example.demo.cardapio.internal.dto.item.AtualizarItemCardapioRequest;
import com.example.demo.cardapio.internal.dto.item.CriarItemCardapioRequest;
import com.example.demo.cardapio.internal.dto.item.ItemCardapioResponseDto;
import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;
import com.example.demo.cardapio.internal.service.ItemCardapioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurantes/{restauranteId}/categorias-cardapio/{cardapioCategoriaId}/itens")
@RequiredArgsConstructor
public class ItemCardapioController {

    private final ItemCardapioService itemCardapioService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ItemCardapioResponseDto> criar(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioCategoriaId,
            @RequestPart("dados") @Valid CriarItemCardapioRequest request,
            @RequestPart(value = "imagem", required = false) MultipartFile imagem
    ) throws IOException {
        ItemCardapioEntity itemCriado = itemCardapioService.criar(
                restauranteId,
                cardapioCategoriaId,
                request,
                imagem
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(ItemCardapioResponseDto.fromEntity(itemCriado));
    }

    @PutMapping(value = "/{itemId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ItemCardapioResponseDto> atualizar(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioCategoriaId,
            @PathVariable UUID itemId,
            @RequestPart("dados") @Valid AtualizarItemCardapioRequest request,
            @RequestPart(value = "imagem", required = false) MultipartFile imagem
    ) throws IOException {
        ItemCardapioEntity itemAtualizado = itemCardapioService.atualizar(
                restauranteId,
                cardapioCategoriaId,
                itemId,
                request,
                imagem
        );

        return ResponseEntity.ok(ItemCardapioResponseDto.fromEntity(itemAtualizado));
    }

    @PatchMapping("/{itemId}/disponibilidade")
    public ResponseEntity<ItemCardapioResponseDto> alterarDisponibilidade(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioCategoriaId,
            @PathVariable UUID itemId,
            @RequestBody @Valid AtualizarDisponibilidadeItemRequest request
    ) {
        ItemCardapioEntity itemAtualizado = itemCardapioService.alterarDisponibilidade(
                restauranteId,
                cardapioCategoriaId,
                itemId,
                request.disponivel()
        );

        return ResponseEntity.ok(ItemCardapioResponseDto.fromEntity(itemAtualizado));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> deletar(
            @PathVariable UUID restauranteId,
            @PathVariable UUID cardapioCategoriaId,
            @PathVariable UUID itemId
    ) {
        itemCardapioService.deletar(
                restauranteId,
                cardapioCategoriaId,
                itemId
        );

        return ResponseEntity.noContent().build();
    }
}