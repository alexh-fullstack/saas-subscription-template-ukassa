import type { PublicConfig } from "./types";

export const mockConfig: PublicConfig = {
  mode: "mock",
  productName: "NovaFlow",
  productTagline: "Billing-first subscription page for SaaS products on YooKassa",
  supportEmail: "support@example.mock",
  plans: [
    {
      code: "free",
      name: "Free",
      description: "Entry-level preview for trying the product with no commitment",
      price: "0.00",
      period: "/ month",
      features: ["Basic landing page", "Single user access", "Email support"],
      highlighted: false
    },
    {
      code: "starter",
      name: "Starter",
      description: "Clean UI preview with no backend dependency",
      price: "490.00",
      period: "/ month",
      features: ["Gradient hero", "Pricing cards", "Responsive checkout form"],
      highlighted: false
    },
    {
      code: "pro",
      name: "Pro",
      description: "Recommended layout for production offers",
      price: "1490.00",
      period: "/ month",
      features: ["Feature comparison", "CTA focus", "Fast onboarding form"],
      highlighted: true
    },
    {
      code: "enterprise",
      name: "Enterprise",
      description: "For enterprise or high-ticket plan positioning",
      price: "3490.00",
      period: "/ month",
      features: ["Social proof block", "Checkout modal", "Webhook-ready backend"],
      highlighted: false
    }
  ]
};
