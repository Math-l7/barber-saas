package com.matheus.barber_saas_api.admin.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.admin.dto.AdminRegisterInputDTO;
import com.matheus.barber_saas_api.admin.dto.RegisterReturnDTO;
import com.matheus.barber_saas_api.admin.service.AdminService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterReturnDTO register(@RequestBody @Valid AdminRegisterInputDTO inputDTO) {
        return adminService.register(inputDTO);
    }

}
