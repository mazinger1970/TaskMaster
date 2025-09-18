import { type User, type InsertUser, type UpdateUser, type Project, type InsertProject, type Task, type InsertTask, type TaskWithAssignee, type ProjectWithTasks, type PublicUser, users, projects, tasks } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import type { IStorage } from "./storage";
import bcrypt from "bcrypt";

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
        role: insertUser.role || "member",
        avatar: insertUser.avatar || null,
      })
      .returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User | undefined> {
    const updateData: Partial<typeof users.$inferInsert> = {};
    
    if (updates.username) updateData.username = updates.username;
    if (updates.name) updateData.name = updates.name;
    if (updates.role) updateData.role = updates.role;
    if (updates.avatar !== undefined) updateData.avatar = updates.avatar;
    
    // Hash password if provided
    if (updates.password) {
      updateData.password = await bcrypt.hash(updates.password, 10);
    }

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    // Clear assignee from tasks first
    await db
      .update(tasks)
      .set({ assigneeId: null })
      .where(eq(tasks.assigneeId, id));
      
    const result = await db
      .delete(users)
      .where(eq(users.id, id));
    
    return (result.rowCount ?? 0) > 0;
  }

  async getPublicUsers(): Promise<PublicUser[]> {
    return await db.select({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      avatar: users.avatar,
    }).from(users);
  }

  // Project methods
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values(insertProject)
      .returning();
    return project;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return project || undefined;
  }

  async deleteProject(id: string): Promise<boolean> {
    // Database cascade will handle task deletion automatically
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getProjectWithTasks(id: string): Promise<ProjectWithTasks | undefined> {
    const project = await this.getProject(id);
    if (!project) return undefined;

    const projectTasks = await this.getTasksByProject(id);
    
    return {
      ...project,
      tasks: projectTasks,
    };
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task || undefined;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values(insertTask)
      .returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getTasksByProject(projectId: string): Promise<TaskWithAssignee[]> {
    const projectTasks = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        projectId: tasks.projectId,
        assigneeId: tasks.assigneeId,
        dueDate: tasks.dueDate,
        progress: tasks.progress,
        createdAt: tasks.createdAt,
        assignee: {
          id: users.id,
          username: users.username,
          name: users.name,
          role: users.role,
          avatar: users.avatar,
        },
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assigneeId, users.id))
      .where(eq(tasks.projectId, projectId))
      .orderBy(desc(tasks.createdAt));

    return projectTasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
      progress: task.progress,
      createdAt: task.createdAt,
      assignee: task.assignee?.id ? task.assignee : undefined,
    }));
  }

  async getTasksWithAssignees(): Promise<TaskWithAssignee[]> {
    const allTasks = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        projectId: tasks.projectId,
        assigneeId: tasks.assigneeId,
        dueDate: tasks.dueDate,
        progress: tasks.progress,
        createdAt: tasks.createdAt,
        assignee: {
          id: users.id,
          username: users.username,
          name: users.name,
          role: users.role,
          avatar: users.avatar,
        },
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assigneeId, users.id))
      .orderBy(desc(tasks.createdAt));

    return allTasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
      progress: task.progress,
      createdAt: task.createdAt,
      assignee: task.assignee?.id ? task.assignee : undefined,
    }));
  }

  // Helper method to initialize sample data in database
  async initializeSampleData(): Promise<void> {
    // Check if data already exists
    const existingUsers = await this.getUsers();
    if (existingUsers.length > 0) {
      return; // Data already exists, don't reinitialize
    }

    // Create sample users with strong random passwords for development
    const randomPassword1 = Math.random().toString(36).slice(-12) + "!A1";
    const randomPassword2 = Math.random().toString(36).slice(-12) + "!B2"; 
    const randomPassword3 = Math.random().toString(36).slice(-12) + "!C3";
    
    console.log("Demo users created with passwords:");
    console.log(`Admin (관리자): username=admin, password=1111`);
    console.log(`Designer (김민주): username=designer, password=${randomPassword2}`);
    console.log(`Developer (박서준): username=developer, password=${randomPassword3}`);

    // Create admin user with fixed password 1111
    const user1 = await this.createUser({
      username: "admin",
      password: "1111",
      name: "관리자",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40"
    });

    const user2 = await this.createUser({
      username: "designer", 
      password: randomPassword2,
      name: "김민주",
      role: "member"
    });

    const user3 = await this.createUser({
      username: "developer",
      password: randomPassword3,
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
}