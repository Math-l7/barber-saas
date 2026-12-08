package com.matheus.barber_saas_api.services.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ServiceReturnDTO {
    private UUID id;
    private String name;
    private BigDecimal price;
    private Integer durationMinutes;
    private Boolean active;
}
