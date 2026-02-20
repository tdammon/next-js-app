 "use client";

import { useState } from "react";
import type { SubmitEventHandler, ChangeEventHandler } from "react";
import styles from "./page.module.css";
import { submitApplication } from "./actions";

export default function ApplyPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = event.currentTarget;
    const payload = {
      firstName: (form.querySelector('[name="firstName"]') as HTMLInputElement).value,
      lastName: (form.querySelector('[name="lastName"]') as HTMLInputElement).value,
      email: (form.querySelector('[name="email"]') as HTMLInputElement).value,
      phone: (form.querySelector('[name="phone"]') as HTMLInputElement).value,
      dob: (form.querySelector('[name="dob"]') as HTMLInputElement).value,
      ssn: (form.querySelector('[name="ssn"]') as HTMLInputElement).value,
      address1: (form.querySelector('[name="address1"]') as HTMLInputElement).value,
      address2: (form.querySelector('[name="address2"]') as HTMLInputElement).value || undefined,
      city: (form.querySelector('[name="city"]') as HTMLInputElement).value,
      state: (form.querySelector('[name="state"]') as HTMLInputElement).value,
      zip: (form.querySelector('[name="zip"]') as HTMLInputElement).value,
      programName: (form.querySelector('[name="programName"]') as HTMLInputElement).value,
      amountRequested: Number((form.querySelector('[name="amountRequested"]') as HTMLInputElement).value),
      agreement: (form.querySelector('[name="agreement"]') as HTMLInputElement).checked,
    };
    try {
      const result = await submitApplication(payload);
      if (result.ok) {
        alert(`Application submitted. Thank you! Your application ID is ${result.applicationId}.`);
        form.reset();
      } else {
        setError(result.error ?? "Submission failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStateChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    event.target.value = event.target.value.toUpperCase().slice(0, 2);
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>Apply</h1>
        <p className={styles.subtitle}>
          Please complete the form below to submit your application.
        </p>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Applicant Information</h2>

            <div className={styles.gridTwo}>
              <div className={styles.field}>
                <label htmlFor="firstName">First name</label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="lastName">Last name</label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  required
                />
              </div>
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="555-555-5555"
                  required
                />
              </div>
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.field}>
                <label htmlFor="dob">Date of birth</label>
                <input
                  id="dob"
                  name="dob"
                  type="date"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="ssn">Social Security Number</label>
                <input
                  id="ssn"
                  name="ssn"
                  type="text"
                  inputMode="numeric"
                  placeholder="123-45-6789"
                  pattern="^\d{3}-?\d{2}-?\d{4}$"
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="address1">Address line 1</label>
              <input
                id="address1"
                name="address1"
                type="text"
                autoComplete="address-line1"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="address2">
                Address line 2 <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="address2"
                name="address2"
                type="text"
                autoComplete="address-line2"
              />
            </div>

            <div className={styles.gridThree}>
              <div className={styles.field}>
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="state">State (2-letter code)</label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  autoComplete="address-level1"
                  onChange={handleStateChange}
                  maxLength={2}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="zip">ZIP code</label>
                <input
                  id="zip"
                  name="zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="^\d{5}(-\d{4})?$"
                  required
                />
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Program Information</h2>

            <div className={styles.field}>
              <label htmlFor="programName">Program name</label>
              <input
                id="programName"
                name="programName"
                type="text"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="amountRequested">Amount requested</label>
              <input
                id="amountRequested"
                name="amountRequested"
                type="number"
                min={0}
                step="0.01"
                required
              />
            </div>

            <div className={styles.checkboxRow}>
              <input
                id="agreement"
                name="agreement"
                type="checkbox"
                required
              />
              <label htmlFor="agreement">
                I confirm that the information provided is accurate and complete.
              </label>
            </div>
          </section>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit application"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

