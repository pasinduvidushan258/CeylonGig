
package com.example.order_service.client;

import com.example.order_service.common.ApiResponse;
import com.example.order_service.exception.OrderException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
@Profile("!mock")
public class RestGigClient implements GigClient {

    private final RestClient restClient;

    public RestGigClient(
            RestClient.Builder builder,
            @Value("${app.gig-service.base-url}") String baseUrl
    ) {
        this.restClient = builder.baseUrl(baseUrl).build();
    }

    @Override
    public GigDetails getGig(String gigId) {
        try {
            ApiResponse<GigDetails> body = restClient.get()
                    .uri("/api/v1/gigs/{id}", gigId)
                    .retrieve()
                    .body(new ParameterizedTypeReference<ApiResponse<GigDetails>>() {});

            if (body == null || body.data() == null) {
                throw new OrderException(
                        HttpStatus.BAD_GATEWAY,
                        "ORDER_502",
                        "Gig service returned an empty response"
                );
            }

            return body.data();

        } catch (HttpClientErrorException.NotFound e) {
            throw new OrderException(
                    HttpStatus.NOT_FOUND,
                    "ORDER_404",
                    "Gig not found"
            );
        } catch (RestClientException e) {
            throw new OrderException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "ORDER_503",
                    "Gig service is unavailable"
            );
        }
    }
}
