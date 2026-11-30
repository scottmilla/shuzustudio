/** The contact form's rules, shared by the form (browser) and the action (server) */
export const contactFields = {
  name: { max: 100, required: true, missing: "Please add your name." },
  email: { max: 254, required: true, missing: "Please add your email." },
  phone: { max: 40, required: false, missing: "" },
  message: { max: 5000, required: true, missing: "Please write a message." },
} as const;

export type ContactField = keyof typeof contactFields;

export type ContactState = {
  status: "idle" | "invalid" | "failed" | "sent";
  message?: string;
  errors?: Partial<Record<ContactField, string>>;
  /** what they typed, so nothing is lost when something goes wrong */
  values?: Record<ContactField, string>;
};
