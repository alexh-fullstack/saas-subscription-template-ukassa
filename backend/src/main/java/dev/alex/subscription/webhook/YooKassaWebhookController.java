package dev.alex.subscription.webhook;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.alex.subscription.subscription.Subscription;
import dev.alex.subscription.subscription.SubscriptionRepository;
import dev.alex.subscription.subscription.SubscriptionStatus;
import java.time.OffsetDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/webhooks/yookassa")
public class YooKassaWebhookController {

    private static final int MAX_PAYLOAD_LENGTH = 100_000;

    private final ObjectMapper objectMapper;
    private final SubscriptionRepository subscriptionRepository;
    private final WebhookEventRepository webhookEventRepository;

    public YooKassaWebhookController(
            ObjectMapper objectMapper,
            SubscriptionRepository subscriptionRepository,
            WebhookEventRepository webhookEventRepository
    ) {
        this.objectMapper = objectMapper;
        this.subscriptionRepository = subscriptionRepository;
        this.webhookEventRepository = webhookEventRepository;
    }

    @PostMapping
    public ResponseEntity<Void> handle(@RequestHeader(value = "Idempotence-Key", required = false) String eventId,
                                       @RequestBody String payload) throws Exception {
        if (payload == null || payload.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        if (payload.length() > MAX_PAYLOAD_LENGTH) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).build();
        }

        String externalEventId = eventId == null || eventId.isBlank() ? "local-" + System.nanoTime() : eventId;
        if (webhookEventRepository.existsByExternalEventId(externalEventId)) {
            return ResponseEntity.ok().build();
        }

        JsonNode root = objectMapper.readTree(payload);
        String paymentId = root.path("object").path("id").asText();
        String eventType = root.path("event").asText("unknown");
        if (paymentId == null || paymentId.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        WebhookEvent event = new WebhookEvent();
        event.setExternalEventId(externalEventId);
        event.setEventType(eventType);
        event.setPayload(payload);
        webhookEventRepository.save(event);

        subscriptionRepository.findByExternalPaymentId(paymentId).ifPresent(subscription -> updateSubscription(root, subscription));
        return ResponseEntity.ok().build();
    }

    private void updateSubscription(JsonNode root, Subscription subscription) {
        String event = root.path("event").asText();
        if ("payment.succeeded".equals(event)) {
            subscription.setStatus(SubscriptionStatus.ACTIVE);
            subscription.setPaymentMethodId(root.path("object").path("payment_method").path("id").asText(subscription.getPaymentMethodId()));
            subscription.setActiveUntil(OffsetDateTime.now().plusMonths(1));
        }
        if ("payment.canceled".equals(event)) {
            subscription.setStatus(SubscriptionStatus.CANCELED);
        }
        if ("refund.succeeded".equals(event)) {
            subscription.setStatus(SubscriptionStatus.PAYMENT_FAILED);
        }
        subscriptionRepository.save(subscription);
    }
}
