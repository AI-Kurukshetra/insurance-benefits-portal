import { promises as fs } from "fs";
import path from "path";
import { createHash } from "crypto";
import { createLocalId, createLocalMemberId, type LocalAuthSession } from "./local-session";

interface LocalAuthUserRecord extends LocalAuthSession {
  password_hash: string;
}

const dataDir = path.join(process.cwd(), "data");
const storePath = path.join(dataDir, "local-auth-users.json");

function hashPassword(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(storePath);
  } catch {
    await fs.writeFile(storePath, "[]", "utf8");
  }
}

async function readUsers(): Promise<LocalAuthUserRecord[]> {
  await ensureStore();
  const raw = await fs.readFile(storePath, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAuthUserRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeUsers(users: LocalAuthUserRecord[]) {
  await ensureStore();
  await fs.writeFile(storePath, JSON.stringify(users, null, 2), "utf8");
}

function toSession(record: LocalAuthUserRecord): LocalAuthSession {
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

export async function createLocalUser(input: { email: string; full_name: string; password: string }): Promise<LocalAuthSession | null> {
  const email = input.email.trim().toLowerCase();
  const users = await readUsers();
  if (users.some((user) => user.email === email)) return null;

  const timestamp = new Date().toISOString();
  const record: LocalAuthUserRecord = {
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

  users.push(record);
  await writeUsers(users);

  return toSession(record);
}

export async function verifyLocalUser(email: string, password: string): Promise<LocalAuthSession | null> {
  const users = await readUsers();
  const record = users.find((user) => user.email === email.trim().toLowerCase());
  if (!record) return null;
  if (record.password_hash !== hashPassword(password)) return null;

  return toSession(record);
}