package com.matheus.barber_saas_api.business.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.business.dto.BusinessReturnDTO;
import com.matheus.barber_saas_api.business.dto.BusinessUpdateInputDTO;
import com.matheus.barber_saas_api.business.service.BusinessService;
import com.matheus.barber_saas_api.user.model.User;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/business")
@RequiredArgsConstructor
public class BusinessController {

    private final BusinessService businessService;

    @PutMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public BusinessReturnDTO updateBusiness(@RequestBody @Valid BusinessUpdateInputDTO input,
            @AuthenticationPrincipal User user) {
        return businessService.updateBusiness(input, user.getBusiness().getId(), user.getId());
    }

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public BusinessReturnDTO getMyBusiness(@AuthenticationPrincipal User user) {
        return businessService.getBusinessByIdAndUserId(user.getBusiness().getId(), user.getId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public BusinessReturnDTO getBusinessById(@PathVariable UUID id) {
        return businessService.getBusinessById(id);
    }

    @PutMapping("/activate/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void activateBusiness(@PathVariable UUID id) {
        businessService.activateBusiness(id);
    }

    @PutMapping("/deactivate/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateBusiness(@PathVariable UUID id) {
        businessService.deactivateBusiness(id);
    }

}
