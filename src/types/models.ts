export type TaskStatus = "todo" | "inProgress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export type NewTask = Omit<Task, "id" | "createdAt" | "updatedAt">;
export type TaskUpdates = Partial<NewTask>;
export type NewProject = Omit<Project, "id" | "createdAt">;
export type ProjectUpdates = Partial<NewProject>;

export interface WorkspaceData {
  projects: Project[];
  tasks: Task[];
}
