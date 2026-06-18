import { useParams } from "wouter";
import { useGetReport, useUpdateReport, useSignReport } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/shared/Badges";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Signature, Save, ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: report, isLoading } = useGetReport(Number(id));
  const updateMutation = useUpdateReport();
  const signMutation = useSignReport();
  const { toast } = useToast();

  const [findings, setFindings] = useState("");
  const [impression, setImpression] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [critical, setCritical] = useState(false);

  useEffect(() => {
    if (report) {
      setFindings(report.findings || "");
      setImpression(report.impression || "");
      setRecommendation(report.recommendation || "");
      setCritical(report.criticalFindings || false);
    }
  }, [report]);

  if (isLoading) {
    return <div className="p-8 space-y-6"><Skeleton className="h-32 w-full" /><Skeleton className="h-[500px] w-full" /></div>;
  }

  if (!report) return <div className="p-8">Report not found</div>;

  const isEditable = report.status !== "final" && report.status !== "cancelled";

  const handleSave = () => {
    updateMutation.mutate(
      { id: Number(id), data: { findings, impression, recommendation, criticalFindings: critical } },
      {
        onSuccess: () => toast({ title: "Report saved successfully" }),
        onError: () => toast({ title: "Error saving report", variant: "destructive" })
      }
    );
  };

  const handleSign = () => {
    signMutation.mutate(
      { id: Number(id) },
      {
        onSuccess: () => {
          toast({ title: "Report signed successfully", description: "Status updated to Final" });
        },
        onError: () => toast({ title: "Error signing report", variant: "destructive" })
      }
    );
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 text-muted-foreground mb-4">
        <Link href="/reports" className="hover:text-foreground transition-colors flex items-center gap-1 text-sm">
          <ChevronLeft className="w-4 h-4" /> Back to Reports
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{report.patientName}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground font-mono">
            <span className="text-primary font-bold">{report.studyModality}</span>
            <span>•</span>
            <span>Study ID: {report.studyId}</span>
            <span>•</span>
            <span>{report.studyDescription}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={report.status} />
          {isEditable && (
            <>
              <Button variant="outline" onClick={handleSave} disabled={updateMutation.isPending} className="gap-2">
                <Save className="w-4 h-4" /> {updateMutation.isPending ? "Saving..." : "Save Draft"}
              </Button>
              <Button onClick={handleSign} disabled={signMutation.isPending} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
                <Signature className="w-4 h-4" /> Sign Final
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="border-border shadow-sm">
          <CardHeader className="bg-muted/30 border-b border-border py-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">Diagnostic Report</CardTitle>
              <div className="flex items-center space-x-2">
                <Switch 
                  id="critical" 
                  checked={critical} 
                  onCheckedChange={setCritical}
                  disabled={!isEditable}
                  className={critical ? "data-[state=checked]:bg-red-500" : ""}
                />
                <Label htmlFor="critical" className={`text-sm font-medium ${critical ? 'text-red-500' : 'text-muted-foreground'}`}>
                  Flag Critical Findings
                </Label>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {critical && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-md flex gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <div className="text-sm font-medium">Critical findings flagged. This will alert the referring physician immediately upon signing.</div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Findings</Label>
              <Textarea 
                value={findings} 
                onChange={(e) => setFindings(e.target.value)}
                disabled={!isEditable}
                className="min-h-[200px] font-mono text-sm leading-relaxed resize-y bg-background"
                placeholder="Enter detailed findings..."
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Impression</Label>
              <Textarea 
                value={impression} 
                onChange={(e) => setImpression(e.target.value)}
                disabled={!isEditable}
                className="min-h-[100px] font-mono text-sm leading-relaxed resize-y bg-background font-medium"
                placeholder="Enter final impression..."
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Recommendation (Optional)</Label>
              <Textarea 
                value={recommendation} 
                onChange={(e) => setRecommendation(e.target.value)}
                disabled={!isEditable}
                className="min-h-[80px] font-mono text-sm leading-relaxed resize-y bg-background text-muted-foreground"
                placeholder="Enter clinical recommendations..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
