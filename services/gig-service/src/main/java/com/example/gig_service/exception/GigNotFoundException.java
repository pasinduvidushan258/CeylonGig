package com.example.gig_service.exception;

public class GigNotFoundException extends RuntimeException {
    public GigNotFoundException(String message) {
        super(message);
    }
}
