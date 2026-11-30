import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import BackKnob from "@/components/ui/BackKnob";
import SiteHeader from "@/components/ui/SiteHeader";

export const metadata: Metadata = { title: "Contact", description: "Send Studio Shuzu a message." };

export default function ContactPage() {
  return (
    <main className="lasur-paper relative min-h-svh text-ink">
      <SiteHeader tone="dark" />
      <div className="mx-auto max-w-2xl px-4 pt-28 pb-20 sm:px-8 sm:pt-32">
        <BackKnob href="/" label="Back to the home page" />
        <h1 className="font-display mt-6 mb-8 text-4xl leading-tight sm:text-5xl">Contact</h1>
        <ContactForm />
      </div>
    </main>
  );
}
