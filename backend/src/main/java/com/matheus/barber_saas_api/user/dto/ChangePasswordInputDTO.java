package com.matheus.barber_saas_api.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ChangePasswordInputDTO {
    @Size(min = 6, max = 100)
    @NotBlank
    private String oldPassword;
    @Size(min = 6, max = 100)
    @NotBlank
    private String newPassword;
}
