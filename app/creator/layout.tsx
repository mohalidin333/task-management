"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = createClient();
  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !authUser) return null;

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", authUser.id)
        .single();

      if (error) {
        console.error("Error fetching user row:", error);
        return null;
      }

      return data;
    },
  });
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <main>
      <header className="bg-white border-b py-3 px-4 sticky top-0 z-10 flex items-center justify-between">
        <span className="font-bold text-xl">Task Management</span>

        <div className="flex items-center gap-4">
          <span className="text-sm">{user?.email}</span>
          <Button onClick={handleLogout}>
            <LogOut />
          </Button>
        </div>
      </header>
      {children}
    </main>
  );
}
