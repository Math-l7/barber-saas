package com.matheus.barber_saas_api.user.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.user.dto.ChangePasswordInputDTO;
import com.matheus.barber_saas_api.user.dto.LoginInputDTO;
import com.matheus.barber_saas_api.user.dto.UserReturnDTO;
import com.matheus.barber_saas_api.user.model.User;
import com.matheus.barber_saas_api.user.service.UserService;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.time.Duration;
import java.util.UUID;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/login")
    public void login(@RequestBody @Valid LoginInputDTO input, HttpServletResponse response) {
        String token = userService.login(input);

        ResponseCookie cookie = ResponseCookie.from("access_token", token)
            .httpOnly(true)
            .secure(false) // Habilite Secure em produção com HTTPS.
            .path("/")
            .maxAge(Duration.ofDays(1))
            .sameSite("Lax")
            .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.OK)
    public void logout(HttpServletResponse response) {

        ResponseCookie cookie = ResponseCookie.from("access_token", "")
                .httpOnly(true)
                .secure(false) // Habilite Secure em produção com HTTPS.
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public UserReturnDTO getMe(@AuthenticationPrincipal User user) {
        return userService.findByIdAndBusinessId(user.getId(), user.getBusiness().getId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public UserReturnDTO findById(@PathVariable UUID id) {
        return userService.findById(id);
    }

    @PutMapping("/change-password")
    @ResponseStatus(HttpStatus.OK)
    public UserReturnDTO changePassword(@RequestBody @Valid ChangePasswordInputDTO input,
            @AuthenticationPrincipal User user) {
        return userService.changePassword(input, user.getId(), user.getBusiness().getId());
    }

    @PutMapping("/activate/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public UserReturnDTO activateUser(@PathVariable UUID id) {
        return userService.activateUser(id);
    }

    @PutMapping("/deactivate/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public UserReturnDTO deactivateUser(@PathVariable UUID id) {
        return userService.deactivateUser(id);
    }

}
