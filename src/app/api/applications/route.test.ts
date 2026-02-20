import { describe, it, expect } from "vitest";
import { triage } from "./triage";

const validApplication = {
  firstName: "Jane",
  lastName: "Doe",
  email: "jane@example.com",
  phone: "5551234567",
  dob: "1990-01-01",
  ssn: "234-56-7890",
  address1: "1 Main St",
  city: "Austin",
  state: "TX",
  zip: "78701",
  programName: "Test",
  amountRequested: 500,
  agreement: true,
};

describe("triage", () => {
  it("assigns manual_review when amount requested is above threshold", () => {
    const result = triage({
      ...validApplication,
      amountRequested: 1500,
    });
    expect(result.reviewTier).toBe("manual_review");
    expect(result.riskFlags).toContain("Amount requested above threshold");
  });

  it("assigns standard when application passes all checks", () => {
    const result = triage(validApplication);
    expect(result.reviewTier).toBe("standard");
    expect(result.riskFlags).toHaveLength(0);
  });
});
