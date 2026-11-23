"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  contactLimits,
  contactRegions,
  contactSubjects,
  type ContactSubject,
} from "@/lib/contact";

type ContactFormState = {
  subject: ContactSubject | "";
  setSubject: (subject: ContactSubject | "") => void;
  nameInput: { current: HTMLInputElement | null };
};

// Le contexte partage uniquement le sujet et le champ à mettre au focus entre les liens et le formulaire.
const ContactFormContext = createContext<ContactFormState | null>(null);

function useContactForm() {
  const value = useContext(ContactFormContext);
  if (!value) throw new Error("ContactFormProvider est requis");
  return value;
}

export function ContactFormProvider({ children }: { children: ReactNode }) {
  const [subject, setSubject] = useState<ContactSubject | "">("");
  const nameInput = useRef<HTMLInputElement>(null);

  return (
    <ContactFormContext.Provider value={{ subject, setSubject, nameInput }}>
      {children}
    </ContactFormContext.Provider>
  );
}

export function ContactSubjectLink({
  subject,
  className,
  children,
}: {
  subject: ContactSubject;
  className: string;
  children: ReactNode;
}) {
  const form = useContactForm();

  return (
    <a
      href="#formulaire"
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
          return;
        event.preventDefault();
        form.setSubject(subject);
        form.nameInput.current?.closest("#formulaire")?.scrollIntoView();
        form.nameInput.current?.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}

const unavailable =
  "L’envoi a échoué. Vous pouvez réessayer ou écrire à info@resis.ca.";

export function ContactForm() {
  const { subject, setSubject, nameInput } = useContactForm();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    success: boolean;
  }>();

  // Le navigateur transmet les champs JSON à la route Next.js et affiche la confirmation ou l’erreur.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    // Lit les champs avant que l’état d’envoi ne désactive le formulaire.
    const payload = Object.fromEntries(new FormData(form));
    setPending(true);
    setFeedback(undefined);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      setFeedback({
        success: response.ok,
        message: result.message ?? unavailable,
      });
      // La confirmation réinitialise les champs libres et le sujet contrôlé par React.
      if (response.ok) {
        form.reset();
        setSubject("");
      }
    } catch {
      setFeedback({ success: false, message: unavailable });
    } finally {
      setPending(false);
    }
  }

  return (
    <div id="formulaire" className="contact-form-container">
      <h2>
        <i className="fas fa-paper-plane" aria-hidden="true" /> Envoyez-nous un
        message
      </h2>
      <form
        className="contact-form"
        onSubmit={submit}
        method="post"
        aria-busy={pending}
      >
        <fieldset disabled={pending} className="grid gap-4 border-0">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">
                <i className="fas fa-user" aria-hidden="true" /> Nom complet *
              </label>
              <input
                ref={nameInput}
                id="name"
                name="name"
                autoComplete="name"
                maxLength={contactLimits.name}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">
                <i className="fas fa-envelope" aria-hidden="true" /> Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={contactLimits.email}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">
                <i className="fas fa-phone" aria-hidden="true" /> Téléphone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={contactLimits.phone}
              />
            </div>
            <div className="form-group">
              <label htmlFor="region">
                <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                Région
              </label>
              <select id="region" name="region" defaultValue="">
                <option value="">Sélectionnez votre région</option>
                {Object.entries(contactRegions).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="subject">
              <i className="fas fa-tag" aria-hidden="true" /> Sujet *
            </label>
            <select
              id="subject"
              name="subject"
              value={subject}
              onChange={(event) =>
                setSubject(event.target.value as ContactSubject | "")
              }
              required
            >
              <option value="">Sélectionnez un sujet</option>
              {Object.entries(contactSubjects).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="message">
              <i className="fas fa-comment" aria-hidden="true" /> Message *
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              maxLength={contactLimits.message}
              required
            />
          </div>
          <button type="submit" className="btn-submit">
            <i className="fas fa-paper-plane" aria-hidden="true" />{" "}
            {pending ? "Envoi en cours…" : "Envoyer le message"}
          </button>
        </fieldset>
      </form>
      <div role="status" aria-live="polite">
        {feedback && (
          <p
            className={`mt-4 rounded-xl p-3 text-center font-semibold ${feedback.success ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900"}`}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </div>
  );
}
