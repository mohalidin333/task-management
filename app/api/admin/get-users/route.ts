// /app/api/admin/users/route.ts
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Fetch users from the 'users' table
    const { data: users, error } = await supabase
      .from("users")
      .select("user_id, email, role, created_at, firstname, lastname");

    if (error) throw error;

    return NextResponse.json({ users });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Error fetching users" },
      { status: 400 }
    );
  }
}
