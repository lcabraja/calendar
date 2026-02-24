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

function heatColor(value: number): string {
  if (value >= 3) return "#ef4444";
  if (value === 2) return "#f97316";
  if (value === 1) return "#22c55e";
  return "#1f2937";
}

export function CalendarViewFour() {
  const [mode, setMode] = useState<ViewMode>("year");
  const [selectedDay, setSelectedDay] = useState(clampDay(new Date().getDate()));

  const counts = useMemo(() => eventCountByDay(), []);
  const matrix = useMemo(() => monthGrid(), []);
  const yearBuckets = useMemo(() => yearMonthBuckets(), []);
  const week = useMemo(() => weekForDay(selectedDay), [selectedDay]);
  const dayEvents = useMemo(() => eventsForDay(selectedDay), [selectedDay]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#071318] px-3 py-4 text-[#d2f5ff]">
      <section className="rounded-3xl border border-[#1d5f6f] bg-[#0b2028] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#68d7f6]">Version 4</p>
            <h1 className="text-2xl font-black">Thermal Calendar</h1>
          </div>
          <Link href="/" className="rounded-full border border-[#2b8aa2] px-3 py-1 text-xs">
            Index
          </Link>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-1">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`rounded-xl px-2 py-2 text-xs font-bold uppercase ${
                mode === item ? "bg-[#5ad2f4] text-[#08212e]" : "bg-[#0a2a35] text-[#89d8ef]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {mode === "year" && (
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-[#8cdcf4]">Event heat by month</p>
            <div className="grid grid-cols-4 gap-2">
              {yearBuckets.map((item) => (
                <button
                  key={item.monthName}
                  type="button"
                  className={`rounded-xl border p-2 text-left ${item.active ? "border-[#5ad2f4]" : "border-[#194c59]"}`}
                >
                  <p className="text-[10px] uppercase">{item.monthName}</p>
                  <p className="text-2xl font-black" style={{ color: heatColor(Math.min(3, item.count > 0 ? 3 : 0)) }}>
                    {item.count}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[#194c59] bg-[#081c24] p-2">
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: CALENDAR_DATA.daysInMonth }, (_, i) => i + 1).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className="h-7 rounded-md text-[10px] font-bold"
                    style={{
                      backgroundColor: heatColor(counts.get(day) ?? 0),
                      color: day === selectedDay ? "#ffffff" : "#e5fbff",
                      outline: day === selectedDay ? "2px solid #bae6fd" : "none",
                    }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === "month" && (
          <div>
            <div className="mb-1 grid grid-cols-7 text-center text-[10px] text-[#8cdcf4]">
              {WEEKDAY.map((d) => (
                <span key={`${d}-month`}>{d}</span>
              ))}
            </div>
            <div className="grid gap-1">
              {matrix.map((row, rowIdx) => (
                <div key={`row-${rowIdx + 1}`} className="grid grid-cols-7 gap-1">
                  {row.map((cell, idx) => {
                    const count = cell.inMonth ? counts.get(cell.day) ?? 0 : 0;
                    return (
                      <button
                        key={`${rowIdx + 1}-${idx + 1}`}
                        type="button"
                        onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                        className="h-11 rounded-lg text-left"
                        style={{
                          backgroundColor: cell.inMonth ? heatColor(count) : "#0a2a35",
                          opacity: cell.inMonth ? 1 : 0.4,
                          outline: cell.inMonth && cell.day === selectedDay ? "2px solid #e0f2fe" : "1px solid #1f5d6e",
                        }}
                      >
                        <p className="px-1 text-xs font-bold text-[#e6fdff]">{cell.day}</p>
                        {cell.inMonth && count > 0 && <p className="px-1 text-[10px] text-[#e6fdff]">{count}</p>}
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
              {week.map((day, idx) => {
                const count = day > 0 ? counts.get(day) ?? 0 : 0;
                return (
                  <button
                    key={`${day}-${idx + 1}`}
                    type="button"
                    onClick={() => day > 0 && setSelectedDay(day)}
                    className="h-16 rounded-xl border p-1 text-center"
                    style={{
                      borderColor: day === selectedDay ? "#e0f2fe" : "#1f5d6e",
                      backgroundColor: day < 0 ? "#0a2a35" : heatColor(count),
                      opacity: day < 0 ? 0.5 : 1,
                    }}
                  >
                    <p className="text-[10px] uppercase text-[#e6fdff]">{WEEKDAY[idx]}</p>
                    <p className="text-lg font-black text-white">{day > 0 ? day : "-"}</p>
                    <p className="text-[10px] text-white">{day > 0 ? count : ""}</p>
                  </button>
                );
              })}
            </div>
            <div className="space-y-1">
              {dayEvents.length === 0 && <p className="rounded-xl border border-[#1f5d6e] bg-[#081c24] p-3 text-xs">No events on day.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-xl border border-[#1f5d6e] bg-[#081c24] p-3">
                  <p className="text-[10px] uppercase text-[#8cdcf4]">{item.label}</p>
                  <p className="font-bold text-[#e6fdff]">{item.title}</p>
                  <p className="text-xs text-[#c6edf8]">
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
            <div className="rounded-2xl border border-[#1f5d6e] bg-[#081c24] p-3">
              <p className="text-xs uppercase text-[#8cdcf4]">{CALENDAR_DATA.monthName}</p>
              <p className="text-4xl font-black text-[#ecfeff]">{selectedDay}</p>
              <p className="text-xs">{dayEvents.length} entries</p>
            </div>
            {dayEvents.length === 0 && <p className="rounded-xl border border-[#1f5d6e] bg-[#081c24] p-3 text-xs">No records.</p>}
            {dayEvents.map((item) => (
              <article key={item.id} className="rounded-xl border border-[#1f5d6e] bg-[#0d2932] p-3">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-[10px] uppercase text-[#8cdcf4]">{item.label}</p>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                </div>
                <p className="font-bold text-[#e6fdff]">{item.title}</p>
                <p className="text-xs text-[#c6edf8]">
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
            className={`rounded-xl border px-2 py-2 ${v === 4 ? "border-[#99f6e4] bg-[#5ad2f4]/20" : "border-[#1f5d6e] bg-[#0b2028]"}`}
          >
            /{v}
          </Link>
        ))}
      </nav>
    </main>
  );
}
