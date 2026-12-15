package com.example.demo.pedido.internal.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.UUID;

/**
 * Classe de associação entre ItemPedido e OpcaoItem
 * Representa uma opção/adicional de um item em um pedido.
 */
@Entity
@Table(name = "opcao_item_pedido")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OpcaoItemPedidoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_pedido_id", nullable = false)
    private ItemPedidoEntity itemPedido;

    @Column(name = "opcao_item_id", nullable = false)
    private UUID opcaoItemId;

    @Column(name = "quantidade_opcao", nullable = false)
    private Integer quantidadeOpcao;

    /**
     * Snapshot da opção escolhida, para evitar corrupção no histórico
     */
    @Column(name = "preco_opcao", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoOpcao;

    @Column(name = "nome_opcao", nullable = false, length = 100)
    private String nomeOpcao;

    public OpcaoItemPedidoEntity(UUID opcaoItemId, String nomeOpcao, BigDecimal precoOpcao, int quantidadeOpcao) {
        if (opcaoItemId == null) {
            throw new IllegalArgumentException("ID da opção é obrigatório.");
        }
        if (nomeOpcao == null || nomeOpcao.isBlank()) {
            throw new IllegalArgumentException("Nome da opção é obrigatório.");
        }
        if (precoOpcao == null || precoOpcao.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Preço não pode ser negativo.");
        }
        if (quantidadeOpcao <= 0) {
            throw new IllegalArgumentException("Quantidade deve ser positiva.");
        }
        this.opcaoItemId = opcaoItemId;
        this.nomeOpcao = nomeOpcao;
        this.precoOpcao = precoOpcao;
        this.quantidadeOpcao = quantidadeOpcao;
    }

    void vincularAoItem(ItemPedidoEntity itemPedido) {
        this.itemPedido = itemPedido;
    }

    /**
     * subTotalOpcao = qtdOpcao * precoOpcao
     */
    public BigDecimal calcularSubtotal() {
        return this.precoOpcao.multiply(BigDecimal.valueOf(this.quantidadeOpcao));
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        OpcaoItemPedidoEntity that = (OpcaoItemPedidoEntity) o;
        return Objects.equals(opcaoItemId, that.opcaoItemId)
                && (precoOpcao != null && that.precoOpcao != null
                    ? precoOpcao.compareTo(that.precoOpcao) == 0
                    : Objects.equals(precoOpcao, that.precoOpcao))
                && Objects.equals(quantidadeOpcao, that.quantidadeOpcao)
                && Objects.equals(nomeOpcao, that.nomeOpcao);
    }

    @Override
    public int hashCode() {
        return Objects.hash(
                opcaoItemId,
                precoOpcao != null ? precoOpcao.stripTrailingZeros() : null,
                quantidadeOpcao,
                nomeOpcao
        );
    }
}
