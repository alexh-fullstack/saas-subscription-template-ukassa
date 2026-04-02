package dev.alex.subscription.billing;

public record CheckoutResponse(
        String checkoutUrl,
        String paymentId,
        boolean mock
) {
}
