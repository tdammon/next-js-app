import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  type ApplicationData,
  type ReviewTier,
  triage,
} from "./triage";

export type { ApplicationData } from "./triage";

type StoredApplication = ApplicationData & {
  applicationId: string;
  createdAt: string;
  reviewTier: ReviewTier;
  riskFlags: string[];
};

type DownstreamHandoff = {
  applicationId: string;
  createdAt: string;
  reviewTier: ReviewTier;
  riskFlags: string[];
  programName: string;
  amountRequested: number;
  email: string;
};

const applications = new Map<string, StoredApplication>();
const handoffs = new Map<string, DownstreamHandoff>();

export async function POST(request: NextRequest) {
  const apiKey = request.headers.get("x-api-key");
  const validKey = process.env.APPLICATIONS_API_KEY ?? process.env.API_KEY;

  if (!validKey || !apiKey || apiKey !== validKey) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Body must be an object" },
      { status: 400 },
    );
  }

  const applicationId = randomUUID();
  const createdAt = new Date().toISOString();
  const data = body as ApplicationData;
  const { reviewTier, riskFlags } = triage(data);
  const record: StoredApplication = {
    ...data,
    applicationId,
    createdAt,
    reviewTier,
    riskFlags,
  };
  applications.set(applicationId, record);

  const handoff: DownstreamHandoff = {
    applicationId,
    createdAt,
    reviewTier,
    riskFlags,
    programName: data.programName,
    amountRequested: data.amountRequested,
    email: data.email,
  };
  handoffs.set(applicationId, handoff);

  return NextResponse.json(
    { applicationId, createdAt, reviewTier, riskFlags },
    { status: 201 },
  );
}
