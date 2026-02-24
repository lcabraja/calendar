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

export function CalendarViewTwo() {
  const [mode, setMode] = useState<ViewMode>("month");
  const [selectedDay, setSelectedDay] = useState(clampDay(new Date().getDate()));

  const counts = useMemo(() => eventCountByDay(), []);
  const matrix = useMemo(() => monthGrid(), []);
  const yearBuckets = useMemo(() => yearMonthBuckets(), []);
  const week = useMemo(() => weekForDay(selectedDay), [selectedDay]);
  const dayEvents = useMemo(() => eventsForDay(selectedDay), [selectedDay]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#f6f2e8] px-3 py-4 text-[#271f18]">
      <section className="rounded-[28px] border border-[#2b2118] bg-[#f9f4ea] p-4 shadow-[0_8px_0_#2b2118]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em]">Version 2</p>
            <h1 className="text-2xl font-black">Ledger Calendar</h1>
          </div>
          <Link href="/" className="rounded-full border border-[#2b2118] px-3 py-1 text-xs font-semibold">
            Index
          </Link>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`rounded-2xl border px-2 py-2 text-xs font-black uppercase tracking-wide ${
                mode === item ? "border-[#2b2118] bg-[#2b2118] text-[#f9f4ea]" : "border-[#2b2118] bg-transparent"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {mode === "year" && (
          <div className="grid grid-cols-2 gap-2">
            {yearBuckets.map((bucket) => (
              <article
                key={bucket.monthName}
                className={`rounded-2xl border p-3 ${bucket.active ? "border-[#2b2118] bg-[#efe2cf]" : "border-[#c7b79c] bg-[#f7efe2]"}`}
              >
                <p className="text-xs uppercase">{bucket.monthName}</p>
                <p className="text-2xl font-black">{bucket.count}</p>
                <p className="text-[11px]">events</p>
              </article>
            ))}
          </div>
        )}

        {mode === "month" && (
          <div>
            <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase">
              {WEEKDAY.map((d) => (
                <span key={d}>{d.slice(0, 1)}</span>
              ))}
            </div>
            <div className="grid gap-1">
              {matrix.map((row, rowIndex) => (
                <div key={`row-${rowIndex + 1}`} className="grid grid-cols-7 gap-1">
                  {row.map((cell, idx) => {
                    const isSelected = cell.inMonth && cell.day === selectedDay;
                    return (
                      <button
                        key={`${rowIndex + 1}-${idx + 1}`}
                        type="button"
                        onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                        className={`relative h-14 rounded-2xl border p-1 text-left ${
                          isSelected
                            ? "border-[#2b2118] bg-[#2b2118] text-[#f8f0e3]"
                            : cell.inMonth
                              ? "border-[#c3b194] bg-[#f8f0e3]"
                              : "border-[#e5d8c2] bg-[#f1e6d4] text-[#b19e82]"
                        }`}
                      >
                        <p className="text-xs font-black">{cell.day}</p>
                        {cell.inMonth && (counts.get(cell.day) ?? 0) > 0 && (
                          <span className="absolute bottom-1 right-1 rounded-full border border-current px-1 text-[10px]">
                            {counts.get(cell.day)}
                          </span>
                        )}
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
            <div className="space-y-1">
              {week.map((day, index) => (
                <button
                  key={`${index + 1}-${day}`}
                  type="button"
                  onClick={() => day > 0 && setSelectedDay(day)}
                  className={`grid w-full grid-cols-[42px_1fr_24px] items-center rounded-2xl border px-3 py-2 text-left ${
                    day === selectedDay ? "border-[#2b2118] bg-[#2b2118] text-[#f8f0e3]" : "border-[#bda98c] bg-[#f8f0e3]"
                  } ${day < 0 ? "opacity-35" : "opacity-100"}`}
                >
                  <span className="text-xs font-black uppercase">{WEEKDAY[index].slice(0, 3)}</span>
                  <span className="text-lg font-black">{day > 0 ? `${CALENDAR_DATA.monthName.slice(0, 3)} ${day}` : "out"}</span>
                  <span className="text-right text-xs">{day > 0 ? counts.get(day) : 0}</span>
                </button>
              ))}
            </div>
            <div className="space-y-1">
              {dayEvents.length === 0 && <p className="rounded-2xl border border-[#bda98c] p-3 text-xs">No activity.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-2xl border border-[#bda98c] bg-[#fdf8f0] p-3">
                  <p className="text-xs uppercase">{item.label}</p>
                  <p className="font-black">{item.title}</p>
                  <p className="text-xs">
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
            <div className="rounded-2xl border border-[#2b2118] bg-[#2b2118] p-3 text-[#f8f0e3]">
              <p className="text-xs uppercase">{CALENDAR_DATA.monthName}</p>
              <p className="text-4xl font-black leading-none">{selectedDay}</p>
            </div>
            <div className="space-y-1">
              {dayEvents.length === 0 && <p className="rounded-2xl border border-[#bda98c] p-3 text-xs">No entries.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-2xl border border-[#2b2118] p-3" style={{ backgroundColor: `${item.color}22` }}>
                  <div className="mb-1 flex items-center justify-between">
                    <p className="text-xs uppercase">{item.label}</p>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  </div>
                  <p className="font-black">{item.title}</p>
                  <p className="text-xs">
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

      <nav className="mt-3 grid grid-cols-5 gap-1 text-center text-xs font-bold">
        {[1, 2, 3, 4, 5].map((v) => (
          <Link
            key={v}
            href={`/${v}`}
            className={`rounded-xl border px-2 py-2 ${v === 2 ? "border-[#2b2118] bg-[#2b2118] text-[#f8f0e3]" : "border-[#bda98c]"}`}
          >
            /{v}
          </Link>
        ))}
      </nav>
    </main>
  );
}
