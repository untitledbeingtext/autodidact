import React, { useMemo, useState, useEffect } from "react";
import { Calendar, CheckCircle2, RefreshCw } from "lucide-react";

function toLocalIsoDate(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(
    dateObj.getDate()
  ).padStart(2, "0")}`;
}

export function buildLessonSchedule(
  lessons = [],
  currentLesson = 1,
  anchorDateStr = "2026-12-16"
) {
  const baseDate = new Date(`${anchorDateStr}T00:00:00`);
  const safeBase = Number.isNaN(baseDate.getTime())
    ? new Date("2026-12-16T00:00:00")
    : baseDate;

  return Array.from({ length: 10 }, (_, idx) => {
    const lessonNum = idx + 1;
    const found = lessons.find((l) => Number(l.lesson) === lessonNum);
    const offsetWeeks = lessonNum - Number(currentLesson || 1);
    const dt = new Date(safeBase);
    dt.setDate(safeBase.getDate() + offsetWeeks * 7);

    let status = "upcoming";
    if (lessonNum < Number(currentLesson || 1)) status = "completed";
    else if (lessonNum === Number(currentLesson || 1)) status = "active";

    return {
      lesson: lessonNum,
      title: found?.title || `Lesson ${lessonNum}`,
      project: found?.project || "",
      concepts: found?.concepts || [],
      lessonUrl: found?.lessonUrl || "",
      date: toLocalIsoDate(dt),
      displayDate: dt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }),
      status,
    };
  });
}

export function LessonProgressStrip({
  scheduledLessons = [],
  selectedLessonNumber = 1,
  onSelectLesson,
}) {
  return (
    <div className="pt-2">
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {scheduledLessons.map((item) => {
          const isSelected = Number(item.lesson) === Number(selectedLessonNumber);
          let boxStyle = "border-emerald-400 bg-white text-emerald-700 hover:bg-emerald-50";
          if (item.status === "completed") {
            boxStyle = "border-slate-300 bg-slate-200 text-slate-700 hover:bg-slate-300";
          } else if (item.status === "active") {
            boxStyle = "border-emerald-600 bg-emerald-600 text-white font-semibold";
          }

          return (
            <button
              key={item.lesson}
              type="button"
              onClick={() => onSelectLesson?.(item)}
              title={`L${item.lesson} (${item.displayDate}): ${item.title}`}
              className={`px-1.5 py-2 rounded-sm border text-center transition cursor-pointer ${boxStyle} ${isSelected ? "ring-2 ring-slate-900 ring-offset-1" : ""
                }`}
            >
              <div className="text-[11px] font-semibold">L{item.lesson}</div>
              <div className="text-[10px] opacity-85 mt-0.5">{item.displayDate}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SidebarMonthlyCalendar({
  scheduledLessons = [],
  classLabel = "",
  onSelectLessonByDate,
  googleConnected = false,
  onConnectGoogleCalendar,
}) {
  const now = new Date();
  const todayIso = toLocalIsoDate(now);

  const [viewDate, setViewDate] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));

  useEffect(() => {
    if (!scheduledLessons || scheduledLessons.length === 0) return;
    const activeLesson =
      scheduledLessons.find((l) => l.status === "active") || scheduledLessons[0];
    if (activeLesson?.date) {
      const [y, m] = activeLesson.date.split("-").map(Number);
      if (y && m) {
        setViewDate(new Date(y, m - 1, 1));
      }
    }
  }, [scheduledLessons]);

  const lessonByDate = useMemo(() => {
    const map = {};
    scheduledLessons.forEach((l) => {
      map[l.date] = l;
    });
    return map;
  }, [scheduledLessons]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="mt-4 mx-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
          <span>{monthLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="px-1.5 py-0.5 text-xs rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="px-1.5 py-0.5 text-xs rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-medium text-slate-400 mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
          <div key={idx}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center text-[11px]">
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} className="h-6" />;

          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isToday = iso === todayIso;
          const matchedLesson = lessonByDate[iso];

          let dayStyle = "text-slate-600 hover:bg-slate-200/70";
          if (matchedLesson?.status === "completed") {
            dayStyle = "bg-slate-300 text-slate-700 font-semibold";
          } else if (matchedLesson?.status === "active") {
            dayStyle = "bg-emerald-600 text-white font-bold shadow-xs";
          } else if (matchedLesson?.status === "upcoming") {
            dayStyle = "border border-emerald-400 text-emerald-700 font-semibold";
          } else if (isToday) {
            dayStyle = "bg-slate-900 text-white font-bold";
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={!matchedLesson}
              onClick={() => matchedLesson && onSelectLessonByDate?.(matchedLesson)}
              title={
                matchedLesson
                  ? `${classLabel ? `${classLabel} • ` : ""}L${matchedLesson.lesson}: ${matchedLesson.title}`
                  : isToday
                    ? `Today (${iso})`
                    : iso
              }
              className={`h-6 w-full rounded flex items-center justify-center transition ${dayStyle} ${isToday && matchedLesson ? "ring-2 ring-amber-400" : ""
                } ${matchedLesson ? "cursor-pointer" : "cursor-default"}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onConnectGoogleCalendar}
        className={`mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border transition cursor-pointer ${googleConnected
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
      >
        {googleConnected ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Google Calendar Synced</span>
          </>
        ) : (
          <>
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Connect Google Calendar</span>
          </>
        )}
      </button>
    </div>
  );
}