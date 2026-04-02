package dev.alex.subscription.billing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.alex.subscription.config.BillingProperties;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

@Component
public class YooKassaClient {

    private static final URI CREATE_PAYMENT_URI = URI.create("https://api.yookassa.ru/v3/payments");

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final BillingProperties billingProperties;

    public YooKassaClient(HttpClient httpClient, ObjectMapper objectMapper, BillingProperties billingProperties) {
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
        this.billingProperties = billingProperties;
    }

    public YooPaymentResult createPayment(BillingProperties.Plan plan, CheckoutRequest request) {
        if (!billingProperties.yookassa().enabled() || billingProperties.yookassa().mockMode()) {
            return new YooPaymentResult(
                    "mock-" + UUID.randomUUID(),
                    "https://yookassa.ru/checkout/mock/" + plan.code(),
                    "mock-method-" + UUID.randomUUID()
            );
        }

        try {
            var payload = objectMapper.createObjectNode();
            payload.putObject("amount").put("value", plan.price()).put("currency", "RUB");
            payload.put("capture", true);
            payload.put("description", billingProperties.brand().productName() + " / " + plan.name());
            payload.put("save_payment_method", true);
            payload.putObject("confirmation").put("type", "redirect").put("return_url", billingProperties.yookassa().returnUrl());
            payload.putObject("metadata").put("planCode", plan.code()).put("email", request.email()).put("fullName", request.fullName());

            HttpRequest httpRequest = HttpRequest.newBuilder(CREATE_PAYMENT_URI)
                    .header("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                    .header("Idempotence-Key", UUID.randomUUID().toString())
                    .header("Authorization", basicAuthHeader())
                    .POST(HttpRequest.BodyPublishers.ofString(payload.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new IllegalStateException("YooKassa API returned " + response.statusCode() + ": " + response.body());
            }

            JsonNode node = objectMapper.readTree(response.body());
            return new YooPaymentResult(
                    node.path("id").asText(),
                    node.path("confirmation").path("confirmation_url").asText(),
                    node.path("payment_method").path("id").asText(null)
            );
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to parse YooKassa response", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("YooKassa request interrupted", exception);
        }
    }

    public YooPaymentResult createRecurringPayment(BillingProperties.Plan plan, String paymentMethodId, String email) {
        if (!billingProperties.yookassa().enabled() || billingProperties.yookassa().mockMode()) {
            return new YooPaymentResult(
                    "mock-" + UUID.randomUUID(),
                    billingProperties.yookassa().returnUrl(),
                    paymentMethodId
            );
        }

        try {
            var payload = objectMapper.createObjectNode();
            payload.putObject("amount").put("value", plan.price()).put("currency", "RUB");
            payload.put("capture", true);
            payload.put("description", "Recurring charge for " + billingProperties.brand().productName() + " / " + plan.name());
            payload.put("payment_method_id", paymentMethodId);
            payload.putObject("metadata").put("planCode", plan.code()).put("email", email).put("recurring", true);

            HttpRequest httpRequest = HttpRequest.newBuilder(CREATE_PAYMENT_URI)
                    .header("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                    .header("Idempotence-Key", UUID.randomUUID().toString())
                    .header("Authorization", basicAuthHeader())
                    .POST(HttpRequest.BodyPublishers.ofString(payload.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new IllegalStateException("Recurring YooKassa API returned " + response.statusCode() + ": " + response.body());
            }

            JsonNode node = objectMapper.readTree(response.body());
            return new YooPaymentResult(node.path("id").asText(), node.path("confirmation").path("confirmation_url").asText(""), paymentMethodId);
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to parse recurring YooKassa response", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Recurring YooKassa request interrupted", exception);
        }
    }

    private String basicAuthHeader() {
        String auth = billingProperties.yookassa().shopId() + ":" + billingProperties.yookassa().secretKey();
        return "Basic " + Base64.getEncoder().encodeToString(auth.getBytes(StandardCharsets.UTF_8));
    }
}
