package dev.alex.subscription.subscription;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    Optional<Subscription> findByExternalPaymentId(String externalPaymentId);

    List<Subscription> findByStatusAndPaymentMethodIdIsNotNullAndActiveUntilBefore(
            SubscriptionStatus status,
            OffsetDateTime activeUntil
    );
}
