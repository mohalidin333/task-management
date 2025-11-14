"use client";

import React, { useState } from "react";
import TaskCards from "@/components/task-cards";
import AddTaskModal from "@/components/add-task-modal";
import EditTaskModal from "@/components/edit-task-modal";
import { Task } from "@/types/task.type";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DeleteTaskModal from "@/components/delete-task-modal";

const supabase = createClient();

// ✅ Fetch tasks function
const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase.from("tasks").select("*");
  if (error) throw new Error(error.message);
  return data;
};

export default function Tasks() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);

  const queryClient = useQueryClient();

  // ✅ Fetch tasks using react-query
  const { data: tasks } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  // ✅ Split tasks by status
  const pendingTasks = tasks?.filter((t) => t.status === "Pending") ?? [];
  const inProgressTasks =
    tasks?.filter((t) => t.status === "In Progress") ?? [];
  const completedTasks = tasks?.filter((t) => t.status === "Completed") ?? [];

  // ✅ Open Add Task Modal
  const handleOpenAddTaskModal = () => setIsAddModalOpen(true);

  // ✅ Add new task to Supabase & invalidate query
  const handleAddTask = async (task: Task) => {
    try {
      setLoading(true);
      const { error } = await supabase.from("tasks").insert([task]).select();

      if (error) {
        console.error("Supabase insert error:", error);
        toast.error("Failed to add task");
        return;
      }

      toast.success("Task added successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setIsAddModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Open Edit Task Modal
  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    setIsEditModalOpen(true);
  };

  // ✅ Update task in Supabase
  const handleUpdateTask = async (task: Task) => {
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
          creator_id: task.creator_id,
          creator_name: task.creator_name,
          taker_id: task.taker_id,
          taker_name: task.taker_name,
          status: task.status,
        })
        .eq("id", task.id);

      if (error) {
        console.error("Supabase update error:", error);
        toast.error("Failed to update task");
        return;
      }

      toast.success("Task updated successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setIsEditModalOpen(false);
      setSelectedTask(null);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete task handler
  const handleDelete = (task: Task) => {
    setDeleteTask(task);
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Task Cards */}
      <TaskCards
        {...{
          pendingTasks,
          inProgressTasks,
          completedTasks,
          handleEdit,
          handleOpenAddTaskModal,
          handleDelete: handleDelete,
        }}
      />

      {/* Add Task Modal */}
      <AddTaskModal
        handleOpenAddTaskModal={handleOpenAddTaskModal}
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onSave={handleAddTask}
      />

      {/* Edit Task Modal */}
      {selectedTask && (
        <EditTaskModal
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          task={selectedTask}
          onSave={handleUpdateTask}
        />
      )}

      {/* Delete Task Modal */}
      {deleteTask && (
        <DeleteTaskModal
          task={deleteTask}
          open={deleteTask !== null}
          onOpenChange={(open) => setDeleteTask(open ? deleteTask : null)}
        />
      )}
    </div>
  );
}
