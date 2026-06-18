import { useParams } from "wouter";
import { useGetPatient, useGetPatientStudies } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCircle, Phone, Mail, Activity, ShieldPlus, Calendar } from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/shared/Badges";
import { format } from "date-fns";
import { Link } from "wouter";

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: patient, isLoading: loadingPatient } = useGetPatient(Number(id));
  const { data: studies, isLoading: loadingStudies } = useGetPatientStudies(Number(id));

  if (loadingPatient) {
    return <div className="p-8 space-y-6"><Skeleton className="h-64 w-full" /><Skeleton className="h-96 w-full" /></div>;
  }

  if (!patient) return <div className="p-8">Patient not found</div>;

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row gap-6">
        <Card className="flex-1 bg-card border-border shadow-sm">
          <CardHeader className="pb-4 flex flex-row items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <UserCircle className="w-10 h-10" />
            </div>
            <div>
              <CardTitle className="text-2xl">{patient.firstName} {patient.lastName}</CardTitle>
              <div className="text-muted-foreground font-mono mt-1 text-sm">{patient.uhid}</div>
              <div className="flex gap-2 mt-2">
                <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded text-xs capitalize">{patient.gender}</span>
                <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded text-xs">{patient.dateOfBirth}</span>
                {patient.bloodGroup && (
                  <span className="px-2 py-0.5 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 font-bold rounded text-xs">{patient.bloodGroup}</span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-border">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Contact Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> {patient.phone || "N/A"}</div>
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /> {patient.email || "N/A"}</div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Insurance</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><ShieldPlus className="w-4 h-4 text-muted-foreground" /> {patient.insuranceProvider || "N/A"}</div>
                <div className="text-muted-foreground pl-6">Policy: {patient.insurancePolicyNumber || "N/A"}</div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Emergency</h4>
              <div className="space-y-2 text-sm">
                <div className="font-medium">{patient.emergencyContactName || "N/A"}</div>
                <div className="text-muted-foreground flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> {patient.emergencyContactPhone || "N/A"}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" /> Study History
        </h3>
        
        <div className="relative border-l-2 border-border ml-3 space-y-6 pb-4">
          {loadingStudies ? (
             <div className="ml-6 space-y-4">
               <Skeleton className="h-24 w-full max-w-2xl" />
               <Skeleton className="h-24 w-full max-w-2xl" />
             </div>
          ) : studies?.length === 0 ? (
            <div className="ml-6 text-muted-foreground text-sm py-4">No studies recorded for this patient.</div>
          ) : (
            studies?.map((study) => (
              <div key={study.id} className="relative ml-8">
                <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-background border-2 border-primary flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                </div>
                <Card className="max-w-3xl hover:border-primary/50 transition-colors">
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-primary font-mono bg-primary/10 px-2 py-0.5 rounded text-sm">{study.modality}</span>
                        <span className="font-medium text-foreground">{study.bodyPart}</span>
                        <PriorityBadge priority={study.priority} />
                      </div>
                      <p className="text-sm text-muted-foreground">{study.description || "No description provided."}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {study.studyDate ? format(new Date(study.studyDate), "PPP") : "N/A"}</span>
                        <span>Dr. {study.referringPhysician || "Unknown"}</span>
                      </div>
                    </div>
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-4">
                      <StatusBadge status={study.status} />
                      <Link href={`/studies/${study.id}`} className="text-sm text-primary hover:underline font-medium">
                        View Images →
                      </Link>
                    </div>
                  </div>
                </Card>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
