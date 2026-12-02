package com.example.gig_service.exception;

public class CategoryNotFoundException extends RuntimeException {
    public CategoryNotFoundException(String categoryId) {
        super("Category not found: " + categoryId);
    }
}
