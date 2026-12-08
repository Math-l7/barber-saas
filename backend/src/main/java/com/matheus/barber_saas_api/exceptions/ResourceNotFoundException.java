package com.matheus.barber_saas_api.exceptions;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String mnsg) {
        super(mnsg);
    }
}
