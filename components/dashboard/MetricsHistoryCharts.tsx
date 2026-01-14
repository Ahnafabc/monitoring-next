"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { apiFetch } from "@/app/services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { Button } from "@/components/ui/button";

interface MetricsHistoryChartsProps {
  selectedServer: string | null;
}

interface HistoryPoint {
  time: string;
  connections: {
    used: number;
    max: number;
    active: number;
    idle: number;
  };
  performance: {
    cache_hit_ratio: number;
    transaction_rate: number;
  };
  storage: {
    db_size_mb: number;
  };
  locks: {
    blocked_queries: number;
    deadlocks: number;
  };
}

interface FormattedHistoryPoint {
  timestamp: string;
  time_short: string;
  tps: number;
  cache_hit: number;
  connections: number;
  active_conn: number;
  db_size: number;
  blocked: number;
  deadlocks: number;
}

export function MetricsHistoryCharts({
  selectedServer,
}: MetricsHistoryChartsProps) {
  const [data, setData] = useState<FormattedHistoryPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("24"); // 24, 72, 168

  useEffect(() => {
    if (!selectedServer) return;

    const loadHistory = async () => {
      setLoading(true);
      try {
        const response = await apiFetch(
          `/metrics/history/${selectedServer}?hours=${timeRange}`
        );
        
        // Response format: { server_id, points, data: [ ...timeline ] }
        const historyData = response.data || [];

        const formatted = historyData.map((item: HistoryPoint) => ({
          timestamp: new Date(item.time).toLocaleString(),
          time_short: new Date(item.time).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          // New Structure Mappings
          tps: item.performance?.transaction_rate || 0,
          cache_hit: item.performance?.cache_hit_ratio || 0,
          connections: item.connections?.used || 0,
          active_conn: item.connections?.active || 0,
          db_size: item.storage?.db_size_mb || 0,
          blocked: item.locks?.blocked_queries || 0,
          deadlocks: item.locks?.deadlocks || 0,
        }));

        setData(formatted);
      } catch (err) {
        console.error("Failed to load history", err);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [selectedServer, timeRange]);

  if (!selectedServer) return null;

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Performance Trends</CardTitle>
            <CardDescription>Historical metrics over time</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant={timeRange === "24" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("24")}
            >
              1 Day
            </Button>
            <Button
              variant={timeRange === "72" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("72")}
            >
              3 Days
            </Button>
            <Button
              variant={timeRange === "168" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("168")}
            >
              7 Days
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {loading ? (
          <div className="h-[300px] bg-muted rounded animate-pulse" />
        ) : (
          <>
            {/* CHART 1: Performance (TPS & Cache Hit) */}
            <div className="h-[300px] w-full">
              <h3 className="text-sm font-medium mb-4 text-muted-foreground">
                Performance Metrics
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorTps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCache" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time_short" />
                  <YAxis yAxisId="left" label={{ value: 'TPS', angle: -90, position: 'insideLeft' }} />
                  <YAxis yAxisId="right" orientation="right" unit="%" label={{ value: 'Cache Hit', angle: 90, position: 'insideRight' }} />
                  <Tooltip labelStyle={{ color: "black" }} />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="tps"
                    stroke="#8884d8"
                    fillOpacity={1}
                    fill="url(#colorTps)"
                    name="Transactions/sec"
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="cache_hit"
                    stroke="#82ca9d"
                    fillOpacity={1}
                    fill="url(#colorCache)"
                    name="Cache Hit Ratio"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* CHART 2: Connections */}
            <div className="h-[250px] w-full">
              <h3 className="text-sm font-medium mb-4 text-muted-foreground">
                Connections Usage
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time_short" />
                  <YAxis />
                  <Tooltip labelStyle={{ color: "black" }} />
                  <Legend />
                  <Line
                    type="stepAfter"
                    dataKey="connections"
                    stroke="#ff7300"
                    strokeWidth={2}
                    name="Used Connections"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="active_conn"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Active Queries"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* CHART 3: Storage */}
            <div className="h-[250px] w-full">
              <h3 className="text-sm font-medium mb-4 text-muted-foreground">
                Storage Growth
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorStorage" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0891b2" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time_short" />
                  <YAxis unit=" MB" />
                  <Tooltip labelStyle={{ color: "black" }} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="db_size"
                    stroke="#0891b2"
                    fillOpacity={1}
                    fill="url(#colorStorage)"
                    name="Database Size"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* CHART 4: Locks & Deadlocks */}
            <div className="h-[250px] w-full pb-8">
              <h3 className="text-sm font-medium mb-4 text-muted-foreground">
                Locks & Deadlocks
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time_short" />
                  <YAxis />
                  <Tooltip labelStyle={{ color: "black" }} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="blocked"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Blocked Queries"
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="deadlocks"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Deadlocks"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
