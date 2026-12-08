package com.matheus.barber_saas_api.business.controller;

import com.matheus.barber_saas_api.business.service.BusinessService;
import com.matheus.barber_saas_api.business.service.BusinessWorkingHoursService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.business.dto.BusinessWorkingHoursReturnDTO;
import com.matheus.barber_saas_api.business.dto.BusinessWorkingHoursUpdateDTO;
import com.matheus.barber_saas_api.business.repository.BusinessWorkingHoursRepository;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/business-working-hours")
@RequiredArgsConstructor
public class BusinessWorkingHoursController {

    private final BusinessWorkingHoursService businessWorkingHoursService;

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public List<BusinessWorkingHoursReturnDTO> getMyBusinessWorkingHours(@AuthenticationPrincipal User user) {
        return businessWorkingHoursService.getMyBusinessWorkingHours(user.getBusiness().getId(), user.getId());
    }

    @PutMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public BusinessWorkingHoursReturnDTO updateBusinessWorkingHours(@AuthenticationPrincipal User user,
            @RequestBody BusinessWorkingHoursUpdateDTO input) {
        return businessWorkingHoursService.updateBusinessWorkingHours(input, user.getBusiness().getId());
    }

}
