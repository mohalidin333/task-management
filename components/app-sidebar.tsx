"use client";

import { ClipboardList, Home, ListCheck, Users } from "lucide-react";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: Home,
  },
  {
    title: "Tasks",
    url: "/admin/tasks",
    icon: ListCheck,
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: Users,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarContent>
        <div className="px-4 pt-4">
          <span className="font-medium flex items-center gap-2">
            <ClipboardList /> Task Management
          </span>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Routes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname === item.url;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link
                        href={item.url}
                        className={`
                          flex items-center gap-3 px-3 py-2 rounded-md
                          transition-colors
                          hover:bg-muted/40
                          ${isActive ? "bg-gray-100 text-gray-700 font-semibold" : ""}
                        `}
                      >
                        <item.icon
                          className={`
                            h-4 w-4
                            ${isActive ? "text-gray-700" : "text-gray-600"}
                          `}
                        />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
