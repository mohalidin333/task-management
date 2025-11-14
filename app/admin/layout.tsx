"use client";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface SidebarProviderStyle {
  [key: string]: string;
  "--sidebar-width": string;
  "--sidebar-width-mobile": string;
}

export default function AdminLayout({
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
    <SidebarProvider>
      <AppSidebar />
      <div className="w-full relative overflow-hidden">
        <header className="bg-white border-b py-3 px-4 sticky top-0 z-10 flex items-center justify-between">
          <SidebarTrigger className="border" />

          <div className="flex items-center gap-4">
            <span className="text-sm">{user?.email}</span>
            <Button onClick={handleLogout}>
              <LogOut />
            </Button>
          </div>
        </header>
        {children}
      </div>
    </SidebarProvider>
  );
}
