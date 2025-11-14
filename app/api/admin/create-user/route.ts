// /app/api/admin/create-user/route.ts
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { firstname, lastname, email, password, role } = await req.json();

    if (!email || !password || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 1️⃣ Create user in Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role },
      });

    if (authError || !authData.user)
      throw authError || new Error("No user returned");

    // 2️⃣ Insert user into `users` table with role
    const { data: dbData, error: dbError } = await supabase
      .from("users")
      .insert([
        {
          user_id: authData.user.id,
          email: authData.user.email,
          role,
          firstname,
          lastname,
        },
      ])
      .select() // <--- Make sure Supabase returns the inserted row(s)
      .single(); // <--- Returns the first row as object instead of array

    if (dbError || !dbData)
      throw dbError || new Error("Failed to insert user into DB");

    return NextResponse.json({ user: dbData }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Error creating user" },
      { status: 400 }
    );
  }
}
