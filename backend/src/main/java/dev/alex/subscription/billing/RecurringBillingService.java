package dev.alex.subscription.billing;

import dev.alex.subscription.config.BillingProperties;
import dev.alex.subscription.subscription.Subscription;
import dev.alex.subscription.subscription.SubscriptionRepository;
import dev.alex.subscription.subscription.SubscriptionStatus;
import java.time.OffsetDateTime;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class RecurringBillingService {

    private final PlanService planService;
    private final SubscriptionRepository subscriptionRepository;
    private final YooKassaClient yooKassaClient;

    public RecurringBillingService(
            PlanService planService,
            SubscriptionRepository subscriptionRepository,
            YooKassaClient yooKassaClient
    ) {
        this.planService = planService;
        this.subscriptionRepository = subscriptionRepository;
        this.yooKassaClient = yooKassaClient;
    }

    @Scheduled(cron = "${app.rebilling-cron:0 0 3 * * *}")
    public void processRecurringPayments() {
        for (Subscription subscription : subscriptionRepository.findByStatusAndPaymentMethodIdIsNotNullAndActiveUntilBefore(
                SubscriptionStatus.ACTIVE,
                OffsetDateTime.now()
        )) {
            rebill(subscription);
        }
    }

    void rebill(Subscription subscription) {
        BillingProperties.Plan plan = planService.requirePlan(subscription.getPlanCode());
        YooPaymentResult result = yooKassaClient.createRecurringPayment(plan, subscription.getPaymentMethodId(), subscription.getCustomer().getEmail());
        subscription.setExternalPaymentId(result.paymentId());
        if (result.paymentId().startsWith("mock-")) {
            subscription.setActiveUntil(OffsetDateTime.now().plusMonths(1));
        }
        subscriptionRepository.save(subscription);
    }
}
