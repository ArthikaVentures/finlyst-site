// src/components/ContactForm.tsx
"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ContactForm() {
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const client = supabase;
      if (!client) {
        setErrorMsg("Missing Supabase client configuration.");
        return;
      }

      const f = new FormData(e.currentTarget);
      // Normalize values to strings (prevent null/FormDataEntryValue issues)
      const name = String(f.get("name") ?? "").trim();
      const email = String(f.get("email") ?? "").trim();
      const subject = String(f.get("subject") ?? "").trim();
      const message = String(f.get("message") ?? "").trim();

      // Basic client-side validation (extra safety)
      if (!email || !message) {
        setErrorMsg("Please provide at least an email and a message.");
        return;
      }

      const { data: _data, error } = await client
        .from("contact_messages")
        .insert([
          {
            name: name || null,
            email,
            subject: subject || null,
            message,
          },
        ]);

      if (error) {
        console.error("Supabase insert error:", error);
        setErrorMsg(error.message || "Failed to submit — please try again.");
      } else {
        // success
        if (e.currentTarget) e.currentTarget.reset();
        setOk(true);
        setTimeout(() => setOk(false), 4000);
      }
    } catch (err: any) {
      console.error("contact submit unexpected error:", err);
      setErrorMsg("Network error — please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 p-6 rounded-xl bg-silver-900/70 border border-silver-700 shadow-lg max-w-md mx-auto"
    >
      <div>
        <label
          htmlFor="contact-name"
          className="block text-sm font-medium text-silver-200 mb-1"
        >
          Name
        </label>
        <input
          id="contact-name"
          className="input-metal w-full px-4 py-2 rounded-lg bg-silver-800/80 border border-silver-700 focus:ring-accent1 focus:border-accent1"
          name="name"
          placeholder="Your Name"
          autoComplete="name"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-sm font-medium text-silver-200 mb-1"
        >
          Email
        </label>
        <input
          id="contact-email"
          className="input-metal w-full px-4 py-2 rounded-lg bg-silver-800/80 border border-silver-700 focus:ring-accent1 focus:border-accent1"
          name="email"
          type="email"
          placeholder="Your Email"
          required
          autoComplete="email"
        />
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-sm font-medium text-silver-200 mb-1"
        >
          Subject
        </label>
        <select
          id="contact-subject"
          className="input-metal w-full px-4 py-2 rounded-lg bg-silver-800/80 border border-silver-700 focus:ring-accent1 focus:border-accent1"
          name="subject"
          defaultValue="General"
        >
          <option value="General">General</option>
          <option value="Feedback">Feedback</option>
          <option value="Support">Support</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-silver-200 mb-1"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          className="input-metal w-full px-4 py-2 rounded-lg bg-silver-800/80 border border-silver-700 focus:ring-accent1 focus:border-accent1"
          rows={5}
          name="message"
          placeholder="Your Message"
          required
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center px-7 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] shadow-md hover:scale-[1.01] transition-transform text-lg w-full disabled:opacity-60 disabled:cursor-not-allowed focus:ring-2 focus:ring-accent1"
        disabled={loading}
        aria-busy={loading ? "true" : "false"}
      >
        {loading ? "Sending…" : "Send Message"}
      </button>

      {ok && (
        <div className="mt-3 text-sm text-green-400">
          Message sent — we will get back to you shortly.
        </div>
      )}

      {errorMsg && (
        <div className="mt-3 text-sm text-red-400">Error: {errorMsg}</div>
      )}
    </form>
  );
}