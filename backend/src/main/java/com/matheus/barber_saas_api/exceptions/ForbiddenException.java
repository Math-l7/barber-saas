package com.matheus.barber_saas_api.exceptions;

public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String mnsg) {
        super(mnsg);
    }
}
