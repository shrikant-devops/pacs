import { useListHospitals } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Building2, MapPin, Database } from "lucide-react";
import { format } from "date-fns";

export default function Hospitals() {
  const { data: hospitals, isLoading } = useListHospitals();

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facilities</h1>
          <p className="text-muted-foreground mt-1">Manage hospital and imaging center network</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Add Facility
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="border border-border rounded-xl bg-card p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="pt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>
          ))
        ) : hospitals?.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground bg-card border border-border rounded-xl">
            No facilities configured.
          </div>
        ) : (
          hospitals?.map((hospital) => {
            const used = hospital.usedStorageGb || 0;
            const quota = hospital.storageQuotaGb || 1000;
            const percentage = Math.min(100, Math.round((used / quota) * 100));
            
            return (
              <div key={hospital.id} className="border border-border rounded-xl bg-card hover:border-primary/50 transition-colors shadow-sm flex flex-col">
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg text-primary mt-1">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{hospital.name}</h3>
                        <div className="text-sm text-muted-foreground capitalize mt-0.5">{hospital.type.replace('_', ' ')}</div>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${hospital.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>
                      {hospital.status}
                    </span>
                  </div>
                  
                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {(hospital.city || hospital.country) && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> 
                        {hospital.city}{hospital.city && hospital.country ? ', ' : ''}{hospital.country}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="px-6 py-4 bg-muted/30 border-t border-border mt-auto">
                  <div className="flex justify-between items-end mb-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Database className="w-4 h-4 text-primary" /> Storage
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {used} / {quota} GB
                    </div>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${percentage > 90 ? 'bg-red-500' : percentage > 75 ? 'bg-yellow-500' : 'bg-primary'}`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
