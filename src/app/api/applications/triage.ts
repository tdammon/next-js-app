export type ApplicationData = {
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
  age?: number;
};

export type ReviewTier = "standard" | "manual_review";

const REVIEW_AMOUNT_THRESHOLD = 1000;

function getAge(dateOfBirth: string): number | null {
  const birthday = new Date(dateOfBirth).getTime();
  return Number.isNaN(birthday)
    ? null
    : Math.floor((Date.now() - birthday) / (365.25 * 24 * 60 * 60 * 1000));
}

function socialCheck(ssn: string): string | null {
  const digits = ssn.replace(/\D/g, "");
  if (digits.length !== 9) return "Invalid SSN (must be 9 digits)";
  const a = digits.slice(0, 3);
  const b = digits.slice(3, 5);
  const c = digits.slice(5, 9);
  if (a === "000" || a === "666" || Number.parseInt(a, 10) >= 900)
    return "Unusual SSN (invalid area)";
  if (b === "00" || c === "0000")
    return "Unusual SSN (invalid group or serial)";
  if (/^(\d)\1{8}$/.test(digits)) return "Unusual SSN (repeated digits)";
  if (digits === "123456789" || digits === "987654321")
    return "Unusual SSN (sequential)";
  return null;
}

function emailLooksValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function phoneLooksValid(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return (
    digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))
  );
}

export function triage(app: ApplicationData): {
  reviewTier: ReviewTier;
  riskFlags: string[];
} {
  const riskFlags: string[] = [];

  if (app.amountRequested > REVIEW_AMOUNT_THRESHOLD) {
    riskFlags.push("Amount requested above threshold");
  }

  const age = typeof app.age === "number" ? app.age : getAge(app.dob);
  if (age != null && age < 18) {
    riskFlags.push("Applicant under 18");
  }

  const ssnFlag = socialCheck(app.ssn);
  if (ssnFlag) riskFlags.push(ssnFlag);

  if (!emailLooksValid(app.email)) {
    riskFlags.push("Invalid or unusual email");
  }

  if (!phoneLooksValid(app.phone)) {
    riskFlags.push("Invalid or unusual phone number");
  }

  if (app.state.length !== 2) {
    riskFlags.push("State must be 2-letter code");
  }

  const zipDigits = app.zip.replace(/\D/g, "");
  if (zipDigits.length !== 5 && zipDigits.length !== 9) {
    riskFlags.push("Invalid ZIP format");
  }

  if (age != null && (age > 120 || age < 0)) {
    riskFlags.push("Invalid or unusual date of birth");
  }

  const reviewTier: ReviewTier =
    riskFlags.length > 0 ? "manual_review" : "standard";
  return { reviewTier, riskFlags };
}
