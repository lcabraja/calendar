import Link from "next/link";
import { CALENDAR_DATA } from "@/lib/calendar-data";

const cards = [
  { href: "/1", name: "Pulse Grid", note: "Neon dense board with event chips" },
  { href: "/2", name: "Ledger Calendar", note: "Paper-like planner with compact modules" },
  { href: "/3", name: "Signal Rail", note: "Dark tactical panel and stacked rails" },
  { href: "/4", name: "Thermal Calendar", note: "Heatmap-first intensity reading" },
  { href: "/5", name: "Mono Stack", note: "Brutalist monochrome compression" },
];

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#0a0b11] px-3 py-4 text-zinc-100">
      <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-4">
        <p className="text-xs uppercase tracking-[0.22em] text-zinc-400">Calendar Lab</p>
        <h1 className="text-3xl font-black">5 Mobile Calendar Experiments</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Shared data: {CALENDAR_DATA.events.length} random events in {CALENDAR_DATA.monthName} {CALENDAR_DATA.year}. Every view supports
          year/month/week/day windows.
        </p>
      </section>

      <section className="mt-3 grid gap-2">
        {cards.map((card, idx) => (
          <Link key={card.href} href={card.href} className="rounded-2xl border border-zinc-700 bg-zinc-900 p-4 transition hover:border-zinc-300">
            <p className="text-xs uppercase tracking-wide text-zinc-400">View {idx + 1}</p>
            <h2 className="text-xl font-black">{card.name}</h2>
            <p className="text-sm text-zinc-300">{card.note}</p>
            <p className="mt-1 text-sm text-cyan-300">Open {card.href}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
