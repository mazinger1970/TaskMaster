import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Project } from "@shared/schema";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project;
}

const colorOptions = [
  { value: "#3b82f6", label: "파란색" },
  { value: "#10b981", label: "초록색" },
  { value: "#f59e0b", label: "노란색" },
  { value: "#ef4444", label: "빨간색" },
  { value: "#8b5cf6", label: "보라색" },
  { value: "#f97316", label: "주황색" },
];

export default function ProjectModal({ isOpen, onClose, project }: ProjectModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#3b82f6",
    progress: 0,
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/projects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "성공",
        description: "프로젝트가 생성되었습니다.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "오류",
        description: "프로젝트를 생성할 수 없습니다.",
        variant: "destructive",
      });
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PATCH", `/api/projects/${project?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "성공",
        description: "프로젝트가 수정되었습니다.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "오류",
        description: "프로젝트를 수정할 수 없습니다.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description || "",
        color: project.color,
        progress: project.progress,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        color: "#3b82f6",
        progress: 0,
      });
    }
  }, [project, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: "오류",
        description: "프로젝트 이름을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (project) {
      updateProjectMutation.mutate(formData);
    } else {
      createProjectMutation.mutate(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="project-modal">
        <DialogHeader>
          <DialogTitle>{project ? "프로젝트 수정" : "새 프로젝트 만들기"}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="name">프로젝트 이름 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="프로젝트 이름을 입력하세요"
              data-testid="input-project-name"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="프로젝트에 대한 설명을 입력하세요"
              className="h-24"
              data-testid="input-project-description"
            />
          </div>

          <div>
            <Label>색상</Label>
            <div className="flex space-x-2 mt-2">
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.color === color.value ? "border-ring" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => setFormData({ ...formData, color: color.value })}
                  data-testid={`color-${color.value}`}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-project">
              취소
            </Button>
            <Button 
              type="submit" 
              data-testid="button-save-project"
              disabled={createProjectMutation.isPending || updateProjectMutation.isPending}
            >
              {(createProjectMutation.isPending || updateProjectMutation.isPending) ? "저장 중..." : "저장"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
