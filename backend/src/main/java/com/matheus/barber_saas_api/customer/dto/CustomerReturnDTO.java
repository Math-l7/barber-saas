package com.matheus.barber_saas_api.customer.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class CustomerReturnDTO {
    private UUID id;
    private String cellphone;
    private String name;
    private LocalDateTime lastVisit;
}
