"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function FAQAccordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="mt-8 divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white px-5 sm:px-8">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const answerId = `faq-answer-${index}`;

        return (
          <article key={item.question} className="py-5">
            <h2>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-sm font-semibold text-neutral-900 transition-colors hover:text-[var(--store-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--store-primary)] focus-visible:ring-offset-2"
              >
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  size={20}
                  className={`shrink-0 text-[var(--store-primary)] transition-transform duration-300 ease-in-out ${isOpen ? "rotate-180" : "rotate-0"}`}
                />
              </button>
            </h2>

            <div
              id={answerId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <p className="border-l-2 border-[var(--store-primary)] pl-4 pt-4 text-sm leading-7 text-neutral-600">
                  {item.answer}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
