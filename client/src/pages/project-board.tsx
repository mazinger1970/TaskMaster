import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import KanbanBoard from "@/components/kanban/kanban-board";
import type { Project } from "@shared/schema";
import Sidebar from "@/components/layout/sidebar";

export default function ProjectBoard() {
  const { id } = useParams<{ id: string }>();

  const { data: project, isLoading, error } = useQuery<Project>({
    queryKey: ["/api/projects", id],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-48 mb-6"></div>
              <div className="bg-card rounded-lg border border-border p-6">
                <div className="h-6 bg-muted rounded w-64 mb-4"></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-3">
                      <div className="h-6 bg-muted rounded w-20"></div>
                      <div className="space-y-3">
                        {[...Array(2)].map((_, j) => (
                          <div key={j} className="bg-background p-4 rounded-lg border border-border">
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
          </div>
        </main>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/projects">
                <Button variant="ghost" size="sm" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  프로젝트로 돌아가기
                </Button>
              </Link>
            </div>
            <div className="bg-card rounded-lg border border-border p-8 text-center">
              <h2 className="text-xl font-semibold mb-2 text-destructive">
                프로젝트를 찾을 수 없습니다
              </h2>
              <p className="text-muted-foreground mb-4">
                요청하신 프로젝트가 존재하지 않거나 접근할 수 없습니다.
              </p>
              <Link href="/projects">
                <Button data-testid="button-projects">프로젝트 목록으로 이동</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex" data-testid="page-project-board">
      <Sidebar />
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/projects">
              <Button variant="ghost" size="sm" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                프로젝트로 돌아가기
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-project-name">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-muted-foreground" data-testid="text-project-description">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          <KanbanBoard project={project} />
        </div>
      </main>
    </div>
  );
}