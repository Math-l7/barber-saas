package com.matheus.barber_saas_api.exceptions;

public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String mnsg) {
        super(mnsg);
    }
}
