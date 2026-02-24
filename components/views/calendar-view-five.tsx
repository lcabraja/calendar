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

export function CalendarViewFive() {
  const [mode, setMode] = useState<ViewMode>("day");
  const [selectedDay, setSelectedDay] = useState(clampDay(new Date().getDate()));

  const counts = useMemo(() => eventCountByDay(), []);
  const matrix = useMemo(() => monthGrid(), []);
  const yearBuckets = useMemo(() => yearMonthBuckets(), []);
  const week = useMemo(() => weekForDay(selectedDay), [selectedDay]);
  const dayEvents = useMemo(() => eventsForDay(selectedDay), [selectedDay]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-[#fcfcfb] px-3 py-4 text-[#0a0a0a]">
      <section className="rounded-[24px] border-2 border-black bg-white p-4 shadow-[6px_6px_0_#0a0a0a]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em]">Version 5</p>
            <h1 className="text-2xl font-black">Mono Stack</h1>
          </div>
          <Link href="/" className="rounded-full border-2 border-black px-3 py-1 text-xs font-bold">
            Index
          </Link>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-1">
          {MODES.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`rounded-lg border-2 border-black px-1 py-2 text-[10px] font-black uppercase tracking-wide ${
                mode === tab ? "bg-black text-white" : "bg-white text-black"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {mode === "year" && (
          <div className="grid grid-cols-3 gap-1">
            {yearBuckets.map((item) => (
              <article key={item.monthName} className={`rounded-lg border-2 border-black p-2 ${item.active ? "bg-black text-white" : "bg-white"}`}>
                <p className="text-[10px] uppercase">{item.monthName}</p>
                <p className="text-2xl font-black leading-none">{item.count}</p>
              </article>
            ))}
          </div>
        )}

        {mode === "month" && (
          <div>
            <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase">
              {WEEKDAY.map((d) => (
                <span key={`d-${d}`}>{d.slice(0, 1)}</span>
              ))}
            </div>
            <div className="grid gap-1">
              {matrix.map((row, rowIdx) => (
                <div key={`row-${rowIdx + 1}`} className="grid grid-cols-7 gap-1">
                  {row.map((cell, idx) => {
                    const isSel = cell.inMonth && selectedDay === cell.day;
                    const count = cell.inMonth ? counts.get(cell.day) ?? 0 : 0;
                    return (
                      <button
                        key={`${rowIdx + 1}-${idx + 1}`}
                        type="button"
                        onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                        className={`h-11 rounded-md border-2 border-black p-1 text-left ${isSel ? "bg-black text-white" : "bg-white text-black"} ${
                          !cell.inMonth ? "opacity-30" : "opacity-100"
                        }`}
                      >
                        <p className="text-[11px] font-black">{cell.day}</p>
                        {cell.inMonth && count > 0 && <p className="text-[10px]">{count}x</p>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === "week" && (
          <div className="space-y-1">
            {week.map((day, idx) => (
              <button
                key={`${idx + 1}-${day}`}
                type="button"
                onClick={() => day > 0 && setSelectedDay(day)}
                className={`grid w-full grid-cols-[38px_1fr_36px] items-center rounded-lg border-2 border-black px-2 py-2 text-left ${
                  day === selectedDay ? "bg-black text-white" : "bg-white text-black"
                } ${day < 0 ? "opacity-25" : "opacity-100"}`}
              >
                <span className="text-[10px] font-black uppercase">{WEEKDAY[idx].slice(0, 1)}</span>
                <span className="text-base font-black">{day > 0 ? `${CALENDAR_DATA.monthName.slice(0, 3)} ${day}` : "outside"}</span>
                <span className="text-right text-xs font-black">{day > 0 ? counts.get(day) : 0}</span>
              </button>
            ))}
          </div>
        )}

        {mode === "day" && (
          <div className="space-y-2">
            <header className="rounded-lg border-2 border-black bg-black p-3 text-white">
              <p className="text-xs uppercase">{CALENDAR_DATA.monthName}</p>
              <p className="text-4xl font-black leading-none">{selectedDay}</p>
              <p className="text-xs uppercase">{dayEvents.length} items</p>
            </header>
            <div className="space-y-1">
              {dayEvents.length === 0 && <p className="rounded-lg border-2 border-black p-3 text-xs font-semibold">No schedule blocks.</p>}
              {dayEvents.map((item) => (
                <article key={item.id} className="rounded-lg border-2 border-black p-3">
                  <p className="text-[10px] font-black uppercase">{item.label}</p>
                  <p className="font-black">{item.title}</p>
                  <p className="text-xs font-semibold">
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

      <nav className="mt-3 grid grid-cols-5 gap-1 text-center text-xs font-black">
        {[1, 2, 3, 4, 5].map((v) => (
          <Link key={v} href={`/${v}`} className={`rounded-md border-2 border-black px-2 py-2 ${v === 5 ? "bg-black text-white" : "bg-white"}`}>
            /{v}
          </Link>
        ))}
      </nav>
    </main>
  );
}
