package dev.alex.subscription.billing;

import java.util.List;

public record PublicConfigResponse(
        String mode,
        String productName,
        String productTagline,
        String supportEmail,
        List<PlanResponse> plans
) {
}
