import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { apiFetch } from "@/app/services/api";

interface BackupLog {
  id: string;
  time: string;
  status: string;
  duration_sec: number;
  backup_size_mb: number;
  triggered_by: string;
}

interface BackupHistoryTableProps {
  selectedServer: string | null;
  refreshTrigger: number;
}

export function BackupHistoryTable({
  selectedServer,
  refreshTrigger
}: BackupHistoryTableProps) {
  const [logs, setLogs] = useState<BackupLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Reset page to 1 if server changes
    setPage(1);
  }, [selectedServer]);

  useEffect(() => {
    const loadBackupLogs = async () => {
      if (!selectedServer) return;
      setLoading(true);
      try {
        const data = await apiFetch(`/servers/backup?serverId=${selectedServer}&page=${page}&limit=5`);
        setLogs(data.data || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error("Failed to load backup logs", err);
      } finally {
        setLoading(false);
      }
    };

    loadBackupLogs();
  }, [selectedServer, page, refreshTrigger]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup History</CardTitle>
        <CardDescription>Recent backups for this server</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading history...</p>
        ) : logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No backups found.</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left font-medium">Time</th>
                    <th className="p-3 text-left font-medium">Status</th>
                    <th className="p-3 text-left font-medium">Duration</th>
                    <th className="p-3 text-left font-medium">Size</th>
                    <th className="p-3 text-left font-medium">Triggered By</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b last:border-0 hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        {new Date(log.time).toLocaleString()}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            log.status?.toLowerCase() === "success"
                              ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
                              : log.status?.toLowerCase() === "failed" ||
                                log.status?.toLowerCase() === "failure"
                              ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
                              : "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800"
                          }`}
                        >
                          {log.status?.toLowerCase() === "success" && (
                            <CheckCircle className="h-3 w-3" />
                          )}
                          {(log.status?.toLowerCase() === "failed" ||
                            log.status?.toLowerCase() === "failure") && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {log.status?.toLowerCase() !== "success" &&
                            log.status?.toLowerCase() !== "failed" &&
                            log.status?.toLowerCase() !== "failure" && (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                          <span className="capitalize">{log.status}</span>
                        </span>
                      </td>
                      <td className="p-3">
                        {log.duration_sec ? `${log.duration_sec}s` : "0"}
                      </td>
                      <td className="p-3">
                        {log.backup_size_mb
                          ? `${log.backup_size_mb} MB`
                          : "0"}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {log.triggered_by || "System"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-end space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
