import { CalendarDays, Wallet, NotebookPen, LayoutGrid } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { features, steps, faqs } from "@/lib/landingContent";

const icons = [CalendarDays, Wallet, NotebookPen, LayoutGrid];

export function LandingContent() {
  return (
    <div className="space-y-16 border-t py-12 sm:py-16">
      <section id="features" aria-labelledby="features-heading" className="scroll-mt-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Built for private tutors</p>
        <h2 id="features-heading" className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Less admin. A clearer teaching record.</h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Whether you teach online or in person, Tuday helps you keep track of the small details across your students. Open a calendar after each lesson and keep your records up to date.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map(({ title, text }, index) => {
            const Icon = icons[index];
            return (
              <Card key={title} className="gap-0 py-0 shadow-none">
                <CardContent className="p-6">
                  <Icon aria-hidden="true" className="mb-4 size-6 text-primary" />
                  <h3 className="font-sans text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-8">
        <h2 id="how-heading" className="text-3xl font-semibold tracking-tight">From your first student to your next lesson</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3">
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <span className="mb-4 flex size-9 items-center justify-center rounded-full bg-primary/10 font-sans text-sm font-semibold text-primary">{index + 1}</span>
              <h3 className="font-sans text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export function LandingFaq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-8">
      <h2 id="faq-heading" className="text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">A few things to know before your first teaching entry.</p>
      <Accordion type="single" collapsible className="mt-6">
        {faqs.map(({ question, answer }, index) => (
          <AccordionItem key={question} value={`faq-${index}`}>
            <AccordionTrigger className="font-sans text-left text-sm leading-6">{question}</AccordionTrigger>
            <AccordionContent className="font-sans text-sm leading-7 text-muted-foreground">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
