"use server";

const API_KEY = process.env.APPLICATIONS_API_KEY ?? process.env.API_KEY;

export async function submitApplication(payload: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  ssn: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
  programName: string;
  amountRequested: number;
  agreement: boolean;
}) {
  if (!API_KEY) {
    return { ok: false, error: "Server not configured for submissions." };
  }

  const origin =
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NEXT_PUBLIC_APP_ORIGIN ?? "http://localhost:3000";
  const url = `${origin}/api/applications`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { ok: false, error: (data as { error?: string }).error ?? `Request failed (${res.status}).` };
  }

  return {
    ok: true,
    applicationId: (data as { applicationId?: string }).applicationId,
    reviewTier: (data as { reviewTier?: string }).reviewTier,
  };
}
