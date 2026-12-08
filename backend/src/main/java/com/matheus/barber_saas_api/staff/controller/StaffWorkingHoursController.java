package com.matheus.barber_saas_api.staff.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.staff.dto.StaffWorkingHoursReturnDTO;
import com.matheus.barber_saas_api.staff.dto.StaffWorkingHoursUpdateDTO;
import com.matheus.barber_saas_api.staff.service.StaffWorkingHoursService;
import com.matheus.barber_saas_api.user.model.User;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/staff-working-hours")
@RequiredArgsConstructor
public class StaffWorkingHoursController {

    private final StaffWorkingHoursService staffWorkingHoursService;

    @PutMapping("/{staffId}")
    @ResponseStatus(HttpStatus.OK)
    public StaffWorkingHoursReturnDTO updateStaffWorkingHours(@AuthenticationPrincipal User user,
            @RequestBody @Valid StaffWorkingHoursUpdateDTO input, @PathVariable UUID staffId) {
        return staffWorkingHoursService.updateStaffWorkingHours(input, user.getBusiness().getId(), user, staffId);
    }

    @GetMapping("/{staffId}")
    @ResponseStatus(HttpStatus.OK)
    public List<StaffWorkingHoursReturnDTO> getStaffWorkingHoursById(@AuthenticationPrincipal User user,
            @PathVariable UUID staffId) {
        return staffWorkingHoursService.getStaffWorkingHoursById(user.getBusiness().getId(), staffId, user);
    }

}
