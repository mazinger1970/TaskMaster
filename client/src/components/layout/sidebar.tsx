import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { 
  Home, 
  FolderOpen, 
  Calendar, 
  BarChart3, 
  CheckSquare,
  Settings,
  LogOut,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Project } from "@shared/schema";

interface SidebarProps {
  onProjectSelect?: (project: Project) => void;
}

export default function Sidebar({ onProjectSelect }: SidebarProps) {
  const [location, navigate] = useLocation();
  const { user, isAdmin, logout, isLoggingOut } = useAuth();
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const handleProjectClick = (project: Project) => {
    if (onProjectSelect) {
      onProjectSelect(project);
    } else {
      // Default navigation behavior
      navigate(`/projects/${project.id}`);
    }
  };

  const navItems = [
    { path: "/", label: "대시보드", icon: Home },
    { path: "/projects", label: "프로젝트", icon: FolderOpen },
    { path: "/calendar", label: "캘린더", icon: Calendar },
    { path: "/reports", label: "리포트", icon: BarChart3 },
    ...(isAdmin ? [{ path: "/admin/users", label: "사용자 관리", icon: Users }] : []),
  ];

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col" data-testid="sidebar">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <CheckSquare className="text-sidebar-primary-foreground text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-bold" data-testid="text-app-title">TaskFlow</h1>
            <p className="text-sm text-sidebar-foreground/70">프로젝트 관리</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <span 
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer",
                      isActive 
                        ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                        : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                    data-testid={`link-${item.label.toLowerCase()}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Projects Section */}
        <div className="mt-8">
          <h3 className="text-sm font-medium text-sidebar-foreground/70 mb-3">프로젝트</h3>
          <ul className="space-y-1">
            {projects.slice(0, 5).map((project) => (
              <li key={project.id}>
                <button
                  onClick={() => handleProjectClick(project)}
                  className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors text-left"
                  data-testid={`button-project-${project.id}`}
                >
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: project.color }}
                  ></div>
                  <span className="text-sm truncate">{project.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full p-0 h-auto justify-start">
              <div className="flex items-center space-x-3 w-full">
                <Avatar className="w-10 h-10">
                  <AvatarImage 
                    src={user?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40"} 
                    alt="Profile picture"
                  />
                  <AvatarFallback data-testid="avatar-fallback">
                    {user?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium" data-testid="text-user-name">
                    {user?.name || "사용자"}
                  </p>
                  <p className="text-xs text-sidebar-foreground/70" data-testid="text-user-role">
                    {user?.role === 'admin' ? '관리자' : 
                     user?.role === 'manager' ? '프로젝트 매니저' : '팀원'}
                  </p>
                </div>
                <Settings className="h-4 w-4 text-sidebar-foreground/70" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem disabled>
              <Settings className="mr-2 h-4 w-4" />
              <span>설정</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={logout}
              disabled={isLoggingOut}
              data-testid="button-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>{isLoggingOut ? "로그아웃 중..." : "로그아웃"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
