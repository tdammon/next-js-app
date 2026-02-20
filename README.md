# Application submission service

Next.js app with an apply form and a backend that accepts applications, runs triage, and produces a minimal handoff record for downstream processing.

## Getting started

```bash
npm install
npm run dev
```

- Apply form: [http://localhost:3000/apply](http://localhost:3000/apply)
- API: `POST /api/applications` with header `X-API-Key` (set `APPLICATIONS_API_KEY` or `API_KEY` in `.env.local`).

```bash
npm test
```

Runs Vitest for triage business-rule tests.

---

## PII handling

**Data treated as sensitive**

- **High sensitivity:** SSN, date of birth (DOB)
- **Personal data:** Full name, email, phone, full address (address lines, city, state, ZIP)

**What we do to limit exposure**

- **Logs:** The API route does not log request bodies or any PII. No `console.log` (or similar) of applicant data, so logs cannot leak SSN, DOB, or other fields.
- **API responses:** Success responses return only `applicationId`, `createdAt`, `reviewTier`, and `riskFlags`. No names, SSN, DOB, address, or phone are included. Error responses return only generic messages (e.g. `"Unauthorized"`, `"Invalid JSON"`). Callers cannot obtain PII from the API response.
- **Downstream handoff:** The handoff record omits SSN, DOB, full name, address, and phone. It includes only `applicationId`, `createdAt`, `reviewTier`, `riskFlags`, `programName`, `amountRequested`, and `email`. Downstream systems get the minimum needed to process and contact the applicant; full PII is only in the main store and is accessed by `applicationId` when required.
- **UI:** The apply form collects PII only for submission. Post-submit feedback is a generic confirmation; the UI does not echo back SSN, DOB, or other sensitive fields.
- **API access:** `POST /api/applications` requires a valid `X-API-Key` header (env: `APPLICATIONS_API_KEY` or `API_KEY`). Invalid or missing key returns 401, so only callers with the key can submit or trigger processing.

**What we do not do (limits of this implementation)**

- **Encryption:** Data in the in-memory store is not encrypted. For production, use a database with encryption at rest and restrict access.
- **Transport:** The app does not enforce HTTPS; deploy behind TLS (e.g. reverse proxy or platform) so PII is encrypted in transit.
- **Access control beyond the key:** Anyone with the API key can submit and could infer application volume; there is no per-application authorization or audit log of who accessed which record.
- **Persistence:** Storage is in-memory only and is lost on restart; no long-term retention or backup policy is implemented here.

---

## Business rules and handoff

**Triage**

After an application is accepted (valid JSON body and API key), triage runs before persistence. It assigns:

- **`reviewTier`:** `"standard"` or `"manual_review"`
- **`riskFlags`:** Array of short strings describing why manual review was chosen (empty when tier is `"standard"`).

**Rules that set manual review**

- Amount requested &gt; $1,000
- Applicant under 18 (age from DOB, or optional `age` from request)
- Invalid or unusual SSN: wrong length, invalid area (e.g. 000, 666, 900+), invalid group/serial, all repeated digits, or obvious test sequences (e.g. 123456789)
- Email or phone format invalid (basic format checks)
- State not a 2-character code
- ZIP not 5 or 9 digits
- DOB implies age &lt; 0 or &gt; 120

If any rule fires, `reviewTier` is `"manual_review"` and the reason is added to `riskFlags`. Otherwise `reviewTier` is `"standard"` and `riskFlags` is empty.

**Handoff**

- The **full application** (including all PII) is stored in an in-memory store keyed by `applicationId`.
- A **separate in-memory store** holds the **downstream handoff** for each application: only `applicationId`, `createdAt`, `reviewTier`, `riskFlags`, `programName`, `amountRequested`, and `email`. Downstream systems use this to continue processing and can resolve `applicationId` to the full record when they need more data.

Triage logic lives in `src/app/api/applications/triage.ts` and is unit-tested there.

---

## AI tool usage

**What AI was used for**

- Implementing the `/apply` form and styling
- Implementing `POST /api/applications` (auth, validation, persistence, triage, handoff)
- Defining triage rules (amount threshold, age, SSN/email/phone/state/ZIP/DOB checks) and the handoff shape
- Extracting triage into a testable module and adding Vitest tests for business rules
- Drafting this README (PII, business rules, handoff, and AI usage sections)

**How the output was validated**

- **Tests:** `npm test` runs Vitest; triage tests assert that amount above threshold yields `manual_review` with the expected risk flag and that a valid application yields `standard` with no flags.
- **API behavior:** Confirmed that requests without a valid `X-API-Key` receive 401 and that valid requests receive 201 with only `applicationId`, `createdAt`, `reviewTier`, and `riskFlags`.
- **Code review:** Checked that responses and handoff records do not include SSN, DOB, full name, address, or phone, and that the route does not log PII.

---

## Project layout

- `src/app/apply/` — Apply form (applicant + program info)
- `src/app/api/applications/` — `route.ts` (POST handler), `triage.ts` (business rules), `route.test.ts` (triage tests)
- In-memory stores: full applications and downstream handoffs keyed by `applicationId` (lost on process restart)

This is a [Next.js](https://nextjs.org) project created with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
