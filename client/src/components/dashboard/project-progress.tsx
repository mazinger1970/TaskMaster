import { Progress } from "@/components/ui/progress";
import type { Project } from "@shared/schema";

interface ProjectProgressProps {
  projects: Project[];
}

export default function ProjectProgress({ projects }: ProjectProgressProps) {
  return (
    <div className="bg-card p-6 rounded-lg border border-border">
      <h3 className="text-lg font-semibold mb-4">프로젝트 진행률</h3>
      <div className="space-y-4">
        {projects.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            진행 중인 프로젝트가 없습니다.
          </div>
        ) : (
          projects.slice(0, 5).map((project) => (
            <div key={project.id} className="space-y-2" data-testid={`progress-project-${project.id}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{project.name}</span>
                <span className="text-sm text-muted-foreground">{project.progress}%</span>
              </div>
              <Progress value={project.progress} className="h-2" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
