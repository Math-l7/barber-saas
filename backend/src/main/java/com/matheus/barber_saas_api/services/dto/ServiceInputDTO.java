package com.matheus.barber_saas_api.services.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ServiceInputDTO {

    @NotBlank(message = "O nome do serviço é obrigatório.")
    @Size(max = 100, message = "O nome do serviço deve possuir no máximo 100 caracteres.")
    private String name;

    @NotNull(message = "O preço é obrigatório.")
    @DecimalMin(value = "0.0", inclusive = false, message = "O preço deve ser maior que zero.")
    private BigDecimal price;

    @NotNull(message = "A duração é obrigatória.")
    @Positive(message = "A duração deve ser maior que zero.")
    private Integer durationMinutes;
}