"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function Login() {
  const [err, setErr] = useState("");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!url || !key) return;
    const f = new FormData(e.currentTarget);
    const { error } = await createBrowserClient(url, key).auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) setErr("Невірний email або пароль"); else location.href = "/admin";
  }
  return (
    <main className="grid min-h-svh place-items-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <p className="tc">Blade Club · адмінка</p>
        <h1 className="font-display text-4xl font-black uppercase">Вхід</h1>
        {!url && <p className="text-[#ff8a8a]">Supabase не налаштовано (див. .env.example).</p>}
        <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" className="field" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Пароль" aria-label="Пароль" className="field" />
        {err && <p role="alert" className="text-[#ff8a8a]">{err}</p>}
        <button className="btn-lime w-full justify-center" disabled={!url}>Увійти</button>
      </form>
    </main>
  );
}
