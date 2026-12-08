package com.matheus.barber_saas_api.financial.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter 
@AllArgsConstructor 
public class SummaryReturnDTO {
    private BigDecimal totalPrice;
    private Long totalSize;
}
