import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useText } from "@/lib/language";
import { DayTile } from "./DayTile";

const marks = {
  planned: { day: 14, planned: true },
  taught: { day: 14, taught: true },
  paid: { day: 14, taught: true, paid: true },
  noted: { day: 14, taught: true, noted: true },
};

export function LandingMarks() {
  const text = useText();
  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-28">
      <div className="max-w-2xl">
        <h2 id="features-heading" className="home-heading">{text.marks.title}</h2>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{text.marks.text}</p>
      </div>
      <ul className="mt-10 grid gap-x-16 gap-y-9 sm:mt-14 md:grid-cols-2 md:gap-y-12">
        {text.marks.items.map(({ kind, title, text: description }) => {
          const { day, ...state } = marks[kind];
          return (
            <li key={kind} className="flex items-start gap-5 sm:gap-6">
              <DayTile label={day.toLocaleString(text.locale)} aria-hidden="true" {...state} className="w-20 shrink-0 rounded-2xl text-2xl sm:w-24 sm:text-3xl" />
              <div className="pt-1">
                <h3 className="font-sans text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 max-w-sm text-base leading-7 text-muted-foreground">{description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const exampleDates = [
  [1, 3, 6, 8, 10, 13, 15, 17, 20, 22, 24, 27],
  [2, 4, 7, 9, 11, 14, 16, 18, 21],
  [5, 12, 19, 26],
];

export function LandingOverview() {
  const { overview: text, locale } = useText();
  const number = (value) => value.toLocaleString(locale);
  const total = exampleDates.reduce((sum, dates) => sum + dates.length, 0);
  return (
    <section aria-labelledby="overview-heading">
      <div className="max-w-2xl">
        <h2 id="overview-heading" className="home-heading">{text.title}</h2>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{text.text}</p>
      </div>
      <figure aria-label={text.label} className="mt-10 rounded-3xl border bg-card p-5 sm:p-8">
        <dl className="flex flex-wrap gap-x-12 gap-y-4 border-b pb-6">
          {[[text.students, number(exampleDates.length)], [text.total, number(total)], [text.received, `৳${number(14000)}`]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-sans text-2xl font-bold tabular-nums sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="divide-y">
          {exampleDates.map((dates, index) => (
            <li key={text.names[index]} className="grid grid-cols-2 items-center gap-x-6 gap-y-3 py-5 last:pb-0 lg:grid-cols-[7rem_1fr_6rem]">
              <h3 className="font-sans text-base font-semibold">{text.names[index]}</h3>
              <p className="text-right text-sm text-muted-foreground lg:order-last">{text.classes(number(dates.length))}</p>
              <div className="col-span-2 grid grid-cols-6 gap-1.5 sm:grid-cols-12 lg:col-span-1">
                {Array.from({ length: 12 }, (_, slot) => (
                  <span key={slot} className={`flex h-10 items-center justify-center rounded-lg font-sans text-sm font-semibold tabular-nums ${dates[slot] ? "bg-primary/15 dark:bg-primary/20" : "bg-muted"}`}>
                    {dates[slot] && number(dates[slot])}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </figure>
    </section>
  );
}

export function LandingSteps() {
  const { steps, locale } = useText();
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-28">
      <h2 id="how-heading" className="home-heading">{steps.title}</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
        {steps.items.map(({ title, text }, index) => (
          <li key={title} className="flex gap-5 md:block">
            <span aria-hidden="true" className="home-count w-9 shrink-0 font-brand text-5xl leading-none text-primary">{(index + 1).toLocaleString(locale)}</span>
            <div className="md:mt-5">
              <h3 className="font-sans text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 max-w-sm text-base leading-7 text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LandingFaq() {
  const { faq } = useText();
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-28">
      <h2 id="faq-heading" className="home-heading">{faq.title}</h2>
      <Accordion type="single" collapsible className="mt-6">
        {faq.items.map(({ question, answer }, index) => (
          <AccordionItem key={index} value={`faq-${index}`}>
            <AccordionTrigger className="font-sans text-left text-base leading-7">{question}</AccordionTrigger>
            <AccordionContent className="max-w-prose font-sans text-base leading-7 text-muted-foreground">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
