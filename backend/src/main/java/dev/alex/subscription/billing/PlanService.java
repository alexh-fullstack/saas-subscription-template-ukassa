package dev.alex.subscription.billing;

import dev.alex.subscription.config.BillingProperties;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PlanService {

    private final BillingProperties billingProperties;

    public PlanService(BillingProperties billingProperties) {
        this.billingProperties = billingProperties;
    }

    public List<PlanResponse> getPlans() {
        return billingProperties.plans().stream()
                .map(plan -> new PlanResponse(
                        plan.code(),
                        plan.name(),
                        plan.description(),
                        plan.price(),
                        plan.period(),
                        plan.features(),
                        plan.highlighted()
                ))
                .toList();
    }

    public BillingProperties.Plan requirePlan(String planCode) {
        return billingProperties.plans().stream()
                .filter(plan -> plan.code().equalsIgnoreCase(planCode))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown plan: " + planCode));
    }
}
