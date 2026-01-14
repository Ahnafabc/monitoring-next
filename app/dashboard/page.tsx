"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "../shared/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Database, LogOut } from "lucide-react";

// Components
import { UserStatsCard } from "@/components/dashboard/UserStatsCard";
import { ServerControlPanel } from "@/components/dashboard/ServerControlPanel";
import { MetricsGrid } from "@/components/dashboard/MetricsGrid";
import { BackupHistoryTable } from "@/components/dashboard/BackupHistoryTable";
import { MetricsHistoryCharts } from "@/components/dashboard/MetricsHistoryCharts";

// Dashboard Content Manager

function DashboardContent() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  
  // Refresh triggers
  const [metricsRefreshTrigger, setMetricsRefreshTrigger] = useState(0);
  const [logsRefreshTrigger, setLogsRefreshTrigger] = useState(0);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-6 space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary p-2">
              <Database className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">
                DB Monitoring Dashboard
              </h1>
              <p className="text-muted-foreground">
                Monitor and manage your database systems
              </p>
            </div>
          </div>

          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* USER INFO */}
        {user && <UserStatsCard user={user} />}

        {/* SERVER SELECT & CONTROLS */}
        <ServerControlPanel
          selectedServer={selectedServer}
          onServerChange={setSelectedServer}
          onBackupComplete={() => {
            setLogsRefreshTrigger((prev) => prev + 1);
            setMetricsRefreshTrigger((prev) => prev + 1);
          }}
        />

        {/* METRICS CARDS */}
        <MetricsGrid 
          selectedServer={selectedServer} 
          refreshTrigger={metricsRefreshTrigger}
          onRefresh={() => setMetricsRefreshTrigger((prev) => prev + 1)}
        />

        {/* METRICS HISTORY CHARTS */}
        <MetricsHistoryCharts selectedServer={selectedServer} />

        {/* BACKUP HISTORY */}
        {selectedServer && (
           <BackupHistoryTable
             selectedServer={selectedServer}
             refreshTrigger={logsRefreshTrigger}
           />
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
