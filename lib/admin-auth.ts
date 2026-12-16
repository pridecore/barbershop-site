import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sb } from "./db";

/** Перевіряє сесію Supabase Auth + allowlist ADMIN_EMAILS. Викликається на кожній сторінці й server action. */
export async function requireAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !sb()) redirect("/admin/login");
  const jar = await cookies();
  const supabase = createServerClient(url, key, { cookies: { getAll: () => jar.getAll(), setAll: () => {} } });
  const { data: { user } } = await supabase.auth.getUser();
  const allow = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!user?.email || !allow.includes(user.email.toLowerCase())) redirect("/admin/login");
  return sb()!;
}
