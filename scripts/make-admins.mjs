// One-off: promote the given user IDs to admin via the admin_set_role RPC
// (SECURITY DEFINER, bypasses the protect_user_role trigger). Uses the
// service-role client from .env.local. Run: node scripts/make-admins.mjs
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

// Minimal .env.local loader (no extra dep).
for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const ids = [
  "05e4a569-f7c0-49b9-b2bf-333ada5428bb",
  "3969caf2-24f0-4773-80c7-dd52f969eb85",
  "73563dbe-6d2e-447b-89bd-8095672171f0",
  "b226816e-d711-4a85-89f3-4d06f50a250a",
  "f06f8fb3-7ab3-4fcb-b08f-756f2603f311",
];

// Promote one at a time via the RPC, which actually makes the role stick.
for (const id of ids) {
  const { data, error } = await supabase.rpc("admin_set_role", {
    target_id: id,
    new_role: "admin",
  });
  if (error) {
    console.log(`  ${id}  FAILED: ${error.message}`);
  } else {
    console.log(`  ${id}  -> ${data}`);
  }
}

// Verify final state.
const { data: after, error: selErr } = await supabase
  .from("users")
  .select("id, username, role")
  .in("id", ids);
if (selErr) {
  console.error("Verify select failed:", selErr.message);
  process.exit(1);
}

console.log("\nFinal:");
for (const r of after) {
  console.log(`  ${r.id}  ${r.role.padEnd(5)} @${r.username}`);
}
const admins = after.filter((r) => r.role === "admin").length;
console.log(`\nDone — ${admins}/${ids.length} are admin.`);
