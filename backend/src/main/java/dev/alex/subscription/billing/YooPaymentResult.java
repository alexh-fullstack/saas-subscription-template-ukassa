package dev.alex.subscription.billing;

public record YooPaymentResult(
        String paymentId,
        String checkoutUrl,
        String paymentMethodId
) {
}
