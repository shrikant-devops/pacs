import { useParams, Link } from "wouter";
import { useGetStudy } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/shared/Badges";
import { ArrowLeft, Maximize, Target, MousePointer2, ZoomIn, Contrast } from "lucide-react";

export default function StudyDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: study, isLoading } = useGetStudy(Number(id));

  if (isLoading) {
    return <div className="p-8"><Skeleton className="h-[80vh] w-full" /></div>;
  }

  if (!study) {
    return <div className="p-8">Study not found</div>;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-black text-gray-300">
      <div className="flex-none p-3 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/studies" className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex flex-col">
            <span className="text-white font-semibold flex items-center gap-2">
              {study.patientName} 
              <span className="text-gray-500 font-mono text-xs">{study.patientUhid}</span>
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-2">
              {study.studyDate} • {study.modality} • {study.bodyPart}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <PriorityBadge priority={study.priority} />
          <StatusBadge status={study.status} />
          <Link href={`/reports/${study.reportId || 'new'}?studyId=${study.id}`}>
            <Button variant="default" size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
              {study.reportId ? "View Report" : "Write Report"}
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-16 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-4 gap-4">
          <ToolButton icon={MousePointer2} active />
          <ToolButton icon={Contrast} />
          <ToolButton icon={ZoomIn} />
          <ToolButton icon={Target} />
          <ToolButton icon={Maximize} />
        </div>
        
        <div className="flex-1 p-2 bg-black relative">
          <div className="absolute top-4 left-4 text-xs font-mono text-gray-500 z-10 space-y-1">
            <div>Img 1/64</div>
            <div>WW: 400 WL: 40</div>
            <div>Thickness: 5.00 mm</div>
          </div>
          
          <div className="absolute top-4 right-4 text-xs font-mono text-gray-500 z-10 text-right space-y-1">
            <div>{study.patientName}</div>
            <div>{study.patientUhid}</div>
            <div>{study.studyDate}</div>
          </div>

          <div className="w-full h-full grid grid-cols-2 grid-rows-3 gap-1">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 rounded flex items-center justify-center overflow-hidden border border-gray-800/50">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent mix-blend-overlay"></div>
                <div className="w-3/4 h-3/4 rounded-[40%] bg-gradient-to-tr from-gray-700 via-gray-400 to-gray-800 opacity-60 blur-sm mix-blend-screen transform rotate-12"></div>
                {i === 1 && (
                  <>
                    <div className="absolute left-0 w-full h-[1px] bg-cyan-500/30"></div>
                    <div className="absolute top-0 h-full w-[1px] bg-cyan-500/30"></div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ icon: Icon, active = false }: { icon: any, active?: boolean }) {
  return (
    <button className={`p-2 rounded-lg transition-colors ${active ? 'bg-primary/20 text-cyan-400' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}`}>
      <Icon className="w-5 h-5" />
    </button>
  );
}
