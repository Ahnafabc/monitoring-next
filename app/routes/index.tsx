"use client";

import Dashboard from "../dashboard/page";
import ProtectedRoute from "../shared/ProtectedRoute";

const ProtectedPage = ({ children }: { children: React.ReactNode }) => {
  return <ProtectedRoute redirectTo={`/`}>{children}</ProtectedRoute>;
};

export const appRoutes: any[] = [
  {
    path: "/dashboard",
    element: (
      <ProtectedPage>
        <Dashboard />
      </ProtectedPage>
    ),
  },
];
