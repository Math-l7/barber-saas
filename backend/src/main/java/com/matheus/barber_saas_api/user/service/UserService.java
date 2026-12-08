package com.matheus.barber_saas_api.user.service;

import java.util.UUID;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.exceptions.UnauthorizedException;
import com.matheus.barber_saas_api.user.config.JwtService;
import com.matheus.barber_saas_api.user.dto.ChangePasswordInputDTO;
import com.matheus.barber_saas_api.user.dto.LoginInputDTO;
import com.matheus.barber_saas_api.user.dto.UserReturnDTO;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;
import com.matheus.barber_saas_api.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authentication;
    private final JwtService jwt;

    private UserReturnDTO toDTO(User user) {
        return new UserReturnDTO(user.getId(), user.getEmail(), user.getRole(), user.getStatus());
    }

    public String login(LoginInputDTO input) {
        authentication.authenticate(new UsernamePasswordAuthenticationToken(input.getEmail(), input.getPassword()));

        User user = userRepository.findByEmail(input.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        if (user.getStatus() == UserStatus.DISABLED) {
            throw new UnauthorizedException(
                    "Usuário desativado.");
        }

        return jwt.generateToken(user);
    }

    public UserReturnDTO deactivateUser(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("Usuário já desativado.");
        }

        user.setStatus(UserStatus.DISABLED);
        userRepository.save(user);
        return toDTO(user);
    }

    public UserReturnDTO activateUser(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User não encontrado."));
        if (user.getStatus().equals(UserStatus.ACTIVATED)) {
            throw new BusinessException("Usuário já ativado.");
        }

        user.setStatus(UserStatus.ACTIVATED);
        userRepository.save(user);
        return toDTO(user);
    }

    public UserReturnDTO changePassword(ChangePasswordInputDTO input, UUID id, UUID businessId) {
        User user = userRepository.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        if (passwordEncoder.matches(input.getNewPassword(), user.getPassword())) {
            throw new BusinessException("Nova senha deve ser diferente de sua senha atual.");
        }

        if (!passwordEncoder.matches(input.getOldPassword(), user.getPassword())) {
            throw new BusinessException("Senha incorreta.");
        }

        user.setPassword(passwordEncoder.encode(input.getNewPassword()));
        userRepository.save(user);
        return toDTO(user);
    }

    public UserReturnDTO findByIdAndBusinessId(UUID id, UUID businessId) {
        User user = userRepository.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return toDTO(user);
    }

    public UserReturnDTO findById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return toDTO(user);
    }

    public UserReturnDTO findByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return toDTO(user);
    }

}
