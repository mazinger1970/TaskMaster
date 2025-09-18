import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertTaskSchema, insertUserSchema, updateUserSchema, loginSchema, type AuthUser, type UserRole } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";

// Authentication middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ message: '로그인이 필요합니다' });
  }
  req.user = req.session.user;
  next();
}

function requireRole(role: UserRole) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: '권한이 없습니다' });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin user management routes (must come before general auth middleware)
  app.get("/api/admin/users", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const users = await storage.getPublicUsers();
      res.json(users);
    } catch (error) {
      console.error('Error getting users:', error);
      res.status(500).json({ message: '사용자 목록을 가져오는 중 오류가 발생했습니다' });
    }
  });

  app.post("/api/admin/users", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: '입력 데이터가 올바르지 않습니다',
          errors: result.error.errors 
        });
      }

      const user = await storage.createUser(result.data);
      const { password, ...publicUser } = user;
      res.status(201).json(publicUser);
    } catch (error) {
      console.error('Error creating user:', error);
      if ((error as any).code === '23505') { // Unique constraint violation
        return res.status(409).json({ message: '이미 존재하는 사용자명입니다' });
      }
      res.status(500).json({ message: '사용자 생성 중 오류가 발생했습니다' });
    }
  });

  app.patch("/api/admin/users/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const result = updateUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: '입력 데이터가 올바르지 않습니다',
          errors: result.error.errors 
        });
      }

      const user = await storage.updateUser(req.params.id, result.data);
      if (!user) {
        return res.status(404).json({ message: '사용자를 찾을 수 없습니다' });
      }

      const { password, ...publicUser } = user;
      res.json(publicUser);
    } catch (error) {
      console.error('Error updating user:', error);
      if ((error as any).code === '23505') { // Unique constraint violation
        return res.status(409).json({ message: '이미 존재하는 사용자명입니다' });
      }
      res.status(500).json({ message: '사용자 수정 중 오류가 발생했습니다' });
    }
  });

  app.delete("/api/admin/users/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const userId = req.params.id;
      const sessionUserId = (req.session as any).user?.id;
      
      // Prevent admin from deleting themselves
      if (userId === sessionUserId) {
        return res.status(400).json({ message: '자신의 계정은 삭제할 수 없습니다' });
      }

      const deleted = await storage.deleteUser(userId);
      if (!deleted) {
        return res.status(404).json({ message: '사용자를 찾을 수 없습니다' });
      }

      res.json({ message: '사용자가 삭제되었습니다' });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: '사용자 삭제 중 오류가 발생했습니다' });
    }
  });

  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: '아이디 또는 패스워드가 잘못되었습니다' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: '아이디 또는 패스워드가 잘못되었습니다' });
      }

      // Store user in session
      const authUser: AuthUser = {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role as UserRole,
        avatar: user.avatar,
      };
      
      req.session.user = authUser;
      res.json({ user: authUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "잘못된 입력입니다", errors: error.errors });
      }
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "로그아웃 처리 중 오류가 발생했습니다" });
      }
      res.clearCookie('connect.sid');
      res.json({ message: "로그아웃되었습니다" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({ message: '로그인이 필요합니다' });
    }
    res.json({ user: req.session.user });
  });
  // Apply authentication middleware to all API routes except auth
  app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/auth')) {
      return next();
    }
    return requireAuth(req, res, next);
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProjectWithTasks(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, validatedData);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksWithAssignees();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get("/api/projects/:projectId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksByProject(req.params.projectId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid task data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.partial().parse(req.body);
      const task = await storage.updateTask(req.params.id, validatedData);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid task data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // User routes
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getPublicUsers?.() || [];
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      const tasks = await storage.getTasks();
      
      const stats = {
        totalProjects: projects.length,
        activeTasks: tasks.filter(task => task.status === "progress").length,
        completedTasks: tasks.filter(task => task.status === "completed").length,
        overdueTasks: tasks.filter(task => 
          task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "completed"
        ).length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
