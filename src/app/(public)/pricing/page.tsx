import Link from "next/link";
import { Check, Zap, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Free",
    slug: "free",
    price: "$0",
    period: "forever",
    description: "For side projects and exploration.",
    features: ["1,000 requests/month", "1 API key", "60 req/min rate limit", "Basic analytics", "Email support"],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Pro",
    slug: "pro",
    price: "$29",
    period: "/month",
    description: "For growing teams and production apps.",
    features: ["100,000 requests/month", "10 API keys", "600 req/min rate limit", "Advanced analytics", "Priority support", "Usage alerts"],
    cta: "Get Pro",
    popular: true,
  },
  {
    name: "Enterprise",
    slug: "enterprise",
    price: "$299",
    period: "/month",
    description: "Unlimited scale with dedicated support.",
    features: ["Unlimited requests", "100 API keys", "6,000 req/min rate limit", "Full analytics suite", "SSO support", "Dedicated support", "Custom contracts"],
    cta: "Contact us",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex h-16 items-center justify-between px-6 border-b">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold">SaaS Platform</span>
        </Link>
        <Link href="/login" className="text-sm text-primary font-medium hover:underline">Sign in</Link>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h1 className="text-4xl font-bold mb-4">Simple, transparent pricing</h1>
          <p className="text-muted-foreground text-lg">Start free. Upgrade when you need to. No surprises.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.slug} className={`relative rounded-2xl border p-8 flex flex-col ${plan.popular ? "border-primary shadow-lg shadow-primary/10" : ""}`}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full">
                    Most popular
                  </span>
                </div>
              )}
              <div className="mb-6">
                <h2 className="text-xl font-bold mb-1">{plan.name}</h2>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className={`flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors ${
                  plan.popular
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border hover:bg-accent"
                }`}
              >
                {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-12">
          All plans include the core platform. Upgrade or cancel anytime.
        </p>
      </main>
    </div>
  );
}
