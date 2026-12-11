
package com.example.order_service.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApproveRequest(

    @NotNull(message = "starRating is required")
    @Min(value = 1, message = "starRating must be between 1 and 5")
    @Max(value = 5, message = "starRating must be between 1 and 5")
    Integer starRating,

    @Size(max = 1000, message = "comment must be at most 1000 characters")
    String comment

) {}

