"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Task } from "@/types/task.type";
import { useUsers } from "@/hooks/useUsers";
import { createClient } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";

// ✅ Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

interface EditTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onSave: (task: Task) => void;
}

export default function CEditTaskModal({
  open,
  onOpenChange,
  task,
}: EditTaskModalProps) {
  const [formData, setFormData] = useState<Task | null>(task);
  const [loading, setLoading] = useState(false);

  const queryClient = useQueryClient();

  // Fetch users
  const { data: users, isLoading: usersLoading, error } = useUsers();

  const creators =
    users?.filter((u) => u.role === "Creator" && u.user_id) ?? [];
  const takers = users?.filter((u) => u.role === "Taker" && u.user_id) ?? [];

  // Prefill form data when task changes
  useEffect(() => {
    setFormData(task);
  }, [task]);

  useEffect(() => {
    if (error) toast.error("Failed to load users");
  }, [error]);

  if (!formData) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => prev && { ...prev, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.task || !formData.description) {
      toast.error("Please fill out required fields");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
        .from("tasks")
        .update({
          task: formData.task,
          description: formData.description,
          priority_level: formData.priority_level,
          start_date: formData.start_date,
          due_date: formData.due_date,
          creator_id: formData.creator_id,
          creator_name: formData.creator_name,
          taker_id: formData.taker_id,
          taker_name: formData.taker_name,
          status: formData.status,
        })
        .eq("id", formData.id);

      if (error) {
        console.error(error);
        toast.error("Failed to update task");
        return;
      }

      toast.success("Task updated successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Task Title */}
          <div className="space-y-2">
            <Label htmlFor="task">Task Title *</Label>
            <Input
              id="task"
              name="task"
              value={formData.task}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select
              value={formData.priority_level}
              onValueChange={(val) =>
                setFormData((p) => p && { ...p, priority_level: val })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Start Date + Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Creator + Taker */}
          <div className="grid grid-cols-2 gap-4">
            {/* <div className="space-y-2">
              <Label>Creator</Label>
              <Select
                value={formData.creator_id}
                onValueChange={(val) => {
                  const selected = creators.find((c) => c.user_id === val);
                  if (selected) {
                    setFormData(
                      (p) =>
                        p && {
                          ...p,
                          creator_id: selected.user_id,
                          creator_name: `${selected.firstname} ${selected.lastname}`,
                        }
                    );
                  }
                }}
                disabled={usersLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Creator" />
                </SelectTrigger>
                <SelectContent>
                  {creators.map((c) => (
                    <SelectItem key={c.user_id} value={c.user_id}>
                      {`${c.firstname} ${c.lastname}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div> */}

            <div className="space-y-2">
              <Label>Assignee</Label>
              <Select
                value={formData.taker_id}
                onValueChange={(val) => {
                  const selected = takers.find((t) => t.user_id === val);
                  if (selected) {
                    setFormData(
                      (p) =>
                        p && {
                          ...p,
                          taker_id: selected.user_id,
                          taker_name: `${selected.firstname} ${selected.lastname}`,
                        }
                    );
                  }
                }}
                disabled={usersLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Taker" />
                </SelectTrigger>
                <SelectContent>
                  {takers.map((t) => (
                    <SelectItem key={t.user_id} value={t.user_id}>
                      {`${t.firstname} ${t.lastname}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={formData.status}
              onValueChange={(val) =>
                setFormData((p) => p && { ...p, status: val as Task["status"] })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Update Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
