package com.matheus.barber_saas_api.appointment.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.appointment.dto.AppointmentAvailableSlotsInputDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentFilterDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentInputDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentReturnDTO;
import com.matheus.barber_saas_api.appointment.dto.AvailableTimeDTO;
import com.matheus.barber_saas_api.appointment.service.AppointmentService;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.UUID;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping("/available-slots")
    @ResponseStatus(HttpStatus.OK)
    public List<AvailableTimeDTO> getAvailableSlots(
            @AuthenticationPrincipal User user,
            @RequestBody AppointmentAvailableSlotsInputDTO input) {
        return appointmentService.getAvailableSlots(user.getBusiness().getId(), input);
    }

    @PostMapping("/{businessId}")
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentReturnDTO createAppointmentFromSite(@RequestBody AppointmentInputDTO input,
            @PathVariable UUID businessId) {
        return appointmentService.createAppointment(input, businessId);
    }
    @PostMapping()
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentReturnDTO createAppointmentFromSystem(@RequestBody AppointmentInputDTO input,
            @AuthenticationPrincipal User user) {
        return appointmentService.createAppointment(input, user.getBusiness().getId());
    }


    @PutMapping("/cancel/{id}")
    @ResponseStatus(HttpStatus.OK)
    public AppointmentReturnDTO cancelAppointment(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        return appointmentService.cancelAppointment(user.getBusiness().getId(), id, user);
    }

    @PutMapping("/conclude/{id}")
    @ResponseStatus(HttpStatus.OK)
    public AppointmentReturnDTO concludeAppointment(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        return appointmentService.concludeAppointment(user.getBusiness().getId(), id, user);
    }

    @GetMapping("/staff/{staffId}")
    @ResponseStatus(HttpStatus.OK)
    public List<AppointmentReturnDTO> getAppointmentsByStaff(@PathVariable UUID staffId,
            @AuthenticationPrincipal User user) {
        return appointmentService.getAppointmentsByStaff(staffId, user.getBusiness(), user);
    }

    @GetMapping("/filter")
    @ResponseStatus(HttpStatus.OK)
    public List<AppointmentReturnDTO> getAppointmentsByPeriod(
            @RequestParam LocalDateTime startTime,
            @RequestParam LocalDateTime endTime,
            @AuthenticationPrincipal User user) {
        AppointmentFilterDTO filter = new AppointmentFilterDTO(startTime, endTime);
        return appointmentService.getAppointmentsByPeriod(filter, user.getBusiness(), user);
    }

}
