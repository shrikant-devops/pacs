import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Activity, 
  Users, 
  FileText, 
  ListTodo,
  BarChart3,
  Building2,
  ShieldAlert,
  Settings,
  LogOut
} from "lucide-react";
import { useLogout, useGetMe } from "@workspace/api-client-react";

export function Sidebar() {
  const [location] = useLocation();
  const { data: user } = useGetMe();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("pacs_token");
        localStorage.removeItem("pacs_user");
        window.location.href = "/login";
      }
    });
  };

  const role = user?.role || "technician";

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "hospital_admin", "radiologist"] },
    { name: "Worklist", href: "/worklist", icon: ListTodo, roles: ["super_admin", "radiologist"] },
    { name: "Studies", href: "/studies", icon: Activity, roles: ["super_admin", "hospital_admin", "radiologist", "technician"] },
    { name: "Patients", href: "/patients", icon: Users, roles: ["super_admin", "hospital_admin", "technician", "referring_doctor", "receptionist"] },
    { name: "Reports", href: "/reports", icon: FileText, roles: ["super_admin", "hospital_admin", "radiologist", "referring_doctor"] },
    { name: "Analytics", href: "/analytics", icon: BarChart3, roles: ["super_admin", "hospital_admin"] },
    { name: "Users", href: "/users", icon: Users, roles: ["super_admin", "hospital_admin"] },
    { name: "Hospitals", href: "/hospitals", icon: Building2, roles: ["super_admin"] },
    { name: "Audit Logs", href: "/audit-logs", icon: ShieldAlert, roles: ["super_admin"] },
    { name: "Settings", href: "/settings", icon: Settings, roles: ["super_admin", "hospital_admin"] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(role));

  return (
    <div className="flex flex-col h-full w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-4 flex items-center gap-3 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
          P
        </div>
        <span className="font-semibold tracking-wide uppercase text-sm">Enterprise PACS</span>
      </div>
      
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="space-y-1 px-2">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || location.startsWith(item.href + '/');
            
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer text-sm font-medium",
                    isActive 
                      ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
            {user?.firstName?.[0] || user?.username?.[0] || "U"}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</span>
            <span className="text-xs text-muted-foreground mt-1 capitalize">{role.replace('_', ' ')}</span>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md transition-colors text-sm font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
