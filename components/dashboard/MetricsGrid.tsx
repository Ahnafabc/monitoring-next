import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/app/services/api";
import {
  Activity,
  HardDrive,
  Lock,
  Shield,
  Zap,
  Clock,
  Database,
  Users,
  Archive,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface MetricsGridProps {
  selectedServer: string | null;
  refreshTrigger: number;
  onRefresh: () => void;
}

export function MetricsGrid({
  selectedServer,
  refreshTrigger,
  onRefresh,
}: MetricsGridProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (selectedServer) {
        setLocalLoading(true);
        try {
          const data = await apiFetch(`/metrics/${selectedServer}`);
          setMetrics(data);
        } catch (err) {
          console.error("Failed to load metrics", err);
        } finally {
          setLocalLoading(false);
        }
      } else {
        setLocalLoading(false);
      }
    };

    loadData();
  }, [selectedServer, refreshTrigger]);

  const handleRefresh = async () => {
    if (!selectedServer) return;
    setIsRefreshing(true);
    try {
      await apiFetch('/servers/status', {
        method: 'POST',
        body: JSON.stringify({ serverId: selectedServer })
      });
      onRefresh();
    } catch (error) {
      console.error("Failed to refresh status", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (localLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 animate-pulse">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-32 bg-muted rounded-xl" />
        ))}
      </div>
    );
  }

  if (!selectedServer) return null;

  // Safe accessors - Now assuming nested 'health' and top-level 'backup'
  const health = metrics?.health;
  const backup = metrics?.backup;

  const status = health?.status || "UNKNOWN";
  const latency = health?.latency_ms ?? 0;
  const loginSuccess = health?.login_success ?? false;

  const connUsed = health?.connections?.used ?? 0;
  const connMax = health?.connections?.max ?? 100;
  const connActive = health?.connections?.active ?? 0;
  const connIdle = health?.connections?.idle ?? 0;
  const connPercent = Math.min(100, (connUsed / (connMax || 1)) * 100);

  const blocked = health?.locks?.blocked_queries ?? 0;
  const deadlocks = health?.locks?.deadlocks ?? 0;

  const cacheHit = health?.performance?.cache_hit_ratio ?? 0;
  const tps = health?.performance?.transaction_rate ?? 0;

  const dbSize = health?.storage?.db_size_mb ?? 0;

  // Backup Data
  const backupStatus = backup?.status || "UNKNOWN";
  const backupTime = backup?.time
    ? (() => {
        const d = new Date(backup.time);
        const day = d.getDate().toString().padStart(2, '0');
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const year = d.getFullYear().toString().slice(-2);
        const hours = d.getHours().toString().padStart(2, '0');
        const mins = d.getMinutes().toString().padStart(2, '0');
        return `${day}/${month}/${year}, ${hours}:${mins}`;
      })()
    : "-";
  const backupSize = backup?.backup_size_mb ?? 0;
  const backupDuration = backup?.duration_sec ?? 0;

  const renderBackupIcon = () => {
    if (backupStatus === "SUCCESS")
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (backupStatus === "FAILED")
      return <XCircle className="h-4 w-4 text-red-500" />;
    return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
  };

  return (
    <div className="space-y-4">
      {/* GRID LAYOUT: Adapts to 5 cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* 1. SYSTEM STATUS */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                <span className="sr-only">Refresh</span>
              </Button>
              <Activity
                className={`h-4 w-4 ${
                  status === "ONLINE" ? "text-green-500" : "text-red-500"
                }`}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div
                className={`text-2xl font-bold ${
                  status === "ONLINE" ? "text-green-600" : "text-red-600"
                }`}
              >
                {status}
              </div>
              {loginSuccess ? (
                <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                  Login OK
                </span>
              ) : (
                <span className="text-xs text-red-600 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full">
                  Login Fail
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Latency:{" "}
              <span className="font-medium text-foreground">{latency}ms</span>
            </div>
          </CardContent>
        </Card>

        {/* 2. CONNECTIONS */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connections</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-1">
              {connUsed}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / {connMax}
              </span>
            </div>
            <Progress value={connPercent} className="h-2 mb-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                Active:{" "}
                <span className="font-medium text-blue-500">{connActive}</span>
              </span>
              <span>
                Idle:{" "}
                <span className="font-medium text-slate-500">{connIdle}</span>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 3. PERFORMANCE */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Trans/sec</span>
                <span className="text-xl font-bold">{tps.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Cache Hit</span>
                <span className="text-sm font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded">
                  {cacheHit.toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. STORAGE & LOCKS */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Storage & Locks
            </CardTitle>
            <HardDrive className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-3">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span className="text-xl font-bold">
                {dbSize}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  MB
                </span>
              </span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 px-2 py-1 rounded border border-red-100 dark:border-red-900/50">
                <Lock className="h-3 w-3" />
                Deadlocks: <b>{deadlocks}</b>
              </div>
              <div className="flex items-center gap-1.5 text-xs bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-1 rounded border border-orange-100 dark:border-orange-900/50">
                <Shield className="h-3 w-3" />
                Blocked: <b>{blocked}</b>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 5. BACKUP STATUS (NEW) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Latest Backup</CardTitle>
            <Archive className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              {renderBackupIcon()}
              <span className="text-lg font-bold">{backupStatus}</span>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Last Run:</span>
                <span className="font-medium text-foreground">
                  {backupTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Size:</span>
                <span className="font-medium text-foreground">
                  {backupSize} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium text-foreground">
                  {backupDuration}s
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
