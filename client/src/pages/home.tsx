import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Calendar,
  Clock,
  Pencil,
  Trash2,
  CheckCircle2,
  ListTodo,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import { format, isPast, isToday, isTomorrow, parseISO } from "date-fns";

type FilterType = "all" | "active" | "completed" | "overdue";
type SortType = "deadline" | "created" | "alphabetical";

function formatDeadline(deadline: Date | string | null): string {
  if (!deadline) return "";
  const date = typeof deadline === "string" ? parseISO(deadline) : deadline;
  
  if (isToday(date)) {
    return `Today at ${format(date, "h:mm a")}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow at ${format(date, "h:mm a")}`;
  }
  return format(date, "MMM d, yyyy 'at' h:mm a");
}

function isOverdue(deadline: Date | string | null, completed: boolean): boolean {
  if (!deadline || completed) return false;
  const date = typeof deadline === "string" ? parseISO(deadline) : deadline;
  return isPast(date);
}

interface TaskFormData {
  title: string;
  description: string;
  deadlineDate: string;
  deadlineTime: string;
}

export default function Home() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("deadline");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    deadlineDate: "",
    deadlineTime: "",
  });

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: TaskFormData) => {
      const deadline = data.deadlineDate && data.deadlineTime
        ? new Date(`${data.deadlineDate}T${data.deadlineTime}`).toISOString()
        : data.deadlineDate
        ? new Date(`${data.deadlineDate}T00:00:00`).toISOString()
        : null;
      
      return apiRequest("POST", "/api/tasks", {
        title: data.title,
        description: data.description || null,
        deadline,
        completed: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setIsAddModalOpen(false);
      resetForm();
      toast({ title: "Task created", description: "Your task has been added successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create task. Please try again.", variant: "destructive" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { title?: string; description?: string | null; deadlineDate?: string; deadlineTime?: string; completed?: boolean } }) => {
      let deadline: string | null | undefined = undefined;
      if (data.deadlineDate !== undefined) {
        deadline = data.deadlineDate && data.deadlineTime
          ? new Date(`${data.deadlineDate}T${data.deadlineTime}`).toISOString()
          : data.deadlineDate
          ? new Date(`${data.deadlineDate}T00:00:00`).toISOString()
          : null;
      }
      
      return apiRequest("PUT", `/api/tasks/${id}`, {
        title: data.title,
        description: data.description,
        deadline,
        completed: data.completed,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setEditingTask(null);
      resetForm();
      toast({ title: "Task updated", description: "Your task has been updated successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update task. Please try again.", variant: "destructive" });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setDeletingTask(null);
      toast({ title: "Task deleted", description: "Your task has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete task. Please try again.", variant: "destructive" });
    },
  });

  const toggleCompleteMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      return apiRequest("PUT", `/api/tasks/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update task status.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ title: "", description: "", deadlineDate: "", deadlineTime: "" });
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    const deadline = task.deadline ? parseISO(task.deadline as unknown as string) : null;
    setFormData({
      title: task.title,
      description: task.description || "",
      deadlineDate: deadline ? format(deadline, "yyyy-MM-dd") : "",
      deadlineTime: deadline ? format(deadline, "HH:mm") : "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast({ title: "Error", description: "Please enter a task title.", variant: "destructive" });
      return;
    }

    if (editingTask) {
      updateTaskMutation.mutate({
        id: editingTask.id,
        data: {
          title: formData.title,
          description: formData.description || null,
          deadlineDate: formData.deadlineDate,
          deadlineTime: formData.deadlineTime,
        },
      });
    } else {
      createTaskMutation.mutate(formData);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    switch (filter) {
      case "active":
        return !task.completed;
      case "completed":
        return task.completed;
      case "overdue":
        return isOverdue(task.deadline, task.completed);
      default:
        return true;
    }
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sort) {
      case "deadline":
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      case "alphabetical":
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
    { value: "overdue", label: "Overdue" },
  ];

  const sortOptions: { value: SortType; label: string }[] = [
    { value: "deadline", label: "Due Date" },
    { value: "alphabetical", label: "Alphabetical" },
  ];

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const overdueCount = tasks.filter((t) => isOverdue(t.deadline, t.completed)).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ListTodo className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-semibold" data-testid="text-app-title">TaskFlow</h1>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setIsAddModalOpen(true);
            }}
            data-testid="button-add-task"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-9 w-20" />
              ))}
            </div>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <ClipboardList className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-medium mb-2" data-testid="text-empty-title">No tasks yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Add your first task to get started. Stay organized and never miss a deadline!
            </p>
            <Button
              onClick={() => {
                resetForm();
                setIsAddModalOpen(true);
              }}
              data-testid="button-add-first-task"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Task
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <div className="flex gap-2 flex-wrap" data-testid="filter-tabs">
                {filterOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={filter === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilter(option.value)}
                    className="relative"
                    data-testid={`button-filter-${option.value}`}
                  >
                    {option.label}
                    {option.value === "overdue" && overdueCount > 0 && (
                      <span className="ml-1.5 text-xs bg-destructive text-destructive-foreground rounded-full px-1.5 min-w-[1.25rem] h-5 inline-flex items-center justify-center">
                        {overdueCount}
                      </span>
                    )}
                  </Button>
                ))}
              </div>
              <div className="sm:ml-auto flex items-center gap-2">
                <Label htmlFor="sort" className="text-sm text-muted-foreground whitespace-nowrap">
                  Sort by:
                </Label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortType)}
                  className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  data-testid="select-sort"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-sm text-muted-foreground mb-4" data-testid="text-task-stats">
              {activeCount} active, {completedCount} completed
            </div>

            <div className="space-y-4">
              {sortedTasks.map((task) => {
                const overdue = isOverdue(task.deadline, task.completed);
                return (
                  <Card
                    key={task.id}
                    className={`p-4 transition-all duration-300 ${
                      task.completed ? "opacity-60" : ""
                    } ${overdue ? "border-destructive/50" : ""}`}
                    data-testid={`card-task-${task.id}`}
                  >
                    <div className="flex gap-4">
                      <div className="pt-0.5">
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={(checked) => {
                            toggleCompleteMutation.mutate({
                              id: task.id,
                              completed: checked === true,
                            });
                          }}
                          aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
                          data-testid={`checkbox-task-${task.id}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3
                              className={`text-base font-medium break-words ${
                                task.completed ? "line-through text-muted-foreground" : ""
                              }`}
                              data-testid={`text-task-title-${task.id}`}
                            >
                              {task.title}
                            </h3>
                            {task.description && (
                              <p
                                className={`text-sm mt-1 break-words ${
                                  task.completed
                                    ? "text-muted-foreground/60"
                                    : "text-muted-foreground"
                                }`}
                                data-testid={`text-task-description-${task.id}`}
                              >
                                {task.description}
                              </p>
                            )}
                            {task.deadline && (
                              <div
                                className={`flex items-center gap-1.5 mt-2 text-xs ${
                                  overdue
                                    ? "text-destructive"
                                    : task.completed
                                    ? "text-muted-foreground/60"
                                    : "text-muted-foreground"
                                }`}
                                data-testid={`text-task-deadline-${task.id}`}
                              >
                                {overdue ? (
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                ) : (
                                  <Calendar className="w-3.5 h-3.5" />
                                )}
                                <span>{formatDeadline(task.deadline)}</span>
                                {overdue && (
                                  <span className="font-medium ml-1">Overdue</span>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditModal(task)}
                              aria-label={`Edit "${task.title}"`}
                              data-testid={`button-edit-task-${task.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeletingTask(task)}
                              aria-label={`Delete "${task.title}"`}
                              data-testid={`button-delete-task-${task.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {sortedTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  {filter === "completed" ? (
                    <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
                  ) : filter === "overdue" ? (
                    <AlertTriangle className="w-6 h-6 text-muted-foreground" />
                  ) : (
                    <ListTodo className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground" data-testid="text-no-tasks-filter">
                  {filter === "completed"
                    ? "No completed tasks yet"
                    : filter === "overdue"
                    ? "No overdue tasks"
                    : filter === "active"
                    ? "All tasks are completed"
                    : "No tasks match your filter"}
                </p>
              </div>
            )}
          </>
        )}
      </main>

      <Dialog
        open={isAddModalOpen || !!editingTask}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddModalOpen(false);
            setEditingTask(null);
            resetForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-lg" data-testid="dialog-task-form">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              {editingTask ? "Edit Task" : "Add New Task"}
            </DialogTitle>
            <DialogDescription>
              {editingTask
                ? "Update the details of your task."
                : "Create a new task with a title, description, and deadline."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                className="w-full"
                data-testid="input-task-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter task description (optional)"
                className="w-full resize-none"
                rows={3}
                data-testid="input-task-description"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deadline-date" className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Date
                </Label>
                <Input
                  id="deadline-date"
                  type="date"
                  value={formData.deadlineDate}
                  onChange={(e) =>
                    setFormData({ ...formData, deadlineDate: e.target.value })
                  }
                  className="w-full"
                  data-testid="input-deadline-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline-time" className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  Time
                </Label>
                <Input
                  id="deadline-time"
                  type="time"
                  value={formData.deadlineTime}
                  onChange={(e) =>
                    setFormData({ ...formData, deadlineTime: e.target.value })
                  }
                  className="w-full"
                  data-testid="input-deadline-time"
                />
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingTask(null);
                  resetForm();
                }}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
                data-testid="button-save-task"
              >
                {createTaskMutation.isPending || updateTaskMutation.isPending
                  ? "Saving..."
                  : editingTask
                  ? "Update Task"
                  : "Add Task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingTask} onOpenChange={(open) => !open && setDeletingTask(null)}>
        <AlertDialogContent data-testid="dialog-delete-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingTask?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingTask && deleteTaskMutation.mutate(deletingTask.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteTaskMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
