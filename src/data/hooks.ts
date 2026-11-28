import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { mockApi } from "./mockApi";
import type { NewProject, NewTask, ProjectUpdates, TaskUpdates } from "../types/models";

export const workspaceQueryKey = ["workspace"] as const;

export function useWorkspace() {
  return useQuery({
    queryKey: workspaceQueryKey,
    queryFn: mockApi.listWorkspace,
  });
}

export function useResetWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.resetWorkspace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewTask) => mockApi.createTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: TaskUpdates }) =>
      mockApi.updateTask(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mockApi.deleteTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewProject) => mockApi.createProject(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: ProjectUpdates }) =>
      mockApi.updateProject(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mockApi.deleteProject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceQueryKey }),
  });
}
