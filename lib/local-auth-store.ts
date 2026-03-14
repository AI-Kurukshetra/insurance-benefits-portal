import { createHash } from "crypto";
import { cookies } from "next/headers";
import {
  LOCAL_ACCOUNTS_COOKIE,
  createLocalId,
  createLocalMemberId,
  deserializeCookieValue,
  serializeCookieValue,
  sessionOnlyCookieOptions,
  type LocalAuthAccountRecord,
  type LocalAuthSession,
} from "./local-session";

const MAX_SESSION_ACCOUNTS = 8;

function hashPassword(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

function readUsers(): LocalAuthAccountRecord[] {
  const store = cookies();
  return deserializeCookieValue<LocalAuthAccountRecord[]>(store.get(LOCAL_ACCOUNTS_COOKIE)?.value) ?? [];
}

function writeUsers(users: LocalAuthAccountRecord[]) {
  const store = cookies();
  store.set({
    name: LOCAL_ACCOUNTS_COOKIE,
    value: serializeCookieValue(users.slice(-MAX_SESSION_ACCOUNTS)),
    ...sessionOnlyCookieOptions(),
  });
}

function toSession(record: LocalAuthAccountRecord): LocalAuthSession {
  return {
    id: record.id,
    email: record.email,
    full_name: record.full_name,
    role: record.role,
    member_id: record.member_id,
    source: record.source,
    created_at: record.created_at,
    updated_at: record.updated_at,
  };
}

export async function storeLocalUser(input: { email: string; full_name: string; password: string }): Promise<LocalAuthSession> {
  const email = input.email.trim().toLowerCase();
  const users = readUsers();
  const timestamp = new Date().toISOString();
  const existing = users.find((user) => user.email === email);

  const record: LocalAuthAccountRecord = existing
    ? {
        ...existing,
        full_name: input.full_name.trim() || existing.full_name,
        updated_at: timestamp,
        password_hash: hashPassword(input.password),
      }
    : {
        id: createLocalId("user"),
        email,
        full_name: input.full_name.trim(),
        role: "member",
        member_id: createLocalMemberId(),
        source: "local",
        created_at: timestamp,
        updated_at: timestamp,
        password_hash: hashPassword(input.password),
      };

  const nextUsers = existing ? users.map((user) => (user.email === email ? record : user)) : [...users, record];
  writeUsers(nextUsers);

  return toSession(record);
}

export async function createLocalUser(input: { email: string; full_name: string; password: string }): Promise<LocalAuthSession | null> {
  const email = input.email.trim().toLowerCase();
  const users = readUsers();
  if (users.some((user) => user.email === email)) return null;

  return storeLocalUser(input);
}

export async function verifyLocalUser(email: string, password: string): Promise<LocalAuthSession | null> {
  const users = readUsers();
  const record = users.find((user) => user.email === email.trim().toLowerCase());
  if (!record) return null;
  if (record.password_hash !== hashPassword(password)) return null;
  return toSession(record);
}