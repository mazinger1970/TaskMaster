import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, User, FolderOpen } from "lucide-react";
import { type TaskWithAssignee, type Project } from "@shared/schema";

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Fetch tasks with assignees
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<TaskWithAssignee[]>({
    queryKey: ["/api/tasks"],
  });

  // Fetch projects for context
  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Get tasks for selected date
  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      return isSameDay(new Date(task.dueDate), date);
    });
  };

  // Get all dates in current month that have tasks
  const getTaskDates = () => {
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    return daysInMonth.filter(day => getTasksForDate(day).length > 0);
  };

  // Get priority color
  const getPriorityBadge = (priority: string) => {
    const priorityMap = {
      high: { variant: "destructive" as const, label: "높음" },
      medium: { variant: "default" as const, label: "중간" },
      low: { variant: "secondary" as const, label: "낮음" },
    };
    
    const config = priorityMap[priority as keyof typeof priorityMap] || priorityMap.medium;
    
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    const statusMap = {
      todo: { variant: "outline" as const, label: "할 일" },
      progress: { variant: "default" as const, label: "진행 중" },
      completed: { variant: "secondary" as const, label: "완료" },
    };
    
    const config = statusMap[status as keyof typeof statusMap] || statusMap.todo;
    
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  // Get project by ID
  const getProject = (projectId: string) => {
    return projects.find(p => p.id === projectId);
  };

  const selectedDateTasks = getTasksForDate(selectedDate);
  const taskDates = getTaskDates();

  if (tasksLoading || projectsLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <main className="h-full overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 mb-2">
                <CalendarIcon className="h-6 w-6 text-blue-600" data-testid="icon-calendar" />
                <h1 className="text-2xl font-bold text-gray-900" data-testid="text-calendar-title">
                  캘린더
                </h1>
              </div>
              <p className="text-gray-600" data-testid="text-calendar-description">
                프로젝트 일정과 작업 마감일을 확인하세요
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Calendar */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <CalendarIcon className="h-5 w-5" />
                      <span>{format(selectedDate, "yyyy년 M월", { locale: ko })}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      locale={ko}
                      modifiers={{
                        hasTask: taskDates,
                      }}
                      modifiersClassNames={{
                        hasTask: "bg-blue-100 text-blue-900 font-medium",
                      }}
                      className="w-full"
                      data-testid="calendar-widget"
                    />
                    <div className="mt-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-100 rounded border"></div>
                        <span>마감일이 있는 날</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Selected Date Tasks */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="h-5 w-5" />
                      <span data-testid="text-selected-date">
                        {format(selectedDate, "M월 d일", { locale: ko })} 일정
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedDateTasks.length === 0 ? (
                      <div className="text-center py-8 text-gray-500" data-testid="text-no-tasks">
                        선택한 날짜에 마감일이 있는 작업이 없습니다.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedDateTasks.map((task) => {
                          const project = getProject(task.projectId);
                          return (
                            <div 
                              key={task.id} 
                              className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                              data-testid={`task-card-${task.id}`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between">
                                  <h4 className="font-medium text-sm" data-testid={`task-title-${task.id}`}>
                                    {task.title}
                                  </h4>
                                  {getPriorityBadge(task.priority)}
                                </div>
                                
                                {task.description && (
                                  <p className="text-xs text-gray-600 line-clamp-2" data-testid={`task-description-${task.id}`}>
                                    {task.description}
                                  </p>
                                )}
                                
                                <div className="flex items-center justify-between">
                                  {getStatusBadge(task.status)}
                                  {task.progress !== undefined && (
                                    <span className="text-xs text-gray-500" data-testid={`task-progress-${task.id}`}>
                                      {task.progress}%
                                    </span>
                                  )}
                                </div>
                                
                                {project && (
                                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <FolderOpen className="h-3 w-3" />
                                    <span data-testid={`task-project-${task.id}`}>{project.name}</span>
                                  </div>
                                )}
                                
                                {task.assignee && (
                                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <User className="h-3 w-3" />
                                    <span data-testid={`task-assignee-${task.id}`}>{task.assignee.name}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}