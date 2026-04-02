import { FormEvent, KeyboardEvent, MouseEvent, useEffect, useState } from "react";
import { mockConfig } from "./mockConfig";
import type { Plan, PublicConfig } from "./types";

const isMockMode = import.meta.env.MODE === "mock";

type Locale = "ru" | "en";
type Theme = "light" | "dark";
type Route = { page: "home" } | { page: "subscribe"; planCode: string };
const initialForm = {
  planCode: "pro",
  fullName: "",
  email: ""
};

const copy = {
  en: {
    badge: "YooKassa Subscription Template",
    crumbPlans: "Pricing",
    crumbSubscribe: "Subscription",
    supportBack: "Back to plans",
    theme: "Theme",
    language: "Language",
    light: "Light",
    dark: "Dark",
    pricingTitle: "Choose the right plan",
    pricingText: "Review the full subscription lineup in one business-focused pricing table. On desktop, every plan stays visible in a single row, making it easier to compare positioning, value, and upgrade paths before purchase.",
    mostPopular: "Most popular",
    perMonth: "/ month",
    choosePlan: "Choose",
    backToPlans: "Back to plans",
    checkoutBadge: "Subscription",
    checkoutTitle: "Continue with your account",
    checkoutText: "Registration and checkout happen on the next step, not on the homepage.",
    selectedPlan: "Selected plan",
    fullName: "Full name",
    email: "Email",
    subscribe: "Subscribe",
    processing: "Processing...",
    supportLabel: "Support",
    storageTitle: "Demo persistence",
    storageText: "Keep only minimal local demo records such as customer email, subscription status, and payment references needed for template testing.",
    safetyTitle: "Payment safety",
    safetyText: "Card details should stay on YooKassa-hosted pages. Store only tokenized references returned by the provider.",
    footerCopy: "Built for SaaS subscription onboarding.",
    footerSupport: "Support",
    footerTerms: "terms",
    footerPrivacy: "privacy",
    footerStatus: "status",
    uiMode: "Mock mode: backend is disabled, checkout is not executed.",
    fallback: "Backend config is unavailable, showing UI mock data.",
    activated: "Test subscription activated locally.",
    redirecting: "Redirecting to YooKassa...",
    checkoutError: "Checkout failed.",
    langRu: "RU",
    langEn: "EN"
  },
  ru: {
    badge: "YooKassa Subscription Template",
    crumbPlans: "Тарифы",
    crumbSubscribe: "Подписка",
    supportBack: "Назад к тарифам",
    theme: "Тема",
    language: "Язык",
    light: "Светлая",
    dark: "Темная",
    pricingTitle: "Выберите подходящий тариф",
    pricingText: "Оцените всю линейку подписок в одной бизнес-ориентированной таблице тарифов. На десктопе все планы остаются в едином ряду, чтобы было проще сравнить позиционирование, ценность и сценарии апгрейда перед покупкой.",
    mostPopular: "Популярный выбор",
    perMonth: "/ месяц",
    choosePlan: "Выбрать",
    backToPlans: "Назад к тарифам",
    checkoutBadge: "Подписка",
    checkoutTitle: "Продолжите с данными аккаунта",
    checkoutText: "Регистрация и оформление вынесены на следующий шаг, а не на главную страницу.",
    selectedPlan: "Выбранный тариф",
    fullName: "Имя и фамилия",
    email: "Email",
    subscribe: "Оформить подписку",
    processing: "Обработка...",
    supportLabel: "Поддержка",
    storageTitle: "Демо-хранение",
    storageText: "Сохраняйте только минимальные локальные demo-данные: email клиента, статус подписки и технические платёжные идентификаторы для тестирования шаблона.",
    safetyTitle: "Безопасность оплаты",
    safetyText: "Данные карты не должны храниться локально. YooKassa размещает платежную форму, а вы сохраняете только токенизированные идентификаторы.",
    footerCopy: "Интерфейс для SaaS-онбординга по подписке.",
    footerSupport: "Поддержка",
    footerTerms: "условия",
    footerPrivacy: "конфиденциальность",
    footerStatus: "статус",
    uiMode: "Режим mock: backend отключен, checkout не выполняется.",
    fallback: "Backend-конфиг недоступен, показаны UI-моки.",
    activated: "Тестовая подписка активирована локально.",
    redirecting: "Переход в YooKassa...",
    checkoutError: "Ошибка при оформлении checkout.",
    langRu: "RU",
    langEn: "EN"
  }
} as const;

const localizedPlans = {
  en: {
    free: {
      name: "Free",
      description: "Entry-level preview for trying the product with no commitment",
      features: ["Basic landing page", "Single user access", "Email support"]
    },
    starter: {
      name: "Starter",
      description: "Clean UI preview with no backend dependency",
      features: ["Pricing page", "Responsive layout", "Email support"]
    },
    pro: {
      name: "Pro",
      description: "Recommended setup for the main subscription offer",
      features: ["Priority plan layout", "Fast onboarding flow", "Checkout-ready structure"]
    },
    enterprise: {
      name: "Enterprise",
      description: "For teams that need custom terms and a higher-touch sales process",
      features: ["Custom pricing", "Manual onboarding", "Priority assistance"]
    }
  },
  ru: {
    free: {
      name: "Бесплатный",
      description: "Стартовый вариант, чтобы попробовать продукт без обязательств",
      features: ["Базовая страница", "Доступ для одного пользователя", "Поддержка по email"]
    },
    starter: {
      name: "Старт",
      description: "Простой тариф для аккуратного запуска без сложной настройки",
      features: ["Страница тарифов", "Адаптивный интерфейс", "Поддержка по email"]
    },
    pro: {
      name: "Профи",
      description: "Оптимальный тариф для основной подписки и большинства клиентов",
      features: ["Акцент на основном тарифе", "Быстрый сценарий подключения", "Готовность к checkout"]
    },
    enterprise: {
      name: "Корпоративный",
      description: "Для команд, которым нужны индивидуальные условия и сопровождение",
      features: ["Индивидуальная цена", "Ручной онбординг", "Приоритетная поддержка"]
    }
  }
} as const;

export default function App() {
  const [config, setConfig] = useState<PublicConfig>(mockConfig);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => detectTheme());
  const [locale, setLocale] = useState<Locale>(() => detectLocale());
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname, mockConfig.plans));
  const t = copy[locale];
  const plans = normalizePlans(config.plans);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (route.page === "subscribe") {
      setForm((current) => ({ ...current, planCode: route.planCode }));
    }
  }, [route]);

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname, plans));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [plans]);

  useEffect(() => {
    if (isMockMode) {
      return;
    }

    fetch("/api/public-config")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        return response.json();
      })
      .then((data: PublicConfig) => {
        setConfig(data);
        const normalizedPlans = normalizePlans(data.plans);
        const nextPlanCode = normalizedPlans.find((plan) => plan.highlighted)?.code ?? normalizedPlans[0]?.code ?? "";
        setForm((current) => ({ ...current, planCode: nextPlanCode }));
        setRoute(parseRoute(window.location.pathname, normalizedPlans));
      })
      .catch(() => {
        setStatus(t.fallback);
      });
  }, [t.fallback]);

  const currentPlan =
    plans.find((plan) => plan.code === form.planCode) ??
    plans.find((plan) => plan.highlighted) ??
    plans[0];
  const localizedCurrentPlan = localizePlan(currentPlan, locale);

  const openSubscribe = (planCode: string) => {
    setForm((current) => ({ ...current, planCode }));
    const nextRoute = `/subscribe/${planCode}`;
    window.history.pushState({}, "", nextRoute);
    setRoute({ page: "subscribe", planCode });
  };

  const openHome = () => {
    window.history.pushState({}, "", "/");
    setRoute({ page: "home" });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isMockMode) {
      setStatus(t.uiMode);
      return;
    }

    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      setStatus(data.mock ? t.activated : t.redirecting);
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t.checkoutError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <header className="site-header">
        <div className="brand-block" onClick={openHome} role="button" tabIndex={0} onKeyDown={activateWithKeyboard(openHome)}>
          <span className="brand-mark" aria-hidden="true">
            <SparkIcon />
          </span>
          <div>
            <span className="eyebrow">{t.badge}</span>
            <strong>{config.productName}</strong>
          </div>
        </div>
        <div className="header-controls">
          <button
            type="button"
            className="toolbar-button"
            aria-label={`${t.language}: ${locale === "ru" ? t.langRu : t.langEn}`}
            title={`${t.language}: ${locale === "ru" ? t.langRu : t.langEn}`}
            onClick={() => setLocale((current) => (current === "ru" ? "en" : "ru"))}
          >
            <GlobeIcon />
            <span>{locale === "ru" ? t.langRu : t.langEn}</span>
          </button>
          <button
            type="button"
            className="toolbar-button"
            aria-label={`${t.theme}: ${theme === "dark" ? t.dark : t.light}`}
            title={`${t.theme}: ${theme === "dark" ? t.dark : t.light}`}
            onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? <MoonIcon /> : <SunIcon />}
            <span>{theme === "dark" ? t.dark : t.light}</span>
          </button>
        </div>
      </header>

      {route.page === "home" ? (
        <section className="pricing-section" id="plans">
          <div className="section-copy">
            <h1>{t.pricingTitle}</h1>
            <p>{t.pricingText}</p>
          </div>
          <div className="pricing-grid">
            {plans.map((plan) => (
              <PlanCard key={plan.code} plan={plan} locale={locale} badge={plan.highlighted ? t.mostPopular : undefined} onSelect={() => openSubscribe(plan.code)} cta={t.choosePlan} />
            ))}
          </div>
        </section>
      ) : (
        <section className="checkout-layout">
          <PageBreadcrumbs
            items={[
              { label: t.crumbPlans, onClick: openHome, isCurrent: false },
              { label: t.crumbSubscribe, isCurrent: true }
            ]}
          />
          <div className="checkout-copy">
            <h1>{t.checkoutTitle}</h1>
            <p>{t.checkoutText}</p>
            <div className="plan-summary-card">
              <div className="plan-summary-header">
                <span className="plan-summary-label">{t.selectedPlan}</span>
                <strong>{localizedCurrentPlan.name}</strong>
              </div>
              <div className="plan-summary-price">
                <strong>{formatPrice(localizedCurrentPlan.price, locale)}</strong>
                <span>{localizedCurrentPlan.period === "/ month" ? t.perMonth : localizedCurrentPlan.period}</span>
              </div>
              <p className="plan-summary-description">{localizedCurrentPlan.description}</p>
              <ul className="plan-summary-features">
                {localizedCurrentPlan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
          <aside className="checkout-panel">
            <form onSubmit={submit} className="checkout-form">
              <label>
                <span>{t.fullName}</span>
                <input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder={locale === "ru" ? "Алекс Иванов" : "Alex Ivanov"} required />
              </label>
              <label>
                <span>{t.email}</span>
                <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="alex@example.com" required />
              </label>
              <button type="submit" disabled={submitting}>
                {submitting ? t.processing : t.subscribe}
              </button>
              <p className="status-line">{status || `${t.footerSupport}: ${config.supportEmail}`}</p>
            </form>
          </aside>
        </section>
      )}

      <footer className="site-footer">
        <div>
          <h3>{t.storageTitle}</h3>
          <p>{t.storageText}</p>
        </div>
        <div>
          <h3>{t.safetyTitle}</h3>
          <p>{t.safetyText}</p>
        </div>
        <div className="footer-signoff">{t.footerCopy}</div>
      </footer>
      <nav className="bottom-links" aria-label="Footer links">
        <span className="support-bottom-link">{t.footerSupport}</span>
        <span className="support-bottom-link">{t.footerTerms}</span>
        <span className="support-bottom-link">{t.footerPrivacy}</span>
        <span className="support-bottom-link">{t.footerStatus}</span>
      </nav>
    </main>
  );
}

function PageBreadcrumbs({
  items
}: {
  items: Array<{ label: string; isCurrent: boolean; onClick?: () => void }>;
}) {
  return (
    <nav className="page-breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} className="breadcrumb-item-wrap">
          {item.isCurrent ? (
            <span className="breadcrumb-item is-current" aria-current="page">
              {item.label}
            </span>
          ) : (
            <button type="button" className="breadcrumb-item" onClick={item.onClick}>
              {item.label}
            </button>
          )}
          {index < items.length - 1 ? <span className="breadcrumb-separator">/</span> : null}
        </div>
      ))}
    </nav>
  );
}

function PlanCard({
  plan,
  locale,
  badge,
  cta,
  onSelect
}: {
  plan: Plan;
  locale: Locale;
  badge?: string;
  cta: string;
  onSelect: () => void;
}) {
  const localizedPlan = localizePlan(plan, locale);

  return (
    <article className={`plan-card ${plan.highlighted ? "highlighted" : ""}`}>
      <div className="plan-head">
        <span className={`plan-badge-slot ${badge ? "" : "is-empty"}`}>{badge ?? "\u00A0"}</span>
        <p>{localizedPlan.name}</p>
        <strong>{formatPrice(localizedPlan.price, locale)}</strong>
        <span>{locale === "ru" ? "/ месяц" : plan.period}</span>
      </div>
      <p className="plan-description">{localizedPlan.description}</p>
      <ul>
        {localizedPlan.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <button type="button" onClick={onSelect}>
        {cta} {localizedPlan.name}
      </button>
    </article>
  );
}

function detectLocale(): Locale {
  const languages = navigator.languages ?? [navigator.language];
  return languages.some((language) => language.toLowerCase().startsWith("ru")) ? "ru" : "en";
}

function detectTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function parseRoute(pathname: string, plans: Plan[]): Route {
  const match = pathname.match(/^\/subscribe\/([^/]+)$/);
  if (!match) {
    return { page: "home" };
  }

  const planCode = plans.some((plan) => plan.code === match[1]) ? match[1] : plans[0]?.code ?? "pro";
  return { page: "subscribe", planCode };
}

function normalizePlans(sourcePlans: Plan[]): Plan[] {
  const sourceByCode = new Map(sourcePlans.map((plan) => [plan.code, plan]));

  return mockConfig.plans.map((fallbackPlan) => {
    const sourcePlan = sourceByCode.get(fallbackPlan.code);
    return sourcePlan ? { ...fallbackPlan, ...sourcePlan } : fallbackPlan;
  });
}

function intercept(action: () => void) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    action();
  };
}

function activateWithKeyboard(action: () => void) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };
}

function formatPrice(price: string, locale: Locale) {
  return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-US", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2
  }).format(Number(price));
}

function localizePlan(plan: Plan, locale: Locale): Plan {
  const localized = localizedPlans[locale][plan.code as keyof (typeof localizedPlans)[typeof locale]];
  if (!localized) {
    return plan;
  }

  return {
    ...plan,
    name: localized.name,
    description: localized.description,
    features: [...localized.features]
  };
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A7.5 7.5 0 119.5 4 6 6 0 0020 14.5z" />
    </svg>
  );
}
