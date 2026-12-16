import React, { Suspense, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import Nav from "@/components/Nav";
import { Button } from "@/components/ui/button";
import {
  privatePracticeIntroduction,
  type PracticeIntroduction,
} from "@/data/practiceAccess";

function CheckingPracticeSession() {
  return (
    <main className="min-h-screen bg-background grid place-items-center px-6">
      <p role="status" className="text-sm text-muted-foreground">Opening your private space…</p>
    </main>
  );
}

export default function PracticeAccessBoundary({
  children,
  introduction = privatePracticeIntroduction,
}: {
  children: ReactNode;
  introduction?: PracticeIntroduction;
}) {
  const { loading, isAuthenticated } = useAuth();
  const [pathname] = useLocation();
  const search = useSearch();
  const returnTo = encodeURIComponent(`${pathname}${search ? `?${search}` : ""}`);

  // Do not mount children (including lazy page imports) until auth resolves.
  // A blur, hidden DOM, or save-only gate would still expose the blueprint.
  if (loading) return <CheckingPracticeSession />;
  if (isAuthenticated) {
    return <Suspense fallback={<CheckingPracticeSession />}>{children}</Suspense>;
  }

  return (
    <div className="structural-shell min-h-screen bg-background">
      <Nav />
      <main className="container max-w-2xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-foreground mb-4">{introduction.name}</h1>
        <p className="text-base text-foreground/85 leading-relaxed mb-4">{introduction.definition}</p>
        <p className="text-base text-muted-foreground leading-relaxed mb-8">{introduction.teaser}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild className="min-h-11"><Link href={`/login?returnTo=${returnTo}`}>Sign in to practice</Link></Button>
          <Button asChild variant="outline" className="min-h-11"><Link href={`/signup?returnTo=${returnTo}`}>Create your private space</Link></Button>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-4 max-w-lg">
          By continuing, you agree to our <Link href="/legal/terms" className="underline underline-offset-2">Terms</Link> and <Link href="/legal/privacy" className="underline underline-offset-2">Privacy Policy</Link>. Lifewoven uses Manus for secure sign-in and AI services.
        </p>
      </main>
    </div>
  );
}
