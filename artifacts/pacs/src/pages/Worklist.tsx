import { useGetWorklist } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PriorityBadge, StatusBadge } from "@/components/shared/Badges";
import { Link } from "wouter";
import { Timer, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";

export default function Worklist() {
  const { data: worklist, isLoading } = useGetWorklist();
  const [, setTick] = useState(0);

  // Force re-render every minute for live timers
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Radiologist Worklist</h1>
        <p className="text-muted-foreground mt-1">Priority-ordered studies assigned to you</p>
      </div>

      <div className="border border-border rounded-md bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Priority</TableHead>
              <TableHead>Patient / UHID</TableHead>
              <TableHead>Modality & Area</TableHead>
              <TableHead>Time in Queue</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : worklist?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  Your worklist is empty. Good job!
                </TableCell>
              </TableRow>
            ) : (
              worklist?.map((item) => (
                <TableRow key={item.id} className={`hover:bg-muted/50 transition-colors ${item.priority === 'stat' || item.priority === 'emergency' ? 'bg-red-500/5 dark:bg-red-500/10' : ''}`}>
                  <TableCell><PriorityBadge priority={item.priority} /></TableCell>
                  <TableCell>
                    <div className="font-medium">{item.patientName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{item.patientUhid}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm font-bold text-primary">{item.modality}</div>
                    <div className="text-xs text-muted-foreground">{item.bodyPart}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <Timer className={`w-4 h-4 ${item.turnaroundMinutes && item.turnaroundMinutes > 120 ? 'text-red-500' : 'text-muted-foreground'}`} />
                      {item.assignedAt ? formatDistanceToNowStrict(new Date(item.assignedAt)) : "Unknown"}
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                  <TableCell className="text-right">
                    <Link href={`/studies/${item.studyId}`} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring border border-transparent bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm h-8 px-3 gap-1.5">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
