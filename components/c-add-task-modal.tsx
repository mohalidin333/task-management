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
import { createClient } from "@/lib/supabase/client";

interface AddTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (task: Task) => void;
  handleOpenAddTaskModal: () => void;
}

export default function CAddTaskModal({
  open,
  onOpenChange,
  onSave,
}: AddTaskModalProps) {
  const [formData, setFormData] = useState<Task>({
    task: "",
    description: "",
    priority_level: "Medium",
    start_date: "",
    due_date: "",
    creator_id: "",
    creator_name: "",
    taker_id: "",
    taker_name: "",
    status: "Pending",
  });

  useEffect(() => {
    //    set creator_id and creator_name from logged in user using supabase auth
    const fetchUser = async () => {
      const {
        data: { user },
      } = await createClient().auth.getUser();
      const { data: userData } = await createClient()
        .from("users")
        .select("*")
        .eq("user_id", user?.id)
        .single();
      if (user) {
        setFormData((prev) => ({
          ...prev,
          creator_id: userData.user_id,
          creator_name: userData.firstname + " " + userData.lastname,
        }));
      }
    };
    fetchUser();
  }, [open]);

  // Fetch users
  const { data: users, isLoading, error } = useUsers();

  const creators =
    users?.filter((u) => u.role === "Creator" && u.user_id) ?? [];
  const takers = users?.filter((u) => u.role === "Taker" && u.user_id) ?? [];

  useEffect(() => {
    if (error) toast.error("Failed to load users");
  }, [error]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.task || !formData.description) {
      toast.error("Please fill out required fields");
      return;
    }

    // Create payload exactly matching DB columns
    const payload = {
      task: formData.task,
      description: formData.description,
      creator_id: formData.creator_id || null,
      taker_id: formData.taker_id || null,
      priority_level: formData.priority_level,
      start_date: formData.start_date || null,
      due_date: formData.due_date || null,
      status: formData.status,
      creator_name: formData.creator_name || null,

      taker_name: formData.taker_name || null,
    };

    onSave(payload as Task);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Task Title */}
          <div className="space-y-2">
            <Label htmlFor="task">Task Title *</Label>
            <Input
              id="task"
              name="task"
              placeholder="Enter task name"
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
              placeholder="Describe the task"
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
                setFormData((p) => ({ ...p, priority_level: val }))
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
            {/* Creator */}
            {/* <div className="space-y-2">
              <Label>Creator (Task Creator)</Label>
              <Select
                value={formData.creator_id}
                onValueChange={(val) => {
                  const selected = creators.find((c) => c.user_id === val);
                  if (selected) {
                    setFormData((p) => ({
                      ...p,
                      creator_id: selected.user_id,
                      creator_name: `${selected.firstname} ${selected.lastname}`,
                    }));
                  }
                }}
                disabled={isLoading}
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

            {/* Taker */}
            <div className="space-y-2">
              <Label>Assign To</Label>
              <Select
                value={formData.taker_id}
                onValueChange={(val) => {
                  const selected = takers.find((t) => t.user_id === val);
                  if (selected) {
                    setFormData((p) => ({
                      ...p,
                      taker_id: selected.user_id,
                      taker_name: `${selected.firstname} ${selected.lastname}`,
                    }));
                  }
                }}
                disabled={isLoading}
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
                setFormData((p) => ({ ...p, status: val as Task["status"] }))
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
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
