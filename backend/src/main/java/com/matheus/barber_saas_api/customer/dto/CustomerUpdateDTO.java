package com.matheus.barber_saas_api.customer.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
@AllArgsConstructor 
public class CustomerUpdateDTO {
    private String cellphone;
    private String name;
}
