package com.matheus.barber_saas_api.admin.dto;

import java.util.UUID;

import com.matheus.barber_saas_api.user.enums.UserRole;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class RegisterReturnDTO {
    private UUID businessId;
    private UUID userId;
    private String businessName;
    private String cnpj;
    private String businessPhone;
    private String address;
    private UserRole userRole;
    private String email;
}
