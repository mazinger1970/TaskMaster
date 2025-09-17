import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import StatsGrid from "@/components/dashboard/stats-grid";
import ProjectProgress from "@/components/dashboard/project-progress";
import KanbanBoard from "@/components/kanban/kanban-board";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import ProjectModal from "@/components/modals/project-modal";
import TaskModal from "@/components/modals/task-modal";
import type { Project } from "@shared/schema";

export default function Dashboard() {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: stats } = useQuery<{
    totalProjects: number;
    activeTasks: number;
    completedTasks: number;
    overdueTasks: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const defaultProject = projects[0] || null;
  const currentProject = selectedProject || defaultProject;

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar onProjectSelect={setSelectedProject} />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold" data-testid="text-dashboard-title">프로젝트 대시보드</h2>
              <p className="text-muted-foreground">오늘의 작업을 확인하고 관리하세요</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setIsProjectModalOpen(true)}
                data-testid="button-create-project"
                className="bg-primary text-primary-foreground hover:opacity-90"
              >
                <Plus className="mr-2 h-4 w-4" />
                새 프로젝트
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsTaskModalOpen(true)}
                data-testid="button-create-task"
                disabled={!currentProject}
              >
                <Plus className="mr-2 h-4 w-4" />
                새 작업
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <StatsGrid stats={stats} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <ProjectProgress projects={projects} />
            
            <div className="bg-card p-6 rounded-lg border border-border">
              <h3 className="text-lg font-semibold mb-4">이번 주 마감일</h3>
              <div className="space-y-3">
                <div className="text-center text-muted-foreground py-8">
                  아직 마감일이 임박한 작업이 없습니다.
                </div>
              </div>
            </div>
          </div>

          {currentProject && <KanbanBoard project={currentProject} />}
        </div>
      </main>

      <ProjectModal 
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
      />

      <TaskModal 
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={currentProject?.id}
      />
    </div>
  );
}
