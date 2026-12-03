package com.example.order_service.security;

public record CurrentUser(String userId, String role) {

    public boolean isBuyer() {
        return "BUYER".equals(role);
    }

    public boolean isSeller() {
        return "SELLER".equals(role);
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}
