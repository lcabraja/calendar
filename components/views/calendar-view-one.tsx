"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CALENDAR_DATA,
  clampDay,
  eventCountByDay,
  eventsForDay,
  minuteToTime,
  monthGrid,
  type ViewMode,
  weekForDay,
  yearMonthBuckets,
} from "@/lib/calendar-data";

const MODES: ViewMode[] = ["year", "month", "week", "day"];
const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

export function CalendarViewOne() {
  const [mode, setMode] = useState<ViewMode>("month");
  const [selectedDay, setSelectedDay] = useState(clampDay(new Date().getDate()));

  const counts = useMemo(() => eventCountByDay(), []);
  const matrix = useMemo(() => monthGrid(), []);
  const yearBuckets = useMemo(() => yearMonthBuckets(), []);
  const week = useMemo(() => weekForDay(selectedDay), [selectedDay]);
  const dayEvents = useMemo(() => eventsForDay(selectedDay), [selectedDay]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#09090b] px-3 py-4 text-zinc-100">
      <section className="relative overflow-hidden rounded-3xl border border-cyan-200/20 bg-gradient-to-br from-cyan-500/10 via-zinc-950 to-orange-500/10 p-4 shadow-[0_0_40px_rgba(6,182,212,0.12)]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-cyan-200/70">Version 1</p>
            <h1 className="text-xl font-black tracking-tight">Pulse Grid</h1>
          </div>
          <Link href="/" className="rounded-full border border-white/20 px-3 py-1 text-xs">
            Index
          </Link>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-1 rounded-2xl bg-black/30 p-1">
          {MODES.map((tab) => (
            <button
              key={tab}
              onClick={() => setMode(tab)}
              className={`rounded-xl px-2 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                mode === tab ? "bg-cyan-400 text-black" : "bg-white/5 text-zinc-300"
              }`}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>

        {mode === "year" && (
          <div className="space-y-2">
            {yearBuckets.map((item) => (
              <div key={item.monthName} className="grid grid-cols-[42px_1fr_36px] items-center gap-2">
                <span className={`text-xs font-bold ${item.active ? "text-cyan-300" : "text-zinc-500"}`}>{item.monthName}</span>
                <div className="h-3 overflow-hidden rounded-full bg-zinc-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-orange-400"
                    style={{ width: `${Math.max(5, item.count * 4)}%`, opacity: item.active ? 1 : 0.2 }}
                  />
                </div>
                <span className="text-right text-xs text-zinc-300">{item.count}</span>
              </div>
            ))}
          </div>
        )}

        {mode === "month" && (
          <div>
            <div className="mb-1 grid grid-cols-7 text-center text-[10px] text-zinc-500">
              {WEEKDAY.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid gap-1">
              {matrix.map((row, rowIndex) => (
                <div key={`row-${rowIndex + 1}`} className="grid grid-cols-7 gap-1">
                  {row.map((cell, idx) => {
                    const isSelected = cell.inMonth && cell.day === selectedDay;
                    const count = cell.inMonth ? counts.get(cell.day) ?? 0 : 0;

                    return (
                      <button
                        key={`${rowIndex + 1}-${idx + 1}`}
                        type="button"
                        onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                        className={`h-12 rounded-xl border px-1 text-left transition ${
                          isSelected
                            ? "border-cyan-300 bg-cyan-300/25"
                            : cell.inMonth
                              ? "border-zinc-800 bg-zinc-900/80"
                              : "border-transparent bg-zinc-900/30 text-zinc-600"
                        }`}
                      >
                        <p className="text-[11px] font-bold">{cell.day}</p>
                        {count > 0 && <p className="text-[10px] text-orange-300">{count} evt</p>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === "week" && (
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1">
              {week.map((day, index) => {
                const active = day === selectedDay;
                return (
                  <button
                    key={`${day}-${index + 1}`}
                    type="button"
                    onClick={() => day > 0 && setSelectedDay(day)}
                    className={`h-14 rounded-2xl border p-1 text-center ${
                      day < 0
                        ? "border-zinc-900 bg-zinc-950 text-zinc-700"
                        : active
                          ? "border-cyan-200 bg-cyan-300/25"
                          : "border-zinc-800 bg-zinc-900"
                    }`}
                  >
                    <p className="text-[10px] text-zinc-500">{WEEKDAY[index]}</p>
                    <p className="text-lg font-black">{day > 0 ? day : "-"}</p>
                    {day > 0 && <p className="text-[10px] text-orange-300">{counts.get(day) ?? 0}</p>}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {dayEvents.length === 0 && <p className="rounded-xl bg-zinc-900 p-3 text-xs">No events selected day.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-2xl bg-zinc-900 p-3">
                  <p className="text-xs uppercase text-zinc-400">{item.label}</p>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-xs text-zinc-300">
                    {item.allDay
                      ? "All day"
                      : `${minuteToTime(item.startMinute ?? 0)} - ${minuteToTime((item.startMinute ?? 0) + (item.durationMinute ?? 0))}`}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {mode === "day" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-zinc-900 p-3">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-zinc-400">{CALENDAR_DATA.monthName}</p>
                <p className="text-2xl font-black">{selectedDay}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Events</p>
                <p className="text-xl font-black text-cyan-300">{dayEvents.length}</p>
              </div>
            </div>
            {dayEvents.length === 0 && <p className="rounded-xl bg-zinc-900 p-3 text-xs">No scheduled blocks.</p>}
            {dayEvents.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border-l-4 bg-zinc-950 p-3"
                style={{ borderColor: item.color }}
              >
                <p className="text-[11px] uppercase tracking-wide text-zinc-400">{item.label}</p>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-zinc-300">
                  {item.allDay
                    ? "All day"
                    : `${minuteToTime(item.startMinute ?? 0)} - ${minuteToTime((item.startMinute ?? 0) + (item.durationMinute ?? 0))}`}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <nav className="mt-3 grid grid-cols-5 gap-1 text-center text-xs">
        {[1, 2, 3, 4, 5].map((v) => (
          <Link
            key={v}
            href={`/${v}`}
            className={`rounded-xl border px-2 py-2 ${v === 1 ? "border-cyan-300 bg-cyan-300/20" : "border-zinc-700 bg-zinc-900"}`}
          >
            /{v}
          </Link>
        ))}
      </nav>
    </main>
  );
}
