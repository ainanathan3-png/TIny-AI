import { initialWorkspace } from "./seed";
import type {
  NewProject,
  NewTask,
  Project,
  ProjectUpdates,
  Task,
  TaskUpdates,
  WorkspaceData,
} from "../types/models";

const STORAGE_KEY = "taskflow-workspace-v1";
const LATENCY_MS = 180;

function delay() {
  return new Promise<void>((resolve) => window.setTimeout(resolve, LATENCY_MS));
}

function readWorkspace(): WorkspaceData {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialWorkspace));
    return structuredClone(initialWorkspace);
  }

  const parsed: unknown = JSON.parse(stored);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("projects" in parsed) ||
    !("tasks" in parsed) ||
    !Array.isArray(parsed.projects) ||
    !Array.isArray(parsed.tasks)
  ) {
    throw new Error("Saved workspace data is invalid. Clear Taskflow storage to start over.");
  }
  return parsed as WorkspaceData;
}

function writeWorkspace(workspace: WorkspaceData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function validateTask(task: NewTask | TaskUpdates, projects: Project[]) {
  if ("title" in task && task.title !== undefined && !task.title.trim()) {
    throw new Error("A task title is required.");
  }
  if (
    "projectId" in task &&
    task.projectId &&
    !projects.some((project) => project.id === task.projectId)
  ) {
    throw new Error("Select a project that still exists.");
  }
}

export const mockApi = {
  async listWorkspace(): Promise<WorkspaceData> {
    await delay();
    return readWorkspace();
  },

  async resetWorkspace(): Promise<void> {
    await delay();
    localStorage.removeItem(STORAGE_KEY);
    writeWorkspace(structuredClone(initialWorkspace));
  },

  async createTask(input: NewTask): Promise<Task> {
    await delay();
    const workspace = readWorkspace();
    validateTask(input, workspace.projects);
    const now = new Date().toISOString();
    const task: Task = {
      ...input,
      title: input.title.trim(),
      id: makeId("task"),
      createdAt: now,
      updatedAt: now,
    };
    workspace.tasks.unshift(task);
    writeWorkspace(workspace);
    return task;
  },

  async updateTask(id: string, updates: TaskUpdates): Promise<Task> {
    await delay();
    const workspace = readWorkspace();
    const index = workspace.tasks.findIndex((task) => task.id === id);
    if (index === -1) throw new Error("This task no longer exists.");
    validateTask(updates, workspace.projects);
    const current = workspace.tasks[index];
    const updated: Task = {
      ...current,
      ...updates,
      ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
      updatedAt: new Date().toISOString(),
    };
    workspace.tasks[index] = updated;
    writeWorkspace(workspace);
    return updated;
  },

  async deleteTask(id: string): Promise<void> {
    await delay();
    const workspace = readWorkspace();
    workspace.tasks = workspace.tasks.filter((task) => task.id !== id);
    writeWorkspace(workspace);
  },

  async createProject(input: NewProject): Promise<Project> {
    await delay();
    if (!input.name.trim()) throw new Error("A project name is required.");
    const workspace = readWorkspace();
    const project: Project = {
      ...input,
      name: input.name.trim(),
      id: makeId("project"),
      createdAt: new Date().toISOString(),
    };
    workspace.projects.push(project);
    writeWorkspace(workspace);
    return project;
  },

  async updateProject(id: string, updates: ProjectUpdates): Promise<Project> {
    await delay();
    if (updates.name !== undefined && !updates.name.trim()) {
      throw new Error("A project name is required.");
    }
    const workspace = readWorkspace();
    const index = workspace.projects.findIndex((project) => project.id === id);
    if (index === -1) throw new Error("This project no longer exists.");
    const updated: Project = {
      ...workspace.projects[index],
      ...updates,
      ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
    };
    workspace.projects[index] = updated;
    writeWorkspace(workspace);
    return updated;
  },

  async deleteProject(id: string): Promise<void> {
    await delay();
    const workspace = readWorkspace();
    workspace.projects = workspace.projects.filter((project) => project.id !== id);
    workspace.tasks = workspace.tasks.map((task) =>
      task.projectId === id ? { ...task, projectId: null, updatedAt: new Date().toISOString() } : task,
    );
    writeWorkspace(workspace);
  },
};
