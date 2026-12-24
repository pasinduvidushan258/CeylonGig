package com.example.chat_service.client;

import com.example.chat_service.exception.BadRequestException;
import com.example.chat_service.exception.IdentityServiceUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Set;

@Component
public class IdentityServiceClient {

    private final RestClient restClient;

    public IdentityServiceClient(@Value("${app.identity-service.base-url}") String baseUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    public boolean hasSellerRole(String userId) {
        try {
            PublicUserResponse user = restClient.get()
                    .uri("/api/v1/users/{userId}", userId)
                    .retrieve()
                    .body(PublicUserResponse.class);
            if (user == null) {
                throw new IdentityServiceUnavailableException("Identity service returned an empty user response");
            }
            return user.roles() != null && user.roles().contains("SELLER");
        } catch (HttpClientErrorException.NotFound ex) {
            throw new BadRequestException("Recipient user was not found");
        } catch (RestClientException ex) {
            throw new IdentityServiceUnavailableException("Could not verify recipient with identity service");
        }
    }

    private record PublicUserResponse(String id, Set<String> roles) {}
}
