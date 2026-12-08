package com.matheus.barber_saas_api.user.dto;

import java.util.UUID;

import com.matheus.barber_saas_api.user.enums.UserRole;
import com.matheus.barber_saas_api.user.enums.UserStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class UserReturnDTO {
    private UUID id;
    private String email;
    private UserRole role;
    private UserStatus status;
}
