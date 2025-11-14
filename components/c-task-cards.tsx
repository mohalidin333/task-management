"use client";

import { Task } from "@/types/task.type";
import { Button } from "./ui/button";
import {
  Plus,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
  User,
  Users,
  Edit3,
  Trash2,
  Flag,
  ListTodo,
} from "lucide-react";

export default function CTaskCards({
  pendingTasks,
  inProgressTasks,
  completedTasks,
  handleEdit,
  handleDelete,
  handleOpenAddTaskModal,
}: {
  pendingTasks: Task[];
  inProgressTasks: Task[];
  completedTasks: Task[];
  handleEdit: (task: Task) => void;
  handleDelete: (task: Task) => void;
  handleOpenAddTaskModal: () => void;
}) {
  const totalTasks =
    pendingTasks.length + inProgressTasks.length + completedTasks.length;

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
  }: {
    task: Task;
    statusColor: string;
  }) => (
    <li
      className={`group relative bg-gray-50 border-l-4 ${statusColor} rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden`}
    >
      <div className="p-4 flex flex-col gap-2">
        {/* Action buttons */}
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="p-1 rounded-md text-gray-500 hover:text-gray-700"
            onClick={() => handleEdit(task)}
            title="Edit task"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            className="p-1 rounded-md text-gray-500 hover:text-red-600"
            onClick={() => handleDelete(task)}
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Task title */}
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
          {task.task}
        </h3>
        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2">{task.description}</p>

        {/* Priority */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
              task.priority_level
            )}`}
          >
            <Flag className="w-3 h-3" />
            <span>{task.priority_level || "Medium"} Priority</span>
          </div>
        </div>

        {/* Start & Due Dates */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>Start: {task.start_date || "Not set"}</span>
          <span>Due: {task.due_date || "No due date"}</span>
        </div>

        {/* Users */}
        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          {/* <div className="flex items-center gap-1">
            <User className="w-3 h-3 text-gray-500" />
            <span>{task.creator_name || "Unknown"}</span>
          </div> */}
          <div className="flex items-center gap-1">
            <Users className="w-3 h-3 text-gray-500" />
            <span>{task.taker_name || "Unassigned"}</span>
          </div>
        </div>
      </div>
    </li>
  );

  const Column = ({
    title,
    icon: Icon,
    tasks,
    color,
    statusColor,
    emptyText,
  }: any) => (
    <div className="bg-white rounded-2xl shadow p-4 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-gray-900 font-bold text-lg">
          {title} ({tasks.length})
        </h2>
      </div>

      {/* Tasks */}
      <ul className="flex-1 space-y-3 overflow-y-auto">
        {tasks.length > 0 ? (
          tasks.map((task: Task, idx: number) => (
            <TaskCard key={idx} task={task} statusColor={statusColor} />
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
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between border-b rounded-xl p-4">
        <div className="flex items-center gap-3">
          <ListTodo className="w-6 h-6" />
          <h1 className="font-bold text-xl">Tasks ({totalTasks})</h1>
        </div>
        <Button
          onClick={handleOpenAddTaskModal}
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </Button>
      </div>

      {/* Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Column
          title="Pending"
          icon={AlertCircle}
          tasks={pendingTasks}
          color="border border-yellow-300 bg-yellow-50 text-yellow-800"
          statusColor="border-yellow-400"
          emptyText="No pending tasks"
        />
        <Column
          title="In Progress"
          icon={Clock}
          tasks={inProgressTasks}
          color="border border-orange-300 bg-orange-50 text-orange-800"
          statusColor="border-orange-400"
          emptyText="No tasks in progress"
        />
        <Column
          title="Completed"
          icon={CheckCircle2}
          tasks={completedTasks}
          color="border border-green-300 bg-green-50 text-green-800"
          statusColor="border-green-400"
          emptyText="No completed tasks"
        />
      </div>
    </div>
  );
}
