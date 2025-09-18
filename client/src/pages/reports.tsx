import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  Users, 
  FolderOpen, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Target
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { type Project, type TaskWithAssignee, type PublicUser } from "@shared/schema";

interface Stats {
  totalProjects: number;
  activeTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

export default function ReportsPage() {
  // Fetch data
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<TaskWithAssignee[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<PublicUser[]>({
    queryKey: ["/api/users"],
  });

  // Calculate additional statistics
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter(task => task.status === "todo").length;
  const progressTasks = tasks.filter(task => task.status === "progress").length;
  const completedTasks = tasks.filter(task => task.status === "completed").length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Priority distribution
  const priorityData = [
    { name: "높음", value: tasks.filter(task => task.priority === "high").length, color: "#ef4444" },
    { name: "중간", value: tasks.filter(task => task.priority === "medium").length, color: "#f97316" },
    { name: "낮음", value: tasks.filter(task => task.priority === "low").length, color: "#22c55e" },
  ];

  // Status distribution  
  const statusData = [
    { name: "할 일", value: todoTasks, color: "#6b7280" },
    { name: "진행 중", value: progressTasks, color: "#3b82f6" },
    { name: "완료", value: completedTasks, color: "#10b981" },
  ];

  // Project progress data
  const projectProgressData = projects.map(project => ({
    name: project.name.length > 10 ? project.name.substring(0, 10) + "..." : project.name,
    진행률: project.progress,
    fullName: project.name,
  }));

  // User performance data
  const userPerformanceData = users.map(user => {
    const userTasks = tasks.filter(task => task.assigneeId === user.id);
    const userCompletedTasks = userTasks.filter(task => task.status === "completed").length;
    const userTotalTasks = userTasks.length;
    const userCompletionRate = userTotalTasks > 0 ? Math.round((userCompletedTasks / userTotalTasks) * 100) : 0;
    
    return {
      name: user.name,
      role: user.role,
      totalTasks: userTotalTasks,
      completedTasks: userCompletedTasks,
      completionRate: userCompletionRate,
      activeTasks: userTasks.filter(task => task.status === "progress").length,
    };
  });

  const isLoading = statsLoading || projectsLoading || tasksLoading || usersLoading;

  if (isLoading) {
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
                <BarChart3 className="h-6 w-6 text-blue-600" data-testid="icon-reports" />
                <h1 className="text-2xl font-bold text-gray-900" data-testid="text-reports-title">
                  리포트
                </h1>
              </div>
              <p className="text-gray-600" data-testid="text-reports-description">
                프로젝트 진행 상황과 팀 성과를 분석하세요
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FolderOpen className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">총 프로젝트</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-projects">
                        {stats?.totalProjects || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">완료된 작업</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="stat-completed-tasks">
                        {completedTasks}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Clock className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">진행 중인 작업</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-tasks">
                        {stats?.activeTasks || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">지연된 작업</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="stat-overdue-tasks">
                        {stats?.overdueTasks || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Task Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>작업 상태 분포</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center space-x-4 mt-4">
                    {statusData.map((entry, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: entry.color }}
                        ></div>
                        <span className="text-sm text-gray-600">
                          {entry.name}: {entry.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Priority Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>우선순위 분포</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={priorityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {priorityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center space-x-4 mt-4">
                    {priorityData.map((entry, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: entry.color }}
                        ></div>
                        <span className="text-sm text-gray-600">
                          {entry.name}: {entry.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Project Progress and Team Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Project Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>프로젝트 진행률</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {projectProgressData.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={projectProgressData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip 
                            labelFormatter={(value, payload) => {
                              const data = payload?.[0]?.payload;
                              return data?.fullName || value;
                            }}
                            formatter={(value: number) => [`${value}%`, '진행률']}
                          />
                          <Bar dataKey="진행률" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-500">
                      표시할 프로젝트가 없습니다.
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Team Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>팀원별 성과</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {userPerformanceData.map((user, index) => (
                      <div key={index} className="border-b pb-4 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="font-medium" data-testid={`user-name-${index}`}>
                              {user.name}
                            </h4>
                            <p className="text-sm text-gray-600" data-testid={`user-role-${index}`}>
                              {user.role === "admin" ? "관리자" : 
                               user.role === "manager" ? "프로젝트매니저" : "팀원"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium" data-testid={`user-completion-${index}`}>
                              {user.completionRate}% 완료
                            </p>
                            <p className="text-xs text-gray-500">
                              {user.completedTasks}/{user.totalTasks} 작업
                            </p>
                          </div>
                        </div>
                        <Progress value={user.completionRate} className="h-2" />
                        <div className="flex justify-between mt-1 text-xs text-gray-500">
                          <span>진행 중: {user.activeTasks}</span>
                          <span>완료: {user.completedTasks}</span>
                        </div>
                      </div>
                    ))}
                    {userPerformanceData.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        표시할 팀원 데이터가 없습니다.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Overall Performance Summary */}
            <div className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>전체 성과 요약</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600" data-testid="overall-completion-rate">
                        {completionRate}%
                      </div>
                      <p className="text-sm text-gray-600">전체 완료율</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600" data-testid="total-tasks-count">
                        {totalTasks}
                      </div>
                      <p className="text-sm text-gray-600">총 작업 수</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600" data-testid="team-size">
                        {users.length}
                      </div>
                      <p className="text-sm text-gray-600">팀원 수</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}