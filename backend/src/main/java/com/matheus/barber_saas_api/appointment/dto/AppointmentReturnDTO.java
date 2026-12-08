package com.matheus.barber_saas_api.appointment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.matheus.barber_saas_api.appointment.enums.AppointmentStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AppointmentReturnDTO {
    private UUID id;

    private UUID businessId;

    private UUID customerId;
    private String customerName;
    private String customerCellphone;

    private UUID staffId;
    private String staffName;

    private List<String> services;

    private LocalDateTime startAt;
    private LocalDateTime endAt;

    private BigDecimal totalPrice;

    private AppointmentStatus status;

}
