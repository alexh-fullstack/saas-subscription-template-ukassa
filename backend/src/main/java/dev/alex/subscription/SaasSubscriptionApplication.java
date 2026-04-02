package dev.alex.subscription;

import dev.alex.subscription.config.BillingProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@ConfigurationPropertiesScan(basePackageClasses = BillingProperties.class)
public class SaasSubscriptionApplication {

    public static void main(String[] args) {
        SpringApplication.run(SaasSubscriptionApplication.class, args);
    }
}
