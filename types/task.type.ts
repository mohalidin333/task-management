export type Task = {
  id?: number;
  task: string;
  description: string;
  priority_level: string;
  start_date: string;
  due_date: string;
  creator_id: string;
  creator_name: string;
  taker_id: string;
  taker_name: string;
  status: "Pending" | "In Progress" | "Completed";
};
