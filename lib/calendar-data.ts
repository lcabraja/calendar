export type ViewMode = "year" | "month" | "week" | "day";

export type CalendarEvent = {
  id: string;
  title: string;
  day: number;
  allDay: boolean;
  startMinute: number | null;
  durationMinute: number | null;
  label: string;
  color: string;
};

export type CalendarData = {
  year: number;
  month: number;
  monthName: string;
  daysInMonth: number;
  firstWeekday: number;
  events: CalendarEvent[];
};

const TITLES = [
  "Design Crit",
  "Vendor Sync",
  "Code Freeze",
  "Roadmap Draft",
  "Lunch + Learn",
  "Field Interview",
  "Ops Review",
  "Sprint Demo",
  "AI Lab",
  "User Research",
  "Brand Board",
  "Finance Check-in",
  "Product QA",
  "Hiring Panel",
  "SEO Snapshot",
  "Launch Prep",
  "Infra Patch",
  "Growth Pulse",
  "Partner Call",
  "Town Hall",
  "Press Brief",
  "Campaign Cut",
  "Board Notes",
  "Wellness Block",
  "Stakeholder Review",
  "Legal Pass",
  "Training Session",
  "Office Hours",
  "Pitch Rehearsal",
  "Data Deep Dive",
] as const;

const LABELS = [
  "Studio",
  "Ops",
  "Finance",
  "Growth",
  "Product",
  "People",
  "Research",
  "Marketing",
  "Legal",
  "Exec",
] as const;

const COLORS = ["#f97316", "#06b6d4", "#22c55e", "#f43f5e", "#f59e0b", "#8b5cf6", "#10b981"] as const;

function mulberry32(seed: number) {
  let t = seed;
  return function rand() {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rand: () => number): T {
  return list[Math.floor(rand() * list.length)];
}

function createEvent(idx: number, daysInMonth: number, rand: () => number): CalendarEvent {
  const allDay = idx < 8 || rand() > 0.67;
  const day = Math.max(1, Math.min(daysInMonth, Math.floor(rand() * daysInMonth) + 1));

  if (allDay) {
    return {
      id: `evt-${idx + 1}`,
      title: pick(TITLES, rand),
      day,
      allDay: true,
      startMinute: null,
      durationMinute: null,
      label: pick(LABELS, rand),
      color: pick(COLORS, rand),
    };
  }

  const startHour = 7 + Math.floor(rand() * 11);
  const startMinute = startHour * 60 + [0, 15, 30, 45][Math.floor(rand() * 4)];
  const durationMinute = [30, 45, 60, 75, 90][Math.floor(rand() * 5)];

  return {
    id: `evt-${idx + 1}`,
    title: pick(TITLES, rand),
    day,
    allDay: false,
    startMinute,
    durationMinute,
    label: pick(LABELS, rand),
    color: pick(COLORS, rand),
  };
}

function buildData(): CalendarData {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthName = now.toLocaleString("en-US", { month: "long" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  const rand = mulberry32(year * 100 + month + 1);

  const events = Array.from({ length: 20 }, (_, idx) => createEvent(idx, daysInMonth, rand)).sort((a, b) => {
    if (a.day !== b.day) {
      return a.day - b.day;
    }
    if (a.allDay !== b.allDay) {
      return a.allDay ? -1 : 1;
    }
    return (a.startMinute ?? 0) - (b.startMinute ?? 0);
  });

  return { year, month, monthName, daysInMonth, firstWeekday, events };
}

export const CALENDAR_DATA: CalendarData = buildData();

export function minuteToTime(minute: number): string {
  const h24 = Math.floor(minute / 60);
  const m = minute % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = ((h24 + 11) % 12) + 1;
  return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`;
}

export function eventsForDay(day: number): CalendarEvent[] {
  return CALENDAR_DATA.events.filter((eventItem) => eventItem.day === day);
}

export function eventCountByDay(): Map<number, number> {
  const map = new Map<number, number>();
  for (let day = 1; day <= CALENDAR_DATA.daysInMonth; day += 1) {
    map.set(day, 0);
  }
  for (const eventItem of CALENDAR_DATA.events) {
    map.set(eventItem.day, (map.get(eventItem.day) ?? 0) + 1);
  }
  return map;
}

export function monthGrid(): Array<Array<{ day: number; inMonth: boolean }>> {
  const days: Array<{ day: number; inMonth: boolean }> = [];
  const { firstWeekday, daysInMonth, year, month } = CALENDAR_DATA;

  if (firstWeekday > 0) {
    const prevMonthLast = new Date(year, month, 0).getDate();
    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      days.push({ day: prevMonthLast - i, inMonth: false });
    }
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    days.push({ day: d, inMonth: true });
  }

  let nextMonthDay = 1;
  while (days.length % 7 !== 0) {
    days.push({ day: nextMonthDay, inMonth: false });
    nextMonthDay += 1;
  }

  const rows: Array<Array<{ day: number; inMonth: boolean }>> = [];
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7));
  }

  return rows;
}

export function weekForDay(day: number): number[] {
  const base = new Date(CALENDAR_DATA.year, CALENDAR_DATA.month, day);
  const weekday = base.getDay();
  const sunday = new Date(base);
  sunday.setDate(base.getDate() - weekday);

  return Array.from({ length: 7 }, (_, idx) => {
    const current = new Date(sunday);
    current.setDate(sunday.getDate() + idx);
    if (current.getMonth() !== CALENDAR_DATA.month) {
      return -1;
    }
    return current.getDate();
  });
}

export function clampDay(day: number): number {
  return Math.max(1, Math.min(CALENDAR_DATA.daysInMonth, day));
}

export function yearMonthBuckets(): Array<{ monthName: string; count: number; active: boolean }> {
  return Array.from({ length: 12 }, (_, monthIdx) => {
    const monthName = new Date(CALENDAR_DATA.year, monthIdx, 1).toLocaleString("en-US", { month: "short" });
    const count = monthIdx === CALENDAR_DATA.month ? CALENDAR_DATA.events.length : 0;
    return {
      monthName,
      count,
      active: monthIdx === CALENDAR_DATA.month,
    };
  });
}
