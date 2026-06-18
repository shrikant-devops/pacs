import { useListStudies } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PriorityBadge, StatusBadge } from "@/components/shared/Badges";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function Studies() {
  const [search, setSearch] = useState("");
  const { data: studies, isLoading } = useListStudies({ search });

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Studies Worklist</h1>
          <p className="text-muted-foreground mt-1">Manage and access patient imaging studies</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by Patient Name or UHID..." 
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="border border-border rounded-md bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Patient / UHID</TableHead>
              <TableHead>Modality</TableHead>
              <TableHead>Body Part</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Study Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : studies?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  No studies found
                </TableCell>
              </TableRow>
            ) : (
              studies?.map((study) => (
                <TableRow key={study.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell>
                    <div className="font-medium text-foreground">{study.patientName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{study.patientUhid}</div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm font-semibold text-primary">{study.modality}</span>
                  </TableCell>
                  <TableCell>{study.bodyPart}</TableCell>
                  <TableCell><PriorityBadge priority={study.priority} /></TableCell>
                  <TableCell><StatusBadge status={study.status} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {study.studyDate ? format(new Date(study.studyDate), "MMM d, yyyy HH:mm") : "Unknown"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/studies/${study.id}`} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3">
                      View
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
