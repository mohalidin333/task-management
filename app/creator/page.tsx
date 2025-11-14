"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Task } from "@/types/task.type";
import CAddTaskModal from "@/components/c-add-task-modal";
import CEditTaskModal from "@/components/c-edit-task-modal";
import CDeleteTaskModal from "@/components/c-delete-task-modal";
import CTaskCards from "@/components/c-task-cards";

const supabase = createClient();

// ✅ Fetch all tasks
const fetchTasks = async (): Promise<Task[]> => {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("creator_id", userId);
  if (error) throw new Error(error.message);
  return data;
};

export default function CreatorPage() {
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

  // ✅ Add new task
  const handleAddTask = async (task: Task) => {
    try {
      setLoading(true);
      const { error } = await supabase.from("tasks").insert([task]);
      if (error) throw error;

      toast.success("Task added successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setIsAddModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add task");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Edit task
  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditing(true);
  };

  const handleSaveEditTask = async (task: Task) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from("tasks")
        .update({
          task: task.task,
          description: task.description,
          priority_level: task.priority_level,
          start_date: task.start_date,
          due_date: task.due_date,
          status: task.status,
          taker_id: task.taker_id,
          taker_name: task.taker_name,
          creator_id: task.creator_id,
          creator_name: task.creator_name,
        })
        .eq("id", task.id);
      if (error) throw error;

      toast.success("Task updated successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update task");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete task
  const handleDeleteTask = async (task: Task) => {
    setDeleteTask(task);
  };

  if (isLoading) return <div>Loading tasks...</div>;
  if (error) return <div>Failed to load tasks</div>;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Task Cards */}
      <CTaskCards
        {...{
          pendingTasks,
          inProgressTasks,
          completedTasks,
          handleEdit: handleEditTask,
          handleDelete: handleDeleteTask,
          handleOpenAddTaskModal: () => setIsAddModalOpen(true),
        }}
      />

      {/* Add Task Modal */}
      <CAddTaskModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onSave={handleAddTask}
        handleOpenAddTaskModal={() => setIsAddModalOpen(true)}
      />

      {/* Edit Task Modal */}
      {selectedTask && isEditing && (
        <CEditTaskModal
          open={isEditing}
          onOpenChange={setIsEditing}
          task={selectedTask}
          onSave={handleSaveEditTask}
        />
      )}


      {/* delete task modal */}
      <CDeleteTaskModal
        task={deleteTask}
        open={deleteTask !== null}
        onOpenChange={(open) => setDeleteTask(open ? deleteTask : null)}
      />
    </div>
  );
}
