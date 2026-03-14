import { supabaseAdmin } from "./supabase/admin";
import type { AuditLog } from "./types";

export interface AuditLogInput {
  actor_id?: string | null;
  actor_role?: AuditLog["actor_role"] | null;
  actor_email?: string | null;
  action: string;
  resource_type?: string | null;
  resource_id?: string | null;
  old_values?: Record<string, string | number | boolean> | null;
  new_values?: Record<string, string | number | boolean> | null;
  ip_address?: string | null;
  user_agent?: string | null;
}

export async function createAuditLog(input: AuditLogInput): Promise<void> {
  try {
    const payload: Partial<AuditLog> = {
      actor_id: input.actor_id ?? null,
      actor_role: input.actor_role ?? null,
      actor_email: input.actor_email ?? null,
      action: input.action,
      resource_type: input.resource_type ?? null,
      resource_id: input.resource_id ?? null,
      old_values: input.old_values ?? null,
      new_values: input.new_values ?? null,
      ip_address: input.ip_address ?? null,
      user_agent: input.user_agent ?? null,
      created_at: new Date().toISOString(),
    };

    await supabaseAdmin.from("audit_log").insert(payload);
  } catch (error) {
    console.error("Audit log failure", error);
  }
}

