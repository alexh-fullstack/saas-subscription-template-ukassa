package dev.alex.subscription.billing;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CheckoutRequest(
        @NotBlank String planCode,
        @NotBlank String fullName,
        @Email @NotBlank String email
) {
}
