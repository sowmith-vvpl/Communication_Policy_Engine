import { ArrowRight } from "lucide-react";
import logoImg from "../../vaibhav vyapaar.png";

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-6 py-12">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-1/3 h-[520px] w-[520px] rounded-full bg-primary/25 blur-[140px]" />
        <div className="absolute -right-40 top-1/4 h-[520px] w-[520px] rounded-full bg-info/20 blur-[160px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-success/10 blur-[160px]" />
        <div className="absolute inset-0 grid-bg opacity-40" />
      </div>

      {/* Auth card */}
      <div className="relative w-full max-w-[420px]">
        <div className="panel p-8">
          {/* Centered Logo */}
          <div className="mb-6 flex justify-center">
            <div className="flex w-full items-center justify-center rounded-xl bg-white px-8 py-5 shadow-md border border-white/20">
              <img src={logoImg} alt="Vaibhav Vyapaar" className="h-16 w-auto max-w-[320px] object-contain" />
            </div>
          </div>

          <div className="mb-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Secure sign in
            </div>
            <h2 className="mt-2 text-[24px] font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Enter your credentials to access the platform.
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = "/app";
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-[11.5px] font-medium text-muted-foreground">
                Work email
              </span>
              <input
                type="email"
                required
                defaultValue="admin@vaibhavvyapaar.com"
                className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2.5 text-[13.5px] outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 focus:bg-surface-2"
              />
            </label>
            <label className="block">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11.5px] font-medium text-muted-foreground">Password</span>
                <a className="text-[11px] text-primary/90 hover:underline" href="#">
                  Forgot?
                </a>
              </div>
              <input
                type="password"
                required
                defaultValue="••••••••••••"
                className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2.5 text-[13.5px] outline-none transition focus:border-primary/60 focus:bg-surface-2"
              />
            </label>

            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-4 py-2.5 text-[13.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)] transition hover:brightness-110"
            >
              Continue securely
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
