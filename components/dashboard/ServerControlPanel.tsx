import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/app/services/api";

interface ServerControlPanelProps {
  selectedServer: string | null;
  onServerChange: (serverId: string) => void;
  onBackupComplete: () => void;
}

export function ServerControlPanel({
  selectedServer,
  onServerChange,
  onBackupComplete,
}: ServerControlPanelProps) {
  const [servers, setServers] = useState<any[]>([]);
  const [backupStatus, setBackupStatus] = useState<"idle" | "backing-up" | "success" | "error">("idle");

  // Load Servers
  useEffect(() => {
    const loadServers = async () => {
      try {
        const data = await apiFetch("/servers");
        setServers(data);

        // Auto-select first server if none selected and servers exist
        if (data.length > 0 && !selectedServer) {
          onServerChange(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load servers", err);
      }
    };

    loadServers();
  }, []); // Only run on mount. 
  // NOTE: In a real app we might want to dependency checked here, 
  // but we want to avoid infinite loops if onServerChange changes.
  // Assuming onServerChange is stable or wrapped in useCallback by parent if needed.

  const handleBackup = async () => {
    if (!selectedServer) return;
    setBackupStatus("backing-up");
    try {
      await apiFetch('/servers/backup', {
        method: 'POST',
        body: JSON.stringify({ serverId: selectedServer })
      });
      setBackupStatus("success");
      onBackupComplete();
      setTimeout(() => {
        setBackupStatus("idle");
      }, 2000);
    } catch (error) {
      console.error("Backup failed", error);
      setBackupStatus("error");
      setTimeout(() => {
        setBackupStatus("idle");
      }, 3000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Database</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-4 items-center">
        <select
          className="border rounded-md px-3 py-2 w-full max-w-sm"
          value={selectedServer ?? ""}
          onChange={(e) => onServerChange(e.target.value)}
        >
          {servers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <Button
          disabled={
            backupStatus === "backing-up" ||
            backupStatus === "success" ||
            !selectedServer
          }
          onClick={handleBackup}
          variant={backupStatus === "error" ? "destructive" : "default"}
        >
          {backupStatus === "idle" && "Create Backup"}
          {backupStatus === "backing-up" && "Backing up..."}
          {backupStatus === "success" && "Backup Created!"}
          {backupStatus === "error" && "Backup Failed"}
        </Button>

      </CardContent>
    </Card>
  );
}
