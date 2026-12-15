package com.example.demo.common;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import lombok.*;

@Embeddable
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor()
public class EnderecoEmbeddable {
    @Embedded
    private Cep cep;

    @Column(nullable = false, length = 150)
    private String logradouro;

    @Column(nullable = false, length = 20)
    private String numero;

    @Column(nullable = false, length = 80)
    private String bairro;

    @Column(nullable = true, length = 150)
    private String complemento;
}
