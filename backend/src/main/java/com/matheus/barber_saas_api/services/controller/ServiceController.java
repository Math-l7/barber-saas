package com.matheus.barber_saas_api.services.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.services.dto.ServiceInputDTO;
import com.matheus.barber_saas_api.services.dto.ServiceReturnDTO;
import com.matheus.barber_saas_api.services.dto.ServiceUpdateDTO;
import com.matheus.barber_saas_api.services.service.ServiceService;
import com.matheus.barber_saas_api.user.model.User;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;    
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/services")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceService serviceService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceReturnDTO createService(
            @RequestBody @Valid ServiceInputDTO input,
            @AuthenticationPrincipal User user) {

        return serviceService.createService(input, user.getBusiness().getId(), user);
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<ServiceReturnDTO> getServicesByBusiness(
            @AuthenticationPrincipal User user) {

        return serviceService.getServicesByBusiness(user.getBusiness().getId(), user);
    }

    @GetMapping("/active")
    @ResponseStatus(HttpStatus.OK)
    public List<ServiceReturnDTO> getServicesActivesByBusiness(@AuthenticationPrincipal User user) {
        return serviceService.getServicesActivesByBusiness(user.getBusiness().getId(), user);
    }

    @GetMapping("/{serviceId}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public ServiceReturnDTO getServiceById(@PathVariable UUID serviceId) {
        return serviceService.getServiceById(serviceId);
    }

    @PutMapping("/{serviceId}")
    @ResponseStatus(HttpStatus.OK)
    public ServiceReturnDTO updateService(@RequestBody @Valid ServiceUpdateDTO input,
            @AuthenticationPrincipal User user, @PathVariable UUID serviceId) {
        return serviceService.updateService(input, user.getBusiness().getId(), user, serviceId);
    }

    @PutMapping("activate/{serviceId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void activateService(@PathVariable UUID serviceId, @AuthenticationPrincipal User user) {
        serviceService.deactivateService(serviceId, user.getBusiness().getId(), user);
    }

    @DeleteMapping("/{serviceId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable UUID serviceId,
            @AuthenticationPrincipal User user) {
        serviceService.deleteService(serviceId, user.getBusiness().getId(), user);
    }

}
