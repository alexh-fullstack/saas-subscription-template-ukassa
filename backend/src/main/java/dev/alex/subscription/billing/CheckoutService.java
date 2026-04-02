package dev.alex.subscription.billing;

import dev.alex.subscription.config.BillingProperties;
import dev.alex.subscription.customer.Customer;
import dev.alex.subscription.customer.CustomerRepository;
import dev.alex.subscription.subscription.Subscription;
import dev.alex.subscription.subscription.SubscriptionRepository;
import dev.alex.subscription.subscription.SubscriptionStatus;
import jakarta.transaction.Transactional;
import java.time.OffsetDateTime;
import org.springframework.stereotype.Service;

@Service
public class CheckoutService {

    private final PlanService planService;
    private final CustomerRepository customerRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final YooKassaClient yooKassaClient;

    public CheckoutService(
            PlanService planService,
            CustomerRepository customerRepository,
            SubscriptionRepository subscriptionRepository,
            YooKassaClient yooKassaClient
    ) {
        this.planService = planService;
        this.customerRepository = customerRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.yooKassaClient = yooKassaClient;
    }

    @Transactional
    public CheckoutResponse createCheckout(CheckoutRequest request) {
        BillingProperties.Plan plan = planService.requirePlan(request.planCode());
        String normalizedEmail = request.email().trim().toLowerCase();
        String normalizedFullName = request.fullName().trim();

        Customer customer = customerRepository.findByEmailIgnoreCase(normalizedEmail).orElseGet(Customer::new);
        customer.setEmail(normalizedEmail);
        customer.setFullName(normalizedFullName);
        customer = customerRepository.save(customer);

        YooPaymentResult paymentResult = yooKassaClient.createPayment(
                plan,
                new CheckoutRequest(request.planCode(), normalizedFullName, normalizedEmail)
        );

        Subscription subscription = new Subscription();
        subscription.setCustomer(customer);
        subscription.setPlanCode(plan.code());
        subscription.setExternalPaymentId(paymentResult.paymentId());
        subscription.setPaymentMethodId(paymentResult.paymentMethodId());
        if (paymentResult.paymentId().startsWith("mock-")) {
            subscription.setStatus(SubscriptionStatus.ACTIVE);
            subscription.setActiveUntil(OffsetDateTime.now().plusMonths(1));
        }
        subscriptionRepository.save(subscription);

        return new CheckoutResponse(paymentResult.checkoutUrl(), paymentResult.paymentId(), paymentResult.paymentId().startsWith("mock-"));
    }
}
