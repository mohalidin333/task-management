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

export default function TaskCards({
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
        return "text-blue-600 bg-blue-50";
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
      className={`group relative bg-white border-2 ${statusColor} rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden`}
    >
      {/* Color accent bar */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${statusColor.replace(
          "border-",
          "bg-"
        )}`}
      />

      <div className="p-5">
        {/* Action buttons */}
        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            onClick={() => handleEdit(task)}
            title="Edit task"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            onClick={() => handleDelete(task)}
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Task title */}
        <h3 className="text-lg font-bold text-slate-800 mb-2 pr-20 line-clamp-2">
          {task.task}
        </h3>

        {/* Description */}
        <p className="text-sm text-slate-600 mb-4 line-clamp-2">
          {task.description}
        </p>

        {/* Priority badge */}
        <div className="flex items-center gap-2 mb-4">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getPriorityColor(
              task.priority_level
            )}`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{task.priority_level || "Medium"} Priority</span>
          </div>
        </div>

        {/* Due date */}
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-4 pb-4 border-b border-slate-100">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="font-medium">Due:</span>
          <span>{task.due_date || "No due date"}</span>
        </div>

        {/* Users info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <div className="p-1.5 rounded-lg bg-blue-50">
                <User className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-slate-500">
                Creator:
              </span>
              <span className="font-semibold text-slate-700">
                {task.creator_name || "Unknown"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <div className="p-1.5 rounded-lg bg-green-50">
                <Users className="w-3.5 h-3.5 text-green-600" />
              </div>
              <span className="text-xs font-medium text-slate-500">Taker:</span>
              <span className="font-semibold text-slate-700">
                {task.taker_name || "Unassigned"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </li>
  );

  const ColumnHeader = ({
    icon: Icon,
    title,
    count,
    colorClass,
  }: {
    icon: any;
    title: string;
    count: number;
    colorClass: string;
  }) => (
    <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-200">
      <div className={`p-2.5 rounded-xl ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        <p className="text-sm text-slate-500 font-medium">{count} tasks</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl border border-gray-300">
            <ListTodo className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-2xl text-slate-800">All Tasks</h1>
            <p className="text-sm text-slate-600">
              <span className="font-semibold">{totalTasks}</span> total tasks
            </p>
          </div>
        </div>
        <Button onClick={handleOpenAddTaskModal}>
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </Button>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Column */}
        <div className="bg-gradient-to-b from-yellow-50/30 to-transparent rounded-2xl p-4">
          <ColumnHeader
            icon={AlertCircle}
            title="Pending"
            count={pendingTasks.length}
            colorClass="border border-yellow-300 bg-yellow-50 text-yellow-800"
          />
          <ul className="space-y-4">
            {pendingTasks.length > 0 ? (
              pendingTasks.map((task, index) => (
                <TaskCard
                  key={index}
                  task={task}
                  statusColor="border-yellow-200"
                />
              ))
            ) : (
              <div className="text-center py-12 px-4 bg-white rounded-xl border-2 border-dashed border-slate-200">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No pending tasks</p>
              </div>
            )}
          </ul>
        </div>

        {/* In Progress Column */}
        <div className="bg-gradient-to-b from-orange-50/30 to-transparent rounded-2xl p-4">
          <ColumnHeader
            icon={Clock}
            title="In Progress"
            count={inProgressTasks.length}
            colorClass="border border-orange-300 bg-orange-50 text-orange-800"
          />
          <ul className="space-y-4">
            {inProgressTasks.length > 0 ? (
              inProgressTasks.map((task, index) => (
                <TaskCard
                  key={index}
                  task={task}
                  statusColor="border-orange-200"
                />
              ))
            ) : (
              <div className="text-center py-12 px-4 bg-white rounded-xl border-2 border-dashed border-slate-200">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">
                  No tasks in progress
                </p>
              </div>
            )}
          </ul>
        </div>

        {/* Completed Column */}
        <div className="bg-gradient-to-b from-green-50/30 to-transparent rounded-2xl p-4">
          <ColumnHeader
            icon={CheckCircle2}
            title="Completed"
            count={completedTasks.length}
            colorClass="border border-green-300 bg-green-50 text-green-800"
          />
          <ul className="space-y-4">
            {completedTasks.length > 0 ? (
              completedTasks.map((task, index) => (
                <TaskCard
                  key={index}
                  task={task}
                  statusColor="border-green-200"
                />
              ))
            ) : (
              <div className="text-center py-12 px-4 bg-white rounded-xl border-2 border-dashed border-slate-200">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No completed tasks</p>
              </div>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
