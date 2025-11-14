// /app/api/admin/edit-user/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function PUT(req: NextRequest) {
  try {
    const { id, email, role, firstname, lastname } = await req.json();

    if (!id || !email) {
      // only email is required for update
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1️⃣ Update user's email in Supabase Auth
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
      id,
      {
        email,
      }
    );

    if (authError) {
      console.error(authError);
      return NextResponse.json({ error: authError.message }, { status: 500 });
    }

    // 2️⃣ Update role in `users` table if provided
    if (role || email) {
      const { error: dbError } = await supabaseAdmin
        .from("users")
        .update({ role, email, firstname, lastname })
        .eq("user_id", id);

      if (dbError) {
        console.error(dbError);
        return NextResponse.json({ error: dbError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ message: "User updated successfully" });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
