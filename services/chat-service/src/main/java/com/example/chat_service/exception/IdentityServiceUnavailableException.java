package com.example.chat_service.exception;

public class IdentityServiceUnavailableException extends RuntimeException {
    public IdentityServiceUnavailableException(String message) {
        super(message);
    }
}
