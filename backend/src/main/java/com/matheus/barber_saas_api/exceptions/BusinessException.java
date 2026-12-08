package com.matheus.barber_saas_api.exceptions;

public class BusinessException extends RuntimeException {
    public BusinessException(String mnsg) {
        super(mnsg);
    }
}
