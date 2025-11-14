"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import TaskCards from "@/components/task-cards";
import EditTaskModal from "@/components/edit-task-modal";
import { Task } from "@/types/task.type";
import CAddTaskModal from "@/components/c-add-task-modal";
import CEditTaskModal from "@/components/c-edit-task-modal";
import CDeleteTaskModal from "@/components/c-delete-task-modal";
import TTaskCards from "@/components/t-task-cards";

const supabase = createClient();

// ✅ Fetch all tasks
const fetchTasks = async (): Promise<Task[]> => {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("taker_id", userId);
  if (error) throw new Error(error.message);
  return data;
};

export default function TakerPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);

  const queryClient = useQueryClient();

  // ✅ Fetch tasks with react-query
  const {
    data: tasks = [],
    isLoading,
    error,
  } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  // ✅ Split tasks by status
  const pendingTasks = tasks.filter((t) => t.status === "Pending");
  const inProgressTasks = tasks.filter((t) => t.status === "In Progress");
  const completedTasks = tasks.filter((t) => t.status === "Completed");

  if (isLoading) return <div>Loading tasks...</div>;
  if (error) return <div>Failed to load tasks</div>;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Task Cards */}
      <TTaskCards
        {...{
          pendingTasks,
          inProgressTasks,
          completedTasks,
          handleOpenAddTaskModal: () => setIsAddModalOpen(true),
        }}
      />

   
    </div>
  );
}
