import { useQuery } from "@tanstack/react-query";
import { User } from "@/types/user.type";

export const useUsers = () => {
  return useQuery<User[]>({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/get-users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch users");
      return data.users;
    },
    staleTime: 1000 * 60, // 1 min
  });
};
