import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect, useRef } from "react";

/**
 * Returns the current user's beta/paid access status.
 * hasAccess = true  → full features unlocked (beta OR paid OR admin)
 * isExpired = true  → beta expired with no paid/admin access → show upgrade prompt
 * daysLeft = null  → no active beta countdown (not a zero-day beta window)
 */
export function useBetaAccess() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.beta.myAccess.useQuery(undefined, {
    enabled: !!user,
    staleTime: 60_000,
  });
  const claimFreeAccess = trpc.beta.claimFreeAccess.useMutation({
    onSuccess: async () => {
      await Promise.all([
        utils.beta.myAccess.invalidate(),
        utils.store.getAccess.invalidate(),
        utils.store.getProducts.invalidate(),
        utils.auth.me.invalidate(),
      ]);
    },
  });
  const claimedForUser = useRef<number | null>(null);

  useEffect(() => {
    if (!user?.id || claimedForUser.current === user.id || claimFreeAccess.isPending) return;
    claimedForUser.current = user.id;
    claimFreeAccess.mutate();
  }, [claimFreeAccess, user?.id]);

  const hasAccess = !!user && (data?.hasAccess ?? false);
  const access = user ? (data?.access ?? null) : null;
  // Paid/admin access survives an old beta record's expiry. The server remains
  // authoritative: the countdown is presentation, never an entitlement gate.
  const isExpired = !!access?.expired && !hasAccess;
  const remainingMs = access && !access.expired
    ? new Date(access.expiresAt).getTime() - Date.now()
    : 0;
  // Dashboard uses null to hide the badge. A missing/expired record must not
  // masquerade as "0d beta", nor should a stale query produce negative days.
  const daysLeft = remainingMs > 0 ? Math.ceil(remainingMs / 86_400_000) : null;

  return { hasAccess, isExpired, access, daysLeft, isLoading };
}
