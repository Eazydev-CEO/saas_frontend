import Link from "next/link";
import { ArrowRight, Zap, Shield, BarChart3, Key, Layers, Clock } from "lucide-react";

const features = [
  { icon: Shield, title: "Secure by default", desc: "JWT auth, hashed API keys, role-based access, and refresh token rotation built in." },
  { icon: BarChart3, title: "Usage analytics", desc: "Real-time dashboards with daily and monthly charts. Know exactly how your API is being used." },
  { icon: Key, title: "API key management", desc: "Generate, rotate, and revoke API keys with plan-based limits and usage tracking." },
  { icon: Layers, title: "Subscription tiers", desc: "Free, Pro, and Enterprise plans with quota enforcement and automatic expiry handling." },
  { icon: Clock, title: "Rate limiting", desc: "Redis-backed, plan-scoped rate limiting. Different buckets per tier, per minute." },
  { icon: Zap, title: "Container ready", desc: "Dockerized, with Celery workers, PostgreSQL, Redis, and Nginx defined in compose." },
];

// The API docs are served by the backend, not by this app, so the link is built
// from the same base URL the API client uses.
const apiDocsUrl = `${(process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8001/api/v1").replace("/api/v1", "")}/api/docs/`;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between px-6 border-b bg-background/80 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold">SaaS Platform</span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
          <Link href="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground transition-colors">Sign in</Link>
          <Link href="/register" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Get started <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>
        <Link href="/login" className="md:hidden text-sm text-primary font-medium">Sign in</Link>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs text-muted-foreground mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Production-grade SaaS backend platform
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-3xl mx-auto leading-tight">
          The backend your SaaS{" "}
          <span className="text-primary">deserves</span>
        </h1>
        <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
          Auth, subscriptions, API keys, analytics, and rate limiting — all pre-built and production-ready. Ship your product, not the plumbing.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/register" className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Start for free <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={apiDocsUrl} className="inline-flex items-center gap-2 rounded-md border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors">
            View API docs
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16 px-6 pb-24 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Everything included</h2>
          <p className="text-muted-foreground">Built for developers who want to ship fast without cutting corners.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border bg-card p-6 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t px-6 py-20 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to build?</h2>
        <p className="text-muted-foreground mb-8">Sign up free and explore the dashboard in under a minute.</p>
        <Link href="/register" className="inline-flex items-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
          Create your account <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t px-6 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} SaaS Platform. Built with Next.js 15 + Django.
      </footer>
    </div>
  );
}
