import { useState } from "react";
import { motion } from "motion/react";
import { hue, type Hue } from "../lib/colors";

const empty = { name: "", email: "", subject: "", message: "" };
type Field = keyof typeof empty;
type Errors = Partial<Record<Field | "submit", string>>;

const fields: { name: Field; label: string; colour: Hue; placeholder: string; type?: string; autoComplete?: string }[] = [
  { name: "name", label: "Full Name", colour: "gold", placeholder: "Enter your full name", autoComplete: "name" },
  { name: "email", label: "Email Address", colour: "teal", placeholder: "your.email@example.com", type: "email", autoComplete: "email" },
  { name: "subject", label: "Subject", colour: "pink", placeholder: "What's this about?" },
  { name: "message", label: "Message", colour: "leaf", placeholder: "Tell me about your project, timeline, and any specific requirements..." },
];

const rules: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim().length < 2 ? "Name must be at least 2 characters" : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Please enter a valid email"),
  subject: (v) => (v.trim().length < 3 ? "Subject must be at least 3 characters" : ""),
  message: (v) => (v.trim().length < 10 ? "Message must be at least 10 characters" : ""),
};

// TODO: connect this to a real inbox (Supabase table, Formspree, Resend...).
// Until then it fails on purpose, so no visitor believes a lost message was sent.
async function sendMessage(message: typeof empty): Promise<void> {
  void message;
  throw new Error("This form isn't connected to an inbox yet, so your message was not sent.");
}

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as Field;
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((all) => ({ ...all, [name]: undefined, submit: undefined }));
    setState("idle");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Errors = {};
    for (const { name } of fields) {
      const problem = rules[name](form[name]);
      if (problem) found[name] = problem;
    }
    setErrors(found);
    const first = fields.find(({ name }) => found[name]);
    if (first) {
      document.getElementById(first.name)?.focus();
      return;
    }

    setState("sending");
    try {
      await sendMessage(form);
      setForm(empty);
      setState("sent");
    } catch (error) {
      setErrors({ submit: error instanceof Error ? error.message : "Failed to send message. Please try again." });
      setState("idle");
    }
  };

  return (
    <section id="contact" className="gutter min-h-screen bg-ink text-paper pb-28 pt-36 sm:pt-44">
      <motion.h1
        className="display text-[19vw] sm:text-[15vw]"
        initial={{ fontStretch: "125%", opacity: 0 }}
        animate={{ fontStretch: "75%", opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      >
        Get in Touch
      </motion.h1>

      <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-[2fr_3fr]">
        <p className="max-w-[32ch] text-xl font-medium leading-snug sm:text-2xl">
          Ready to work together? I'd love to hear about your project and discuss how we can bring your vision to life.
        </p>

        <form onSubmit={onSubmit} noValidate className="space-y-9">
          {fields.map(({ name, label, colour, ...rest }) => {
            const error = errors[name];
            const shared = {
              ...rest,
              id: name,
              name,
              value: form[name],
              onChange,
              required: true,
              "aria-invalid": Boolean(error),
              "aria-describedby": error ? `${name}-error` : undefined,
              className: "peer block w-full resize-none bg-transparent py-3 text-xl outline-none placeholder:text-paper/60 sm:text-2xl",
            };
            return (
              <div key={name}>
                <label htmlFor={name} className="text-base font-semibold" style={{ color: hue[colour] }}>{label}</label>
                <div className="relative border-b-2 border-paper/30">
                  {name === "message" ? <textarea rows={4} {...shared} /> : <input {...shared} />}
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 transition-transform duration-500 peer-focus:scale-x-100" style={{ background: hue[colour] }} />
                </div>
                {error && <p id={`${name}-error`} role="alert" className="mt-2 font-medium text-red">{error}</p>}
              </div>
            );
          })}

          <button type="submit" disabled={state === "sending"} className="btn bg-gold text-ink hover:bg-paper disabled:opacity-60">
            {state === "sending" ? "Sending..." : "Send Message"}
          </button>
          <div aria-live="polite">
            {errors.submit && <p className="font-medium text-red">{errors.submit}</p>}
            {state === "sent" && <p className="font-medium">Message sent. Thank you.</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
