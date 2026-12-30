import { useState } from "react";
import { useText } from "@/lib/language";
import { getDaysInMonth, getFirstDayOfMonth } from "@/lib/date";
import { DayTile } from "./DayTile";

const TEACHING_DAYS = [1, 3, 6]; // Monday, Wednesday, Saturday

function getExampleMonth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const days = Array.from({ length: getDaysInMonth(year, month) }, (_, i) => i + 1);
  const planned = days.filter((day) => TEACHING_DAYS.includes(new Date(year, month, day).getDay()));
  return { year, month, days, planned, taught: planned.slice(0, 5), paid: planned[1], noted: [planned[2], planned[4]] };
}

export function DemoCalendar() {
  const text = useText();
  const [example] = useState(getExampleMonth);
  const [taught, setTaught] = useState(example.taught);
  const [touched, setTouched] = useState(false);
  const number = (value) => value.toLocaleString(text.locale, { useGrouping: false });
  const date = (day, options) => new Date(example.year, example.month, day).toLocaleDateString(text.locale, options);

  const toggle = (day) => {
    setTouched(true);
    setTaught((previous) => previous.includes(day) ? previous.filter((item) => item !== day) : [...previous, day]);
  };

  return (
    <section aria-label={text.demo.label} className="welcome-preview rounded-3xl border bg-card p-4 sm:p-7">
      <div className="flex items-end justify-between gap-4 px-1">
        <div className="min-w-0">
          <h2 className="font-sans text-lg font-semibold sm:text-xl">{text.demo.student}</h2>
          <p className="text-sm text-muted-foreground">{date(1, { month: "long", year: "numeric" })}</p>
        </div>
        <p aria-live="polite" aria-atomic="true" className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span key={taught.length} className={`home-count font-sans text-5xl font-bold leading-none tabular-nums text-foreground sm:text-6xl ${touched ? "count-change" : ""}`}>{number(taught.length)}</span>
          {" "}{text.demo.count(taught.length)}
        </p>
      </div>
      <div className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-2">
        {text.demo.weekdays.map((day) => (
          <span key={day} aria-hidden="true" className="pb-1 text-center text-xs text-muted-foreground">{day}</span>
        ))}
        {example.days.map((day, index) => (
          <DayTile
            key={day}
            as="button"
            type="button"
            label={number(day)}
            aria-label={date(day, { month: "long", day: "numeric" })}
            aria-pressed={taught.includes(day)}
            onClick={() => toggle(day)}
            style={index === 0 ? { gridColumnStart: getFirstDayOfMonth(example.year, example.month) + 1 } : undefined}
            taught={taught.includes(day)}
            planned={example.planned.includes(day)}
            paid={day === example.paid}
            noted={example.noted.includes(day)}
            delay={touched ? 0 : 350 + example.taught.indexOf(day) * 130}
            className="outline-offset-2 hover:ring-2 hover:ring-primary/50 focus-visible:outline-2 focus-visible:outline-ring"
          />
        ))}
      </div>
      <p className="mt-5 px-1 text-sm font-medium">{text.demo.hint}</p>
      <p className="mt-0.5 px-1 text-sm text-muted-foreground">{text.demo.note}</p>
    </section>
  );
}
