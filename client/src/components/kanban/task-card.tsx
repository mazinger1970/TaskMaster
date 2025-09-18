import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";
import TaskModal from "../modals/task-modal";
import type { TaskWithAssignee } from "@shared/schema";

interface TaskCardProps {
  task: TaskWithAssignee;
}

export default function TaskCard({ task }: TaskCardProps) {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-destructive text-destructive-foreground";
      case "medium":
        return "bg-chart-3 text-foreground";
      case "low":
        return "bg-chart-1 text-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high":
        return "긴급";
      case "medium":
        return "보통";
      case "low":
        return "낮음";
      default:
        return "보통";
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.setData("application/json", JSON.stringify({ 
      id: task.id, 
      fromStatus: task.status 
    }));
    e.dataTransfer.effectAllowed = "move";
  };

  const isCompleted = task.status === "completed";

  return (
    <>
      <div
        className={cn(
          "bg-background p-4 rounded-lg border border-border hover:shadow-sm transition-shadow cursor-pointer",
          isCompleted && "opacity-75"
        )}
        onClick={() => setIsTaskModalOpen(true)}
        draggable
        onDragStart={handleDragStart}
        data-testid={`task-card-${task.id}`}
      >
        <div className="flex items-start justify-between mb-2">
          <h5 className={cn("font-medium", isCompleted && "line-through text-muted-foreground")}>
            {task.title}
          </h5>
          <Badge className={cn("text-xs", getPriorityColor(task.priority))} data-testid={`priority-${task.id}`}>
            {getPriorityText(task.priority)}
          </Badge>
        </div>
        
        {task.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        {task.status === "progress" && task.progress !== undefined && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>진행률</span>
              <span>{task.progress}%</span>
            </div>
            <Progress value={task.progress} className="h-2" />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {task.assignee ? (
              <>
                <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                  <User className="h-3 w-3" />
                </div>
                <span className="text-xs text-muted-foreground" data-testid={`assignee-${task.id}`}>
                  {task.assignee.name}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">미할당</span>
            )}
          </div>
          
          {task.dueDate && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span data-testid={`due-date-${task.id}`}>
                {new Date(task.dueDate).toLocaleDateString('ko-KR', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          )}
        </div>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        task={task}
        projectId={task.projectId}
      />
    </>
  );
}
