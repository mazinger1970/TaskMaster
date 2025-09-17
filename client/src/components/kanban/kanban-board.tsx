import { useQuery } from "@tanstack/react-query";
import KanbanColumn from "./kanban-column";
import { Button } from "@/components/ui/button";
import { Grid3X3, Filter } from "lucide-react";
import type { Project, TaskWithAssignee } from "@shared/schema";

interface KanbanBoardProps {
  project: Project;
}

export default function KanbanBoard({ project }: KanbanBoardProps) {
  const { data: tasks = [], isLoading } = useQuery<TaskWithAssignee[]>({
    queryKey: ["/api/projects", project.id, "tasks"],
  });

  if (isLoading) {
    return (
      <div className="bg-card rounded-lg border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold">칸반 보드 - {project.name}</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="h-6 bg-muted rounded w-20"></div>
                <div className="space-y-3">
                  {[...Array(2)].map((_, j) => (
                    <div key={j} className="bg-background p-4 rounded-lg border border-border animate-pulse">
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-full mb-3"></div>
                      <div className="flex justify-between">
                        <div className="h-6 bg-muted rounded-full w-16"></div>
                        <div className="h-4 bg-muted rounded w-12"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const todoTasks = tasks.filter((task) => task.status === "todo");
  const progressTasks = tasks.filter((task) => task.status === "progress");
  const completedTasks = tasks.filter((task) => task.status === "completed");

  return (
    <div className="bg-card rounded-lg border border-border" data-testid="kanban-board">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">칸반 보드 - {project.name}</h3>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" data-testid="button-toggle-view">
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-filter-tasks">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <KanbanColumn
            title="할 일"
            tasks={todoTasks}
            status="todo"
            projectId={project.id}
            color="bg-muted"
          />
          <KanbanColumn
            title="진행 중"
            tasks={progressTasks}
            status="progress"
            projectId={project.id}
            color="bg-chart-2/10"
          />
          <KanbanColumn
            title="완료"
            tasks={completedTasks}
            status="completed"
            projectId={project.id}
            color="bg-chart-4/10"
          />
        </div>
      </div>
    </div>
  );
}
