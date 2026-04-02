package dev.alex.subscription.billing;

import dev.alex.subscription.config.BillingProperties;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class BillingController {

    private final BillingProperties billingProperties;
    private final PlanService planService;
    private final CheckoutService checkoutService;
    private final String profile;

    public BillingController(
            BillingProperties billingProperties,
            PlanService planService,
            CheckoutService checkoutService,
            @Value("${spring.profiles.active:mock}") String profile
    ) {
        this.billingProperties = billingProperties;
        this.planService = planService;
        this.checkoutService = checkoutService;
        this.profile = profile;
    }

    @GetMapping("/public-config")
    public PublicConfigResponse publicConfig() {
        return new PublicConfigResponse(
                profile,
                billingProperties.brand().productName(),
                billingProperties.brand().productTagline(),
                billingProperties.brand().supportEmail(),
                planService.getPlans()
        );
    }

    @GetMapping("/plans")
    public List<PlanResponse> plans() {
        return planService.getPlans();
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(@Valid @RequestBody CheckoutRequest request) {
        return checkoutService.createCheckout(request);
    }
}
