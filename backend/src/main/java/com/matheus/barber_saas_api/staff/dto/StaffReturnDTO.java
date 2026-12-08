package com.matheus.barber_saas_api.staff.dto;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class StaffReturnDTO {
    private UUID id;
    private String name;
    private String phone;
    private boolean active;
    private UUID businessId;
    private String staffPhotoUrl;
}
