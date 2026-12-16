import Link from "next/link";
export const metadata = { title: "Адмінка — Blade Club", robots: { index: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-10 flex items-center justify-between border-b border-steel pb-4">
        <p className="font-display text-xl font-black uppercase">Blade Club</p>
        <nav className="flex gap-6 text-sm"><Link href="/admin">Записи</Link><Link href="/admin/settings">Графік і ціни</Link><Link href="/" className="text-mute">Сайт</Link></nav>
      </header>
      {children}
    </div>
  );
}
