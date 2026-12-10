
package com.example.order_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateOrderRequest(

        @NotBlank(message = "gigId is required")
        String gigId,

        List<String> selectedAddonIds,

        @NotBlank(message = "requirements is required")
        @Size(max = 2000, message = "requirements must be at most 2000 characters")
        String requirements

) {}
