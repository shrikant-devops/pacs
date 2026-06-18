import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertCircle, CheckCircle2, Clock, Users, Database } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return <div className="p-8 space-y-6">
      <Skeleton className="h-10 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    </div>;
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-muted-foreground mt-1">System overview and daily metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Studies Today" 
          value={stats?.totalStudiesToday ?? 0} 
          icon={<Activity className="w-5 h-5 text-blue-500" />}
        />
        <MetricCard 
          title="Pending Reports" 
          value={stats?.pendingStudies ?? 0} 
          icon={<Clock className="w-5 h-5 text-yellow-500" />}
        />
        <MetricCard 
          title="Critical Findings" 
          value={stats?.criticalFindings ?? 0} 
          icon={<AlertCircle className="w-5 h-5 text-red-500" />}
        />
        <MetricCard 
          title="Avg Turnaround" 
          value={`${stats?.avgTurnaroundHours ?? 0}h`} 
          icon={<CheckCircle2 className="w-5 h-5 text-green-500" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Storage Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="p-4 bg-primary/10 rounded-full">
                <Database className="w-8 h-8 text-primary" />
              </div>
              <div>
                <div className="text-3xl font-bold">{stats?.storageUsedGb ?? 0} GB</div>
                <div className="text-sm text-muted-foreground">Active DICOM Storage</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
