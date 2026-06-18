import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/AppLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Studies from "@/pages/Studies";
import StudyDetail from "@/pages/StudyDetail";
import Patients from "@/pages/Patients";
import PatientDetail from "@/pages/PatientDetail";
import Reports from "@/pages/Reports";
import ReportDetail from "@/pages/ReportDetail";
import Worklist from "@/pages/Worklist";
import Analytics from "@/pages/Analytics";
import Users from "@/pages/Users";
import Hospitals from "@/pages/Hospitals";
import AuditLogs from "@/pages/AuditLogs";
import Settings from "@/pages/Settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, fullScreen = false }: { component: React.ComponentType, fullScreen?: boolean }) {
  const token = localStorage.getItem("pacs_token");
  
  if (!token) {
    return <Redirect to="/login" />;
  }

  if (fullScreen) {
    return <Component />;
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>
      
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/worklist"><ProtectedRoute component={Worklist} /></Route>
      <Route path="/studies"><ProtectedRoute component={Studies} /></Route>
      <Route path="/studies/:id"><ProtectedRoute component={StudyDetail} fullScreen={true} /></Route>
      <Route path="/patients"><ProtectedRoute component={Patients} /></Route>
      <Route path="/patients/:id"><ProtectedRoute component={PatientDetail} /></Route>
      <Route path="/reports"><ProtectedRoute component={Reports} /></Route>
      <Route path="/reports/:id"><ProtectedRoute component={ReportDetail} /></Route>
      
      <Route path="/analytics"><ProtectedRoute component={Analytics} /></Route>
      <Route path="/users"><ProtectedRoute component={Users} /></Route>
      <Route path="/hospitals"><ProtectedRoute component={Hospitals} /></Route>
      <Route path="/audit-logs"><ProtectedRoute component={AuditLogs} /></Route>
      <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
