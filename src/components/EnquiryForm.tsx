"use client";

import { useState } from "react";
import { addEnquiry, normalizePhone } from "@/lib/booking-store";

export function EnquiryForm({
  kind,
  heading,
}: {
  kind: "wedding" | "contact";
  heading: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestsEstimate, setGuestsEstimate] = useState("40–80 guests");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || normalizePhone(phone).length < 8) {
      setError("Please provide your name and a valid 10-digit phone number.");
      return;
    }
    if (!message.trim()) {
      setError("Please write a brief note so our Mallital desk can respond helpfully.");
      return;
    }
    setError(null);
    const saved = addEnquiry({
      kind,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      eventDate: kind === "wedding" ? eventDate : undefined,
      guestsEstimate: kind === "wedding" ? guestsEstimate : undefined,
      message: message.trim(),
    });
    setSubmittedId(saved.id);
    setName("");
    setPhone("");
    setEmail("");
    setEventDate("");
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm"
    >
      <h2 className="font-display text-2xl font-semibold text-lake">{heading}</h2>
      <p className="mt-1 text-xs text-ink/75">
        Demo form: enquiry is recorded locally in your browser without sending external emails.
      </p>

      {submittedId && (
        <div
          role="status"
          className="mt-4 rounded-sm border border-deodar bg-deodar/10 px-4 py-3 text-sm text-deodar"
        >
          <strong>Enquiry saved ({submittedId}).</strong> Our front desk team would normally reply
          within 2 hours. You can also message directly via WhatsApp.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-sm border border-geru bg-geru/10 px-4 py-2.5 text-sm font-medium text-geru"
        >
          {error}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`eq-name-${kind}`} className="block text-xs font-semibold uppercase tracking-wide text-lake">
            Full Name *
          </label>
          <input
            id={`eq-name-${kind}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Anurag Pant"
            className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
          />
        </div>

        <div>
          <label htmlFor={`eq-phone-${kind}`} className="block text-xs font-semibold uppercase tracking-wide text-lake">
            Phone / WhatsApp *
          </label>
          <input
            id={`eq-phone-${kind}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
          />
        </div>

        <div className={kind === "wedding" ? "" : "sm:col-span-2"}>
          <label htmlFor={`eq-email-${kind}`} className="block text-xs font-semibold uppercase tracking-wide text-lake">
            Email Address
          </label>
          <input
            id={`eq-email-${kind}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
          />
        </div>

        {kind === "wedding" && (
          <>
            <div>
              <label htmlFor="eq-date" className="block text-xs font-semibold uppercase tracking-wide text-lake">
                Preferred Dates / Month
              </label>
              <input
                id="eq-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="eq-guests" className="block text-xs font-semibold uppercase tracking-wide text-lake">
                Estimated Gathering
              </label>
              <select
                id="eq-guests"
                value={guestsEstimate}
                onChange={(e) => setGuestsEstimate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
              >
                <option value="20–40 guests">Intimate Family Function (20–40 guests)</option>
                <option value="40–80 guests">Boutique Hill Wedding (40–80 guests)</option>
                <option value="80–120 guests">Full Courtyard &amp; Room Buyout (80–120 guests)</option>
              </select>
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <label htmlFor={`eq-msg-${kind}`} className="block text-xs font-semibold uppercase tracking-wide text-lake">
            {kind === "wedding" ? "Event Notes & Room Requirements *" : "Your Message *"}
          </label>
          <textarea
            id={`eq-msg-${kind}`}
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              kind === "wedding"
                ? "Share ceremony dates, number of rooms needed, and Kumaoni or vegetarian catering preferences."
                : "Share travel dates, pickup needs from Kathgodam, or room questions."
            }
            className="mt-1 w-full rounded-sm border border-ink/20 bg-white p-3 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-5 min-h-[44px] rounded-sm bg-geru px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-geru/90"
      >
        {kind === "wedding" ? "Send Wedding & Event Enquiry" : "Send Message"}
      </button>
    </form>
  );
}
