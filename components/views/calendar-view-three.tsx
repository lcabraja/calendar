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
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarViewThree() {
  const [mode, setMode] = useState<ViewMode>("week");
  const [selectedDay, setSelectedDay] = useState(clampDay(new Date().getDate()));

  const counts = useMemo(() => eventCountByDay(), []);
  const matrix = useMemo(() => monthGrid(), []);
  const yearBuckets = useMemo(() => yearMonthBuckets(), []);
  const week = useMemo(() => weekForDay(selectedDay), [selectedDay]);
  const dayEvents = useMemo(() => eventsForDay(selectedDay), [selectedDay]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#0f172a] px-3 py-4 text-[#d9e8ff]">
      <section className="rounded-[26px] border border-[#1d2b48] bg-[#111b31] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#84ccff]">Version 3</p>
            <h1 className="text-2xl font-black text-[#eff6ff]">Signal Rail</h1>
          </div>
          <Link href="/" className="rounded-full border border-[#2f456f] px-3 py-1 text-xs">
            Index
          </Link>
        </div>

        <div className="mb-3 flex gap-1 overflow-x-auto rounded-2xl border border-[#243960] bg-[#0a1325] p-1">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`min-w-[74px] rounded-xl px-2 py-2 text-xs font-bold uppercase tracking-wide ${
                mode === m ? "bg-[#84ccff] text-[#06213f]" : "bg-transparent text-[#9db4d8]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {mode === "year" && (
          <div className="grid grid-cols-3 gap-2">
            {yearBuckets.map((item) => (
              <article
                key={item.monthName}
                className={`rounded-2xl border p-2 ${item.active ? "border-[#84ccff] bg-[#102744]" : "border-[#294167] bg-[#0f203a]"}`}
              >
                <p className="text-[10px] uppercase text-[#9db4d8]">{item.monthName}</p>
                <p className="text-xl font-black text-[#eff6ff]">{item.count}</p>
              </article>
            ))}
          </div>
        )}

        {mode === "month" && (
          <div className="space-y-1">
            <div className="grid grid-cols-7 text-center text-[10px] text-[#79a0d3]">
              {WEEKDAY.map((d) => (
                <span key={d}>{d.slice(0, 1)}</span>
              ))}
            </div>
            {matrix.map((row, rowIdx) => (
              <div key={`m-row-${rowIdx + 1}`} className="grid grid-cols-7 gap-1">
                {row.map((cell, idx) => (
                  <button
                    key={`${rowIdx + 1}-${idx + 1}`}
                    type="button"
                    onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                    className={`h-10 rounded-lg border text-xs font-bold ${
                      !cell.inMonth
                        ? "border-[#1e2f4d] bg-[#101d33] text-[#476182]"
                        : selectedDay === cell.day
                          ? "border-[#84ccff] bg-[#84ccff]/25"
                          : "border-[#2a4166] bg-[#0f2038]"
                    }`}
                  >
                    {cell.day}
                    {cell.inMonth && (counts.get(cell.day) ?? 0) > 0 && <span className="block text-[10px] text-[#8ec5ff]">{counts.get(cell.day)}</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        {mode === "week" && (
          <div className="space-y-2">
            <div className="rounded-2xl border border-[#2c4268] bg-[#0b1830] p-2">
              <div className="grid grid-cols-7 gap-1">
                {week.map((day, idx) => {
                  const active = day === selectedDay;
                  return (
                    <button
                      key={`${idx + 1}-${day}`}
                      type="button"
                      onClick={() => day > 0 && setSelectedDay(day)}
                      className={`rounded-xl border px-1 py-2 text-center ${
                        day < 0
                          ? "border-[#172840] bg-[#0a1325] text-[#405577]"
                          : active
                            ? "border-[#84ccff] bg-[#84ccff]/25"
                            : "border-[#244064] bg-[#10213b]"
                      }`}
                    >
                      <p className="text-[10px] uppercase text-[#89a7cf]">{WEEKDAY[idx].slice(0, 1)}</p>
                      <p className="text-lg font-black">{day > 0 ? day : "-"}</p>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              {dayEvents.length === 0 && <p className="rounded-xl border border-[#294167] bg-[#0d1c33] p-3 text-xs">No signal on this day.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="grid grid-cols-[5px_1fr] gap-3 rounded-xl border border-[#2e456f] bg-[#0d1f39] p-3">
                  <span className="rounded-full" style={{ backgroundColor: item.color }} />
                  <div>
                    <p className="text-[10px] uppercase text-[#9db4d8]">{item.label}</p>
                    <p className="font-bold text-[#eff6ff]">{item.title}</p>
                    <p className="text-xs text-[#bfd5f8]">
                      {item.allDay
                        ? "All day"
                        : `${minuteToTime(item.startMinute ?? 0)} - ${minuteToTime((item.startMinute ?? 0) + (item.durationMinute ?? 0))}`}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {mode === "day" && (
          <div className="space-y-2">
            <div className="rounded-2xl border border-[#35517f] bg-gradient-to-r from-[#102743] to-[#0a1a32] p-3">
              <p className="text-xs uppercase text-[#9fb8df]">{CALENDAR_DATA.monthName}</p>
              <p className="text-4xl font-black leading-none text-[#eff6ff]">{selectedDay}</p>
            </div>
            <div className="space-y-1">
              {dayEvents.length === 0 && <p className="rounded-xl border border-[#2e456f] bg-[#0d1f39] p-3 text-xs">No events.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-xl border border-[#2e456f] bg-[#0b1a30] p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <p className="text-[10px] uppercase text-[#9db4d8]">{item.label}</p>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  </div>
                  <p className="font-bold text-[#eff6ff]">{item.title}</p>
                  <p className="text-xs text-[#bfd5f8]">
                    {item.allDay
                      ? "All day"
                      : `${minuteToTime(item.startMinute ?? 0)} - ${minuteToTime((item.startMinute ?? 0) + (item.durationMinute ?? 0))}`}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <nav className="mt-3 grid grid-cols-5 gap-1 text-center text-xs">
        {[1, 2, 3, 4, 5].map((v) => (
          <Link
            key={v}
            href={`/${v}`}
            className={`rounded-xl border px-2 py-2 ${v === 3 ? "border-[#84ccff] bg-[#84ccff]/20" : "border-[#2f456f] bg-[#0b1830]"}`}
          >
            /{v}
          </Link>
        ))}
      </nav>
    </main>
  );
}
