"use client";

import { Task } from "@/types/task.type";
import { Button } from "./ui/button";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar,
  User,
  Users,
  Flag,
} from "lucide-react";
import { JSX } from "react";

const supabase = createClient();

export default function TTaskStatusCards({
  pendingTasks,
  inProgressTasks,
  completedTasks,
}: {
  pendingTasks: Task[];
  inProgressTasks: Task[];
  completedTasks: Task[];
}) {
  const queryClient = useQueryClient();

  const handleUpdateStatus = async (taskId: number, status: string) => {
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status })
        .eq("id", taskId);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    } catch (err) {
      console.error("Error updating task status:", err);
    }
  };

  // Function to return badge color for priority
  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-orange-600 bg-orange-50";
      case "low":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const TaskCard = ({
    task,
    statusColor,
    actionButton,
  }: {
    task: Task;
    statusColor: string;
    actionButton?: JSX.Element;
  }) => (
    <li
      className={`group relative bg-gray-50 border-l-4 ${statusColor} rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden`}
    >
      <div className="p-4 flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
          {task.task}
        </h3>
        <p className="text-sm text-gray-600 line-clamp-2">{task.description}</p>

        {/* Start & Due Dates */}
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>Start: {task.start_date || "Not set"}</span>
          <span>Due: {task.due_date || "No due date"}</span>
        </div>

        {/* Priority */}
        <div className="flex items-center gap-1 text-xs mt-1">
          <span
            className={`px-2 py-0.5 rounded-full font-medium ${getPriorityColor(
              task.priority_level
            )} flex items-center gap-1`}
          >
            <Flag className="w-3 h-3" />
            {task.priority_level || "Medium"}
          </span>
        </div>

        {/* Creator & Taker */}
        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <User className="w-3 h-3 text-gray-500" />
            <span>{task.creator_name || "Unknown"}</span>
          </div>
          {/* <div className="flex items-center gap-1">
            <Users className="w-3 h-3 text-gray-500" />
            <span>{task.taker_name || "Unassigned"}</span>
          </div> */}
        </div>

        {actionButton && <div className="mt-3">{actionButton}</div>}
      </div>
    </li>
  );

  const Column = ({
    title,
    icon: Icon,
    tasks,
    statusColor,
    emptyText,
    buttonFn,
    buttonText,
    buttonColor,
  }: any) => (
    <div className="bg-white rounded-2xl shadow p-4 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
        <div className={`p-2 rounded-lg ${statusColor}`}>
          <Icon className="w-5 h-5 " />
        </div>
        <h2 className="text-gray-900 font-bold text-lg">
          {title} ({tasks.length})
        </h2>
      </div>

      {/* Tasks */}
      <ul className="flex-1 space-y-3 overflow-y-auto">
        {tasks.length > 0 ? (
          tasks.map((task: Task) => (
            <TaskCard
              key={task.id}
              task={task}
              statusColor={statusColor}
              actionButton={
                buttonFn ? (
                  <Button
                    size="sm"
                    onClick={() => buttonFn(task.id)}
                    className={`bg-${buttonColor}-400 text-white hover:bg-${buttonColor}-500`}
                  >
                    {buttonText}
                  </Button>
                ) : (
                  <span className="text-green-600 font-semibold">
                    Completed
                  </span>
                )
              }
            />
          ))
        ) : (
          <div className="text-center py-12 px-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-400">
            <Icon className="w-12 h-12 mx-auto mb-2" />
            <p>{emptyText}</p>
          </div>
        )}
      </ul>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Column
        title="Pending"
        icon={AlertCircle}
        tasks={pendingTasks}
        statusColor="border border-yellow-300 bg-yellow-50 text-yellow-800"
        emptyText="No pending tasks"
        buttonFn={(id: number) => handleUpdateStatus(id, "In Progress")}
        buttonText="Start"
        buttonColor="orange"
      />
      <Column
        title="In Progress"
        icon={Clock}
        tasks={inProgressTasks}
        statusColor="border border-orange-300 bg-orange-50 text-orange-800"
        emptyText="No tasks in progress"
        buttonFn={(id: number) => handleUpdateStatus(id, "Completed")}
        buttonText="Done"
        buttonColor="green"
      />
      <Column
        title="Completed"
        icon={CheckCircle2}
        tasks={completedTasks}
        statusColor="border border-green-300 bg-green-50 text-green-800"
        emptyText="No completed tasks"
      />
    </div>
  );
}
