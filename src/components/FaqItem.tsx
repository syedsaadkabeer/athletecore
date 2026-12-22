"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import s from "./Landing.module.css";

export default function FaqItem({ question, answer, startOpen = false }: {
  question: string; answer: string; startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();

  return (
    <div className={s.faqItem} data-open={open}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {question}
          <span aria-hidden="true"><Plus size={18} strokeWidth={2.4} /></span>
        </button>
      </h3>
      <div id={id} className={s.faqAnswer}><p>{answer}</p></div>
    </div>
  );
}
