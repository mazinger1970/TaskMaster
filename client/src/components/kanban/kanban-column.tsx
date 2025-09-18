import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import TaskCard from "./task-card";
import TaskModal from "../modals/task-modal";
import { Plus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { TaskWithAssignee } from "@shared/schema";

interface KanbanColumnProps {
  title: string;
  tasks: TaskWithAssignee[];
  status: string;
  projectId: string;
  color: string;
}

export default function KanbanColumn({ title, tasks, status, projectId, color }: KanbanColumnProps) {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, updates }: { taskId: string; updates: Partial<TaskWithAssignee> }) => {
      return apiRequest("PATCH", `/api/tasks/${taskId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: () => {
      toast({
        title: "오류",
        description: "작업 상태를 변경할 수 없습니다.",
        variant: "destructive",
      });
    },
  });

  const handleTaskDrop = (taskId: string, newStatus: string) => {
    if (newStatus !== status) {
      updateTaskMutation.mutate({
        taskId,
        updates: { status: newStatus }
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dragData = e.dataTransfer.getData("application/json");
    if (dragData) {
      try {
        const { id: taskId, fromStatus } = JSON.parse(dragData);
        if (fromStatus !== status) {
          updateTaskMutation.mutate({
            taskId,
            updates: { status }
          });
        }
      } catch {
        // Fallback to simple approach
        const taskId = e.dataTransfer.getData("text/plain");
        if (taskId) {
          updateTaskMutation.mutate({
            taskId,
            updates: { status }
          });
        }
      }
    }
  };

  return (
    <div 
      className="space-y-3"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      data-testid={`column-${status}`}
    >
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-muted-foreground">{title}</h4>
        <Badge variant="outline" className="text-xs" data-testid={`count-${status}`}>
          {tasks.length}
        </Badge>
      </div>
      
      <div className="space-y-3 min-h-[200px]">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
        
        <Button
          variant="ghost"
          className="w-full p-3 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          onClick={() => setIsTaskModalOpen(true)}
          data-testid={`button-add-task-${status}`}
        >
          <Plus className="mr-2 h-4 w-4" />
          작업 추가
        </Button>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={projectId}
        defaultStatus={status}
      />
    </div>
  );
}
