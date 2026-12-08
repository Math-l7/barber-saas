package com.matheus.barber_saas_api.business.dto;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BusinessReturnDTO {
    private UUID id;
    private String name;
    private String cnpj;
    private String phone;
    private String instagram;
    private String address;
    private boolean active;

}
