// app/api/admin/delete-user/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();

  if (!id)
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });

  try {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;

    const { error: dbError } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("user_id", id);

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}
