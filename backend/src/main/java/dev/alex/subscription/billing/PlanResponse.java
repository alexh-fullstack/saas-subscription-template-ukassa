package dev.alex.subscription.billing;

import java.util.List;

public record PlanResponse(
        String code,
        String name,
        String description,
        String price,
        String period,
        List<String> features,
        boolean highlighted
) {
}
