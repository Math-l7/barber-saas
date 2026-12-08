package com.matheus.barber_saas_api.admin.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.admin.dto.AdminRegisterInputDTO;
import com.matheus.barber_saas_api.admin.dto.RegisterReturnDTO;
import com.matheus.barber_saas_api.business.dto.BusinessInputDTO;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.service.BusinessService;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.user.enums.UserRole;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;
import com.matheus.barber_saas_api.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final BusinessService businessService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegisterReturnDTO register(AdminRegisterInputDTO input) {
        Business business = businessService
                .createBusiness(new BusinessInputDTO(input.getBusinessName(), input.getCnpj(),
                        input.getBusinessPhone(), input.getAddress()));

        if (userRepository.existsByEmail(input.getEmail())) {
            throw new BusinessException("Usuário já cadastrado com esse email.");
        }

        User user = new User(input.getEmail(), passwordEncoder.encode(input.getPassword()), UserRole.USER, business);
        user.setStatus(UserStatus.ACTIVATED);
        userRepository.save(user);

        return new RegisterReturnDTO(business.getId(), user.getId(), business.getName(), business.getCnpj(),
                business.getPhone(), business.getAddress(), user.getRole(), user.getEmail());
    }

}
