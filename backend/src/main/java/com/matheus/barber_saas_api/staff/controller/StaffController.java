package com.matheus.barber_saas_api.staff.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.matheus.barber_saas_api.staff.dto.StaffInputDTO;
import com.matheus.barber_saas_api.staff.dto.StaffReturnDTO;
import com.matheus.barber_saas_api.staff.dto.StaffUpdateDTO;
import com.matheus.barber_saas_api.staff.service.StaffService;
import com.matheus.barber_saas_api.user.model.User;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/staff")
@RequiredArgsConstructor
public class StaffController {

    private final StaffService staffService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StaffReturnDTO createStaff(
            @RequestPart("data") @Valid StaffInputDTO input,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal User user) throws IOException {

        return staffService.createStaff(input, user.getBusiness().getId(), file);
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<StaffReturnDTO> findStaffsByBusinessId(@AuthenticationPrincipal User user) {
        return staffService.findStaffsByBusinessId(user.getBusiness().getId());
    }

    @GetMapping("/active")
    public List<StaffReturnDTO> findByBusinessIdAndActiveTrue(@AuthenticationPrincipal User user) {
        return staffService.findByBusinessIdAndActiveTrue(user.getBusiness().getId());
    }

    @GetMapping("/{staffId}")
    @ResponseStatus(HttpStatus.OK)
    public StaffReturnDTO findStaffById(@PathVariable UUID staffId, @AuthenticationPrincipal User user) {
        return staffService.findStaffById(staffId, user.getBusiness().getId());
    }

    @PutMapping("/{staffId}")
    @ResponseStatus(HttpStatus.OK)
    public StaffReturnDTO updateStaff(@RequestBody @Valid StaffUpdateDTO input, @AuthenticationPrincipal User user,
            @PathVariable UUID staffId) {
        return staffService.updateStaff(input, staffId, user.getBusiness());
    }

    @PutMapping("/{staffId}/photo")
    @ResponseStatus(HttpStatus.OK)
    public StaffReturnDTO updateStaffPhoto(
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal User user,
            @PathVariable UUID staffId) throws IOException {

        return staffService.updateStaffPhoto(file, staffId, user.getBusiness().getId());
    }

    @PutMapping("/activate/{staffid}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void activateStaff(@PathVariable UUID staffid, @AuthenticationPrincipal User user) {
        staffService.activateStaff(staffid, user.getBusiness());
    }

    @PutMapping("/deactivate/{staffid}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateStaff(@PathVariable UUID staffid, @AuthenticationPrincipal User user) {
        staffService.deactivateStaff(staffid, user.getBusiness());
    }

    @DeleteMapping("/{staffId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStaff(@PathVariable UUID staffId, @AuthenticationPrincipal User user) {
        staffService.deleteStaff(staffId, user.getBusiness().getId(), user);
    }

}
