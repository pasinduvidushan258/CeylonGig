
package com.example.order_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeliverRequest(

    @NotBlank(message = "originalFileUrl is required")
    String originalFileUrl,

    @NotBlank(message = "previewUrl is required")
    String previewUrl,

    @Size(max = 1000, message = "message must be at most 1000 characters")
    String message

) {}
