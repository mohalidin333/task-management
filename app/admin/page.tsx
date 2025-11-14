"use client";

import React from "react";
import { createClient } from "@/lib/supabase/client";
import { useQuery } from "@tanstack/react-query";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

import {
  Users,
  UserCog,
  PenTool,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListTodo,
  TrendingUp,
  LayoutDashboard,
} from "lucide-react";

const supabase = createClient();

// Fetch users
const fetchUsers = async () => {
  const { data, error } = await supabase.from("users").select("*");
  if (error) throw new Error(error.message);
  return data;
};

// Fetch tasks
const fetchTasks = async () => {
  const { data, error } = await supabase.from("tasks").select("*");
  if (error) throw new Error(error.message);
  return data;
};

export default function AdminPage() {
  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const { data: tasks = [], isLoading: loadingTasks } = useQuery({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  if (loadingUsers || loadingTasks) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="space-y-3 text-center">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-black text-sm">Loading dashboard</p>
        </div>
      </div>
    );
  }

  // user counts
  const totalAdmins = users.filter((u) => u.role === "Admin").length;
  const totalCreators = users.filter((u) => u.role === "Creator").length;
  const totalTakers = users.filter((u) => u.role === "Taker").length;

  // task counts
  const totalPending = tasks.filter((t) => t.status === "Pending").length;
  const totalInProgress = tasks.filter(
    (t) => t.status === "In Progress"
  ).length;
  const totalCompleted = tasks.filter((t) => t.status === "Completed").length;

  // chart config
  // Task card background colors
  const taskColors = {
    pending: "bg-yellow-50 text-yellow-800",
    inProgress: "bg-orange-50 text-orange-800",
    completed: "bg-green-50 text-green-800",
  };

  // Chart config with smooth colors
  const chartConfig = {
    pending: {
      label: "Pending",
      color: "#facc15", // smooth yellow
    },
    inProgress: {
      label: "In Progress",
      color: "#f97316", // smooth orange
    },
    completed: {
      label: "Completed",
      color: "#22c55e", // smooth green
    },
  };

  const chartData = [
    {
      pending: totalPending,
      inProgress: totalInProgress,
      completed: totalCompleted,
    },
  ];

  return (
    <div className="min-h-screen bg-white p-6 text-black">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <header className="flex items-center gap-3">
          <div className="p-3 rounded-lg border border-gray-300">
            <LayoutDashboard className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold">Dashboard</h1>
            <p className="text-sm text-neutral-600">Users and tasks overview</p>
          </div>
        </header>

        {/* Users section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            <h2 className="text-xl font-medium">Users</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Admin card */}
            <div className="border border-gray-300 p-6 rounded-xl hover:bg-neutral-50 transition">
              <div className="flex justify-between items-center mb-4">
                <UserCog className="w-7 h-7" />
                <span className="text-xs uppercase tracking-wider">Admin</span>
              </div>
              <div className="text-4xl font-bold">{totalAdmins}</div>
              <p className="text-sm text-neutral-600">Total admins</p>
            </div>

            {/* Creator */}
            <div className="border border-gray-300 p-6 rounded-xl hover:bg-neutral-50 transition">
              <div className="flex justify-between items-center mb-4">
                <PenTool className="w-7 h-7" />
                <span className="text-xs uppercase tracking-wider">
                  Creator
                </span>
              </div>
              <div className="text-4xl font-bold">{totalCreators}</div>
              <p className="text-sm text-neutral-600">Total creators</p>
            </div>

            {/* Taker */}
            <div className="border border-gray-300 p-6 rounded-xl hover:bg-neutral-50 transition">
              <div className="flex justify-between items-center mb-4">
                <CheckCircle2 className="w-7 h-7" />
                <span className="text-xs uppercase tracking-wider">Taker</span>
              </div>
              <div className="text-4xl font-bold">{totalTakers}</div>
              <p className="text-sm text-neutral-600">Total takers</p>
            </div>
          </div>
        </section>

        {/* Tasks section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ListTodo className="w-5 h-5" />
            <h2 className="text-xl font-medium">Tasks</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pending */}
            <div
              className={`border border-gray-300 p-6 rounded-xl hover:bg-yellow-100 transition ${taskColors.pending}`}
            >
              <div className="flex justify-between items-center mb-4">
                <AlertCircle className="w-7 h-7" />
                <span className="text-xs uppercase">Pending</span>
              </div>
              <div className="text-4xl font-bold">{totalPending}</div>
              <p className="text-sm text-neutral-600">Awaiting action</p>
            </div>

            {/* In Progress */}
            <div
              className={`border border-gray-300 p-6 rounded-xl hover:bg-orange-100 transition ${taskColors.inProgress}`}
            >
              <div className="flex justify-between items-center mb-4">
                <Clock className="w-7 h-7" />
                <span className="text-xs uppercase">Active</span>
              </div>
              <div className="text-4xl font-bold">{totalInProgress}</div>
              <p className="text-sm text-neutral-600">In progress</p>
            </div>

            {/* Completed */}
            <div
              className={`border border-gray-300 p-6 rounded-xl hover:bg-green-100 transition ${taskColors.completed}`}
            >
              <div className="flex justify-between items-center mb-4">
                <CheckCircle2 className="w-7 h-7" />
                <span className="text-xs uppercase">Completed</span>
              </div>
              <div className="text-4xl font-bold">{totalCompleted}</div>
              <p className="text-sm text-neutral-600">Finished tasks</p>
            </div>
          </div>
        </section>

        {/* Chart */}
        <section className="border border-gray-300 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5" />
            <h2 className="text-xl font-medium">Task distribution</h2>
          </div>

          <ChartContainer config={chartConfig} className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey={() => ""} tick={false} axisLine={false} />
                <YAxis allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="pending"
                  fill={chartConfig.pending.color}
                  radius={6}
                />
                <Bar
                  dataKey="inProgress"
                  fill={chartConfig.inProgress.color}
                  radius={6}
                />
                <Bar
                  dataKey="completed"
                  fill={chartConfig.completed.color}
                  radius={6}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </section>
      </div>
    </div>
  );
}
