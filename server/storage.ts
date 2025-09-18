import { type User, type InsertUser, type UpdateUser, type Project, type InsertProject, type Task, type InsertTask, type TaskWithAssignee, type ProjectWithTasks, type PublicUser } from "@shared/schema";
import { randomUUID } from "crypto";
import { DatabaseStorage } from "./database-storage";
import bcrypt from "bcrypt";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: UpdateUser): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getUsers(): Promise<User[]>;
  getPublicUsers?(): Promise<PublicUser[]>;

  // Project methods
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  getProjectWithTasks(id: string): Promise<ProjectWithTasks | undefined>;

  // Task methods
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  getTasksByProject(projectId: string): Promise<TaskWithAssignee[]>;
  getTasksWithAssignees(): Promise<TaskWithAssignee[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.tasks = new Map();

    // Initialize with sample data
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create sample users
    const user1 = await this.createUser({
      username: "admin",
      password: "password",
      name: "김민준",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40"
    });

    const user2 = await this.createUser({
      username: "designer",
      password: "password",
      name: "김민주",
      role: "member"
    });

    const user3 = await this.createUser({
      username: "developer",
      password: "password",
      name: "박서준",
      role: "member"
    });

    // Create sample projects
    const project1 = await this.createProject({
      name: "웹사이트 리뉴얼",
      description: "회사 웹사이트 전면 리뉴얼 프로젝트",
      color: "#3b82f6",
      progress: 75
    });

    const project2 = await this.createProject({
      name: "모바일 앱 개발",
      description: "크로스 플랫폼 모바일 애플리케이션 개발",
      color: "#10b981",
      progress: 45
    });

    const project3 = await this.createProject({
      name: "마케팅 캠페인",
      description: "신제품 출시 마케팅 캠페인 기획 및 실행",
      color: "#f59e0b",
      progress: 90
    });

    // Create sample tasks
    await this.createTask({
      title: "홈페이지 와이어프레임",
      description: "메인 페이지와 서브 페이지 레이아웃 설계",
      status: "todo",
      priority: "high",
      projectId: project1.id,
      assigneeId: user2.id,
      dueDate: new Date("2024-01-15")
    });

    await this.createTask({
      title: "메인 페이지 개발",
      description: "React 컴포넌트 구현",
      status: "progress",
      priority: "low",
      projectId: project1.id,
      assigneeId: user3.id,
      progress: 60,
      dueDate: new Date("2024-01-20")
    });

    await this.createTask({
      title: "로고 디자인",
      description: "브랜드 로고 최종 완성",
      status: "completed",
      priority: "medium",
      projectId: project1.id,
      assigneeId: user2.id,
      progress: 100,
      dueDate: null
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = { 
      ...insertUser, 
      id,
      password: hashedPassword,
      role: insertUser.role || "member",
      avatar: insertUser.avatar || null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;

    const updateData = { ...updates };
    
    // Hash password if provided
    if (updates.password) {
      updateData.password = await bcrypt.hash(updates.password, 10);
    }

    const updated: User = { ...existing, ...updateData };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    // Also clear assignee from tasks
    const userTasks = Array.from(this.tasks.values()).filter(task => task.assigneeId === id);
    userTasks.forEach(task => {
      const updated = { ...task, assigneeId: null };
      this.tasks.set(task.id, updated);
    });
    
    return this.users.delete(id);
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getPublicUsers(): Promise<PublicUser[]> {
    return Array.from(this.users.values()).map(user => {
      const { password, ...publicUser } = user;
      return publicUser;
    });
  }

  // Project methods
  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      description: insertProject.description || null,
      color: insertProject.color || "#3b82f6",
      progress: insertProject.progress || 0,
      createdAt: new Date(),
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, projectUpdate: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;

    const updated: Project = { ...existing, ...projectUpdate };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    // Also delete all tasks in this project
    const projectTasks = Array.from(this.tasks.values()).filter(task => task.projectId === id);
    projectTasks.forEach(task => this.tasks.delete(task.id));
    
    return this.projects.delete(id);
  }

  async getProjectWithTasks(id: string): Promise<ProjectWithTasks | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const tasks = await this.getTasksByProject(id);
    return { ...project, tasks };
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      ...insertTask,
      id,
      description: insertTask.description || null,
      status: insertTask.status || "todo",
      priority: insertTask.priority || "medium",
      assigneeId: insertTask.assigneeId || null,
      dueDate: insertTask.dueDate || null,
      progress: insertTask.progress || 0,
      createdAt: new Date(),
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, taskUpdate: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return undefined;

    const updated: Task = { ...existing, ...taskUpdate };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async getTasksByProject(projectId: string): Promise<TaskWithAssignee[]> {
    const projectTasks = Array.from(this.tasks.values())
      .filter(task => task.projectId === projectId);
    
    const tasksWithAssignees: TaskWithAssignee[] = [];
    for (const task of projectTasks) {
      const assignee = task.assigneeId ? await this.getUser(task.assigneeId) : undefined;
      tasksWithAssignees.push({ ...task, assignee });
    }
    
    return tasksWithAssignees;
  }

  async getTasksWithAssignees(): Promise<TaskWithAssignee[]> {
    const allTasks = Array.from(this.tasks.values());
    const tasksWithAssignees: TaskWithAssignee[] = [];
    
    for (const task of allTasks) {
      const assignee = task.assigneeId ? await this.getUser(task.assigneeId) : undefined;
      tasksWithAssignees.push({ ...task, assignee });
    }
    
    return tasksWithAssignees;
  }
}

export const storage = new DatabaseStorage();
