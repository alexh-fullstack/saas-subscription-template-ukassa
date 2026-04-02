package dev.alex.subscription.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record BillingProperties(
        @Valid Brand brand,
        @Valid List<Plan> plans,
        @Valid Yookassa yookassa
) {

    public record Brand(
            @NotBlank String productName,
            @NotBlank String productTagline,
            @NotBlank String supportEmail
    ) {
    }

    public record Plan(
            @NotBlank String code,
            @NotBlank String name,
            @NotBlank String description,
            @NotBlank String price,
            @NotBlank String period,
            @NotEmpty List<String> features,
            boolean highlighted
    ) {
    }

    public record Yookassa(
            boolean enabled,
            boolean mockMode,
            String shopId,
            String secretKey,
            String returnUrl,
            String webhookSecret
    ) {
    }
}
