"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import type { ProtectedRouteProps } from "../types";

/**
 * ProtectedRoute component
 *
 * Conditionally renders its children based on the user's authentication status.
 * If the user is not authenticated, it redirects to a specified path (default: "/").
 *
 * @param props - Component props
 * @param props.children - Page content to render if authenticated
 * @param props.redirectTo - Optional redirect path if the user is not authenticated (default: "/")
 *
 * @returns JSX element: either the children or null (redirect happens via useEffect)
 *
 * @example
 * <ProtectedRoute>
 *   <DashboardPage />
 * </ProtectedRoute>
 *
 * @example
 * <ProtectedRoute redirectTo="/welcome">
 *   <DashboardPage />
 * </ProtectedRoute>
 */
export default function ProtectedRoute({
  children,
  redirectTo = "/",
}: Omit<ProtectedRouteProps, "isAuthenticated">) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router]);

  // Don't render anything while loading or if not authenticated
  if (isLoading || !isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
