"use client";

import { useActionState } from "react";
import { sendMessage } from "@/app/contact/actions";
import { contactFields, type ContactField, type ContactState } from "@/lib/contact";

const box =
  "mt-2 block w-full rounded-[1rem_.7rem_1.1rem_.8rem] border border-ink/25 bg-cream/70 px-4 py-3 text-lg text-ink outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/30 aria-invalid:border-[#a3271f]";

export default function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-organic border border-ink/10 bg-cream/60 p-8 text-center">
        <p className="font-display text-3xl">Thank you</p>
        <p className="mt-3 text-lg text-ink/80">Your message is on its way.</p>
      </div>
    );
  }

  const field = (name: ContactField, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const error = state.errors?.[name];
    return (
      <div>
        <label htmlFor={name}>
          {label} {contactFields[name].required ? null : <span className="text-ink/65">(optional)</span>}
        </label>
        <input
          id={name}
          name={name}
          required={contactFields[name].required}
          maxLength={contactFields[name].max}
          defaultValue={state.values?.[name]}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={box}
          {...props}
        />
        {error ? <p id={`${name}-error`} className="mt-1 text-[#a3271f]">{error}</p> : null}
      </div>
    );
  };

  const messageError = state.errors?.message;
  return (
    <form action={action} className="rounded-organic relative space-y-5 border border-ink/10 bg-cream/55 p-5 sm:p-8">
      {field("name", "Name", { autoComplete: "name" })}
      {field("email", "Email", { type: "email", autoComplete: "email" })}
      {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
      <div>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          maxLength={contactFields.message.max}
          defaultValue={state.values?.message}
          aria-invalid={messageError ? true : undefined}
          aria-describedby={messageError ? "message-error" : undefined}
          className={box}
        />
        {messageError ? <p id="message-error" className="mt-1 text-[#a3271f]">{messageError}</p> : null}
      </div>

      {/* a trap for bots: out of sight, out of the tab order, hidden from screen readers */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Leave this empty <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "failed" ? <p role="alert" className="text-[#a3271f]">{state.message}</p> : null}
      <button
        disabled={pending}
        className="rounded-organic cursor-pointer bg-[#6b3a20] px-8 py-3 text-lg text-cream transition hover:bg-[#4f2814] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
