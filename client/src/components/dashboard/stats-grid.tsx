import { Card, CardContent } from "@/components/ui/card";
import { FolderOpen, Clock, CheckCircle, AlertTriangle } from "lucide-react";

interface StatsGridProps {
  stats?: {
    totalProjects: number;
    activeTasks: number;
    completedTasks: number;
    overdueTasks: number;
  };
}

export default function StatsGrid({ stats }: StatsGridProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-12"></div>
                </div>
                <div className="w-12 h-12 bg-muted rounded-lg"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: "전체 프로젝트",
      value: stats.totalProjects,
      icon: FolderOpen,
      bgColor: "bg-chart-1/20",
      iconColor: "text-chart-1",
      testId: "stat-total-projects"
    },
    {
      label: "진행 중 작업",
      value: stats.activeTasks,
      icon: Clock,
      bgColor: "bg-chart-2/20",
      iconColor: "text-chart-2",
      testId: "stat-active-tasks"
    },
    {
      label: "완료된 작업",
      value: stats.completedTasks,
      icon: CheckCircle,
      bgColor: "bg-chart-4/20",
      iconColor: "text-chart-4",
      testId: "stat-completed-tasks"
    },
    {
      label: "지연된 작업",
      value: stats.overdueTasks,
      icon: AlertTriangle,
      bgColor: "bg-destructive/20",
      iconColor: "text-destructive",
      testId: "stat-overdue-tasks"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-2xl font-bold" data-testid={item.testId}>{item.value}</p>
                </div>
                <div className={`w-12 h-12 ${item.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`${item.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
