import React from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";

export default function InlineSignInNotice({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const [pathname] = useLocation();
  const search = useSearch();
  const returnTo = encodeURIComponent(`${pathname}${search ? `?${search}` : ""}`);

  return (
    <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 mb-8">
      <h2 className="font-serif text-2xl font-light text-foreground mb-3">{title}</h2>
      <p className="text-base text-muted-foreground leading-relaxed mb-6">{description}</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button asChild className="min-h-11"><Link href={`/login?returnTo=${returnTo}`}>Sign in to practice</Link></Button>
        <Button asChild variant="outline" className="min-h-11"><Link href={`/signup?returnTo=${returnTo}`}>Create your private space</Link></Button>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mt-4">
        By continuing, you agree to our <Link href="/legal/terms" className="underline underline-offset-2">Terms</Link> and <Link href="/legal/privacy" className="underline underline-offset-2">Privacy Policy</Link>. Lifewoven uses Manus for secure sign-in and AI services.
      </p>
    </section>
  );
}
