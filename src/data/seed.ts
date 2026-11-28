import type { Project, Task, WorkspaceData } from "../types/models";

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const createdAt = new Date().toISOString();

export const seedProjects: Project[] = [
  {
    id: "project-website",
    name: "Website redesign",
    description: "A thoughtful refresh of our online presence.",
    color: "#8b7cf6",
    createdAt,
  },
  {
    id: "project-launch",
    name: "Product launch",
    description: "Plan the release and bring the new product to market.",
    color: "#35b99a",
    createdAt,
  },
  {
    id: "project-personal",
    name: "Personal",
    description: "Small steps for a more organized week.",
    color: "#f4ad52",
    createdAt,
  },
];

export const seedTasks: Task[] = [
  {
    id: "task-brief",
    title: "Finalize the creative brief",
    description: "Align on the visual direction and share it with the team.",
    projectId: "project-website",
    status: "done",
    priority: "high",
    dueDate: dateOffset(-1),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-wireframes",
    title: "Review homepage wireframes",
    description: "Leave feedback on the latest desktop and mobile layouts.",
    projectId: "project-website",
    status: "inProgress",
    priority: "high",
    dueDate: dateOffset(0),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-copy",
    title: "Write product page copy",
    description: "Draft the first pass of the feature and benefits sections.",
    projectId: "project-website",
    status: "todo",
    priority: "medium",
    dueDate: dateOffset(1),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-demo",
    title: "Prepare the launch demo",
    description: "Create a short walkthrough for the launch announcement.",
    projectId: "project-launch",
    status: "inProgress",
    priority: "high",
    dueDate: dateOffset(2),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-email",
    title: "Review launch email sequence",
    description: "Check timing, links, and final messaging.",
    projectId: "project-launch",
    status: "todo",
    priority: "medium",
    dueDate: dateOffset(4),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-groceries",
    title: "Plan meals for the week",
    description: "",
    projectId: "project-personal",
    status: "todo",
    priority: "low",
    dueDate: dateOffset(3),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-invoice",
    title: "Send the design invoice",
    description: "Add the final project hours before sending.",
    projectId: "project-personal",
    status: "done",
    priority: "medium",
    dueDate: dateOffset(-2),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-assets",
    title: "Collect launch assets",
    description: "Gather screenshots, product imagery, and press materials.",
    projectId: "project-launch",
    status: "todo",
    priority: "low",
    dueDate: dateOffset(6),
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: "task-notes",
    title: "Share meeting notes",
    description: "Send the key decisions and follow-up actions.",
    projectId: null,
    status: "todo",
    priority: "low",
    dueDate: dateOffset(5),
    createdAt,
    updatedAt: createdAt,
  },
];

export const initialWorkspace: WorkspaceData = {
  projects: seedProjects,
  tasks: seedTasks,
};
