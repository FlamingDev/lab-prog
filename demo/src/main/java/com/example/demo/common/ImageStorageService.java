package com.example.demo.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class ImageStorageService {

    public enum TipoImagem {
        LOGO_RESTAURANTE("restaurantes/logos"),
        BANNER_RESTAURANTE("restaurantes/banners"),
        BANNER_CARDAPIO("restaurantes/cardapios"),
        ITEM_CARDAPIO_IMAGEM("itens");

        private final String pasta;

        TipoImagem(String pasta) {
            this.pasta = pasta;
        }
    }

    private final Path diretorio;

    public ImageStorageService(
            @Value("${app.upload.dir}") String diretorio
    ) {
        this.diretorio = Paths.get(diretorio)
                .toAbsolutePath()
                .normalize();
    }

    public String armazenar(
            MultipartFile arquivo,
            TipoImagem tipoImagem
    ) throws IOException {

        if (arquivo == null || arquivo.isEmpty()) {
            return null;
        }

        String tipo = arquivo.getContentType();

        if (tipo == null || !tipo.startsWith("image/")) {
            throw new IllegalArgumentException(
                    "O arquivo precisa ser uma imagem."
            );
        }

        String extensao = switch (tipo) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException(
                    "Formato de imagem não permitido."
            );
        };

        String nomeArquivo = UUID.randomUUID() + extensao;

        Path pasta = diretorio.resolve(tipoImagem.pasta)
                .normalize();

        Files.createDirectories(pasta);

        Path destino = pasta.resolve(nomeArquivo);

        Files.copy(
                arquivo.getInputStream(),
                destino,
                StandardCopyOption.REPLACE_EXISTING
        );

        return "/uploads/" + tipoImagem.pasta + "/" + nomeArquivo;
    }
}