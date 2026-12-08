// Runs every hour; sends the digest only when the schedule says it's due.
import { loadSettings, loadState, isDue, runDigest, claimSlot, localParts } from "../../lib/core.mjs";

export default async () => {
  const settings = await loadSettings();
  const state = await loadState();
  const now = new Date();
  if (!isDue(settings, state, now)) return new Response("not due");
  const slot = localParts(now, settings.timezone).slot;
  if (!(await claimSlot(slot))) {
    console.log("digest: slot", slot, "already claimed by another run — skipping");
    return new Response("already sent");
  }
  const result = await runDigest({ mode: "scheduled", settings, state: await loadState(), now });
  console.log("digest:", JSON.stringify(result));
  return Response.json(result);
};

export const config = { schedule: "@hourly" };
