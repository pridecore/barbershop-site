export default function Timecode({ t, label, className = "" }: { t: string; label: string; className?: string }) {
  return <p className={`tc absolute left-4 top-6 z-10 md:left-10 md:top-8 ${className}`}><span className="text-bone">{t}</span> — {label}</p>;
}
