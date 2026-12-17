import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { chunkText, embedTerms, type ChunkRecord } from "./rag";

/**
 * Data layer for MindOS (Second Brain).
 *
 * Production: Neon Postgres (free tier) via DATABASE_URL, raw SQL with an
 * idempotent CREATE TABLE IF NOT EXISTS bootstrap — no migrations to run.
 * Memories are chunked and TF-IDF embedded into memory_chunks for RAG.
 * Fallback: when DATABASE_URL is absent, an in-memory store keeps local
 * development and demos working. In-memory data does NOT persist across
 * restarts or serverless instances; always set DATABASE_URL in production.
 */

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type SourceType = "note" | "link" | "upload";

export interface MemoryRecord {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  sourceType: SourceType;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderRecord {
  id: string;
  userId: string;
  title: string;
  details: string;
  datetime: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface MemoryInput {
  title: string;
  content: string;
  tags: string[];
  pinned?: boolean;
  sourceType?: SourceType;
  sourceUrl?: string | null;
}

export const DEMO_EMAIL = "demo@mindos.app";
export const DEMO_PASSWORD = "Demo@12345";

interface DemoMemory extends MemoryInput {
  daysAgo: number;
}

const DEMO_MEMORIES: DemoMemory[] = [
  {
    title: "Welcome to MindOS — your Second Brain",
    content:
      "MindOS is a personal knowledge repository. Capture notes, ideas, meeting summaries and documents as memories, organise them with tags, then ask questions in natural language. Every answer is retrieved from your own memories and cites its sources, so you can always trace an answer back to what you saved.\n\nTry it: open Ask MindOS and ask \"What do I know about Spring Boot?\" or \"Summarise my product ideas\". Then add a memory of your own from Capture and ask about it — the new knowledge is chunked, embedded and searchable instantly.",
    tags: ["welcome", "guide"],
    pinned: true,
    daysAgo: 96,
  },
  {
    title: "How the MindOS RAG pipeline works",
    content:
      "When a memory is saved it is split into overlapping chunks of about 600 characters. Each chunk is embedded as a TF-IDF vector and stored in Postgres. When you ask a question, the query is embedded the same way, the top-k most similar chunks are retrieved by cosine similarity, and those chunks augment the answer context.\n\nIf a Gemini API key is configured, the retrieved chunks are sent to Gemini for a fluent answer. Without any AI key, MindOS composes an extractive answer directly from the retrieved chunks — so the full RAG pipeline works on free tiers with no external AI service. The architecture is ready to swap in hosted embeddings and a vector database later.",
    tags: ["ai", "rag", "architecture"],
    pinned: true,
    daysAgo: 88,
  },
  {
    title: "Java backend interview prep — Spring Boot & Kafka",
    content:
      "Spring Boot essentials: dependency injection, REST controllers, Spring Security with JWT, JPA repositories, validation and transaction management. Design REST APIs with proper status codes, pagination, idempotency keys for unsafe retries, and consistent error shapes.\n\nKafka basics: producers, consumers, consumer groups, partitions, offsets and exactly-once trade-offs. Be ready to explain microservices trade-offs: independent deployment and scaling versus distributed transactions, eventual consistency and observability. Redis for caching hot reads; MySQL for relational data; always measure before optimising.",
    tags: ["java", "spring-boot", "kafka", "interview", "career"],
    daysAgo: 64,
  },
  {
    title: "Product idea: smart parking with QR passes",
    content:
      "Drivers reserve a parking bay in advance, pay with a UPI QR code, and receive a QR pass that gate scanners verify on entry and exit. Lot owners onboard their decks, set hourly pricing, and watch occupancy in real time.\n\nKey metrics: bay utilisation, peak hours, average dwell time and no-show rate. Biggest risks: operator onboarding, payment failures at the gate, and inaccurate bay availability. Start with a few Bengaluru lots, prove utilisation lift, then expand.",
    tags: ["idea", "product", "startup"],
    daysAgo: 52,
  },
  {
    title: "System design notes: scaling a URL shortener",
    content:
      "Requirements: shorten URLs, redirect fast, count clicks. Use a base62 encoding of an auto-increment id or a hash with collision handling. Reads vastly outnumber writes, so cache hot mappings in Redis and put redirects behind a CDN.\n\nEstimate scale first: 100M URLs, 10:1 read/write ratio. Shard by hash of the short code if a single Postgres primary is not enough. Analytics via an append-only click log processed asynchronously — never block the redirect on counting.",
    tags: ["system-design", "interview", "backend"],
    daysAgo: 41,
  },
  {
    title: "Reading notes: Building a Second Brain (Tiago Forte)",
    content:
      "Organise notes by actionability — Projects, Areas, Resources, Archives (PARA). Capture what resonates, distil progressively by highlighting the best parts in layers, and express by creating something from the notes.\n\nThe goal is not to remember everything. The goal is to trust the system to surface the right note at the right time, so your mind is free for thinking instead of storage. A second brain only works if it is reviewed: capture is cheap, retrieval is the value.",
    tags: ["books", "notes", "productivity"],
    daysAgo: 29,
  },
  {
    title: "Weekly review ritual & habits that stick",
    content:
      "Every Sunday: review the week's memories, merge duplicates, add missing tags, write one summary memory of lessons learned, and set reminders for the coming week. Keep it to 30 minutes — a ritual you skip is worse than a shorter one you keep.\n\nHabits stick when they are tiny, attached to an existing trigger, and tracked visibly. Morning: plan the top three outcomes. Evening: capture one thing learned into MindOS before closing the laptop.",
    tags: ["productivity", "habits", "review", "life"],
    daysAgo: 16,
  },
  {
    title: "Bengaluru food & weekend list",
    content:
      "Breakfast: masala dosa at CTR, Malleshwaram; filter coffee anywhere old-school. Lunch: Andhra meals near Koramangala when properly hungry. Evening: chaat at VV Puram food street, then a walk around Lalbagh or Cubbon Park.\n\nWeekend escapes within driving distance: Nandi Hills for sunrise, Ramanagara for a short trek, Mysuru for the palace and dosa at Mylari. Book early on long weekends — traffic on Mysuru Road decides the mood of the whole trip.",
    tags: ["life", "food", "bengaluru", "travel"],
    daysAgo: 6,
  },
  {
    title: "Learning plan: from backend developer to AI engineer",
    content:
      "Phase 1: Python fluency and the maths that matters — linear algebra, probability, gradients. Phase 2: machine learning fundamentals with scikit-learn, then deep learning with PyTorch. Phase 3: LLM engineering — embeddings, vector search, RAG pipelines, evaluation and prompt design.\n\nBuild in public: one small AI feature per month inside real projects (like this second brain), write up what worked, and keep the Java backend depth as the differentiator. Companies need engineers who can ship AI features inside production systems, not just notebooks.",
    tags: ["learning", "ai", "career", "plan"],
    pinned: true,
    daysAgo: 2,
  },
];

function demoReminders(): Array<{ title: string; details: string; datetime: string }> {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setHours(10, 0, 0, 0);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  nextWeek.setHours(18, 0, 0, 0);
  return [
    {
      title: "Weekly review: tidy this week's memories",
      details: "Merge duplicates, add tags, write a summary memory.",
      datetime: tomorrow.toISOString(),
    },
    {
      title: "Capture three new memories",
      details: "One idea, one meeting note, one thing learned.",
      datetime: nextWeek.toISOString(),
    },
  ];
}

export function toPublicUser(u: UserRecord): PublicUser {
  return { id: u.id, name: u.name, email: u.email, createdAt: u.createdAt };
}

export function toPublicMemory(m: MemoryRecord) {
  return {
    id: m.id,
    title: m.title,
    content: m.content,
    tags: m.tags,
    pinned: m.pinned,
    sourceType: m.sourceType,
    sourceUrl: m.sourceUrl,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export function toPublicReminder(r: ReminderRecord) {
  return {
    id: r.id,
    title: r.title,
    details: r.details,
    datetime: r.datetime,
    createdAt: r.createdAt,
  };
}

function makeChunks(userId: string, memoryId: string, title: string, content: string): ChunkRecord[] {
  return chunkText(content).map((text, index) => ({
    id: randomUUID(),
    memoryId,
    userId,
    index,
    text,
    // Title terms ride along in every chunk embedding for better recall.
    terms: embedTerms(`${title}. ${text}`),
  }));
}

interface Store {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(name: string, email: string, passwordHash: string): Promise<UserRecord | null>;
  listMemories(userId: string): Promise<MemoryRecord[]>;
  createMemory(userId: string, input: MemoryInput): Promise<MemoryRecord>;
  updateMemory(
    userId: string,
    id: string,
    patch: Partial<MemoryInput>,
  ): Promise<MemoryRecord | null>;
  deleteMemory(userId: string, id: string): Promise<boolean>;
  listChunks(userId: string): Promise<ChunkRecord[]>;
  listReminders(userId: string): Promise<ReminderRecord[]>;
  createReminder(userId: string, title: string, details: string, datetime: string): Promise<ReminderRecord>;
  deleteReminder(userId: string, id: string): Promise<boolean>;
}

/* ------------------------------- In-memory ------------------------------- */

interface MemoryDb {
  users: UserRecord[];
  memories: MemoryRecord[];
  chunks: ChunkRecord[];
  reminders: ReminderRecord[];
  seeded: boolean;
}

const globalForDb = globalThis as unknown as { __mindosDb?: MemoryDb };

function memoryDb(): MemoryDb {
  if (!globalForDb.__mindosDb) {
    globalForDb.__mindosDb = { users: [], memories: [], chunks: [], reminders: [], seeded: false };
  }
  const db = globalForDb.__mindosDb;
  if (!db.seeded) {
    db.seeded = true;
    const demo: UserRecord = {
      id: randomUUID(),
      name: "Demo User",
      email: DEMO_EMAIL,
      passwordHash: bcrypt.hashSync(DEMO_PASSWORD, 10),
      createdAt: new Date(Date.now() - 100 * 86_400_000).toISOString(),
    };
    db.users.push(demo);
    for (const m of DEMO_MEMORIES) {
      const ts = new Date(Date.now() - m.daysAgo * 86_400_000).toISOString();
      const memory: MemoryRecord = {
        id: randomUUID(),
        userId: demo.id,
        title: m.title,
        content: m.content,
        tags: m.tags,
        pinned: Boolean(m.pinned),
        sourceType: "note",
        sourceUrl: null,
        createdAt: ts,
        updatedAt: ts,
      };
      db.memories.push(memory);
      db.chunks.push(...makeChunks(demo.id, memory.id, memory.title, memory.content));
    }
    for (const r of demoReminders()) {
      db.reminders.push({
        id: randomUUID(),
        userId: demo.id,
        title: r.title,
        details: r.details,
        datetime: r.datetime,
        createdAt: new Date().toISOString(),
      });
    }
  }
  return db;
}

const inMemoryStore: Store = {
  async findUserByEmail(email) {
    return memoryDb().users.find((u) => u.email === email) ?? null;
  },
  async findUserById(id) {
    return memoryDb().users.find((u) => u.id === id) ?? null;
  },
  async createUser(name, email, passwordHash) {
    const db = memoryDb();
    if (db.users.some((u) => u.email === email)) return null;
    const user: UserRecord = {
      id: randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return user;
  },
  async listMemories(userId) {
    return memoryDb()
      .memories.filter((m) => m.userId === userId)
      .sort((a, b) =>
        a.pinned === b.pinned
          ? b.createdAt.localeCompare(a.createdAt)
          : a.pinned
            ? -1
            : 1,
      );
  },
  async createMemory(userId, input) {
    const now = new Date().toISOString();
    const memory: MemoryRecord = {
      id: randomUUID(),
      userId,
      title: input.title,
      content: input.content,
      tags: input.tags,
      pinned: Boolean(input.pinned),
      sourceType: input.sourceType ?? "note",
      sourceUrl: input.sourceUrl ?? null,
      createdAt: now,
      updatedAt: now,
    };
    const db = memoryDb();
    db.memories.push(memory);
    db.chunks.push(...makeChunks(userId, memory.id, memory.title, memory.content));
    return memory;
  },
  async updateMemory(userId, id, patch) {
    const db = memoryDb();
    const memory = db.memories.find((m) => m.id === id && m.userId === userId);
    if (!memory) return null;
    const contentChanged =
      (patch.content !== undefined && patch.content !== memory.content) ||
      (patch.title !== undefined && patch.title !== memory.title);
    if (patch.title !== undefined) memory.title = patch.title;
    if (patch.content !== undefined) memory.content = patch.content;
    if (patch.tags !== undefined) memory.tags = patch.tags;
    if (patch.pinned !== undefined) memory.pinned = patch.pinned;
    if (patch.sourceType !== undefined) memory.sourceType = patch.sourceType;
    if (patch.sourceUrl !== undefined) memory.sourceUrl = patch.sourceUrl;
    memory.updatedAt = new Date().toISOString();
    if (contentChanged) {
      db.chunks = db.chunks.filter((c) => c.memoryId !== id);
      db.chunks.push(...makeChunks(userId, id, memory.title, memory.content));
    }
    return memory;
  },
  async deleteMemory(userId, id) {
    const db = memoryDb();
    const before = db.memories.length;
    db.memories = db.memories.filter((m) => !(m.id === id && m.userId === userId));
    if (db.memories.length < before) {
      db.chunks = db.chunks.filter((c) => c.memoryId !== id);
      return true;
    }
    return false;
  },
  async listChunks(userId) {
    const db = memoryDb();
    // Backfill chunks for any memory that predates chunking.
    const chunked = new Set(db.chunks.map((c) => c.memoryId));
    for (const m of db.memories.filter((m) => m.userId === userId && !chunked.has(m.id))) {
      db.chunks.push(...makeChunks(userId, m.id, m.title, m.content));
    }
    return db.chunks.filter((c) => c.userId === userId);
  },
  async listReminders(userId) {
    return memoryDb()
      .reminders.filter((r) => r.userId === userId)
      .sort((a, b) => a.datetime.localeCompare(b.datetime));
  },
  async createReminder(userId, title, details, datetime) {
    const reminder: ReminderRecord = {
      id: randomUUID(),
      userId,
      title,
      details,
      datetime,
      createdAt: new Date().toISOString(),
    };
    memoryDb().reminders.push(reminder);
    return reminder;
  },
  async deleteReminder(userId, id) {
    const db = memoryDb();
    const before = db.reminders.length;
    db.reminders = db.reminders.filter((r) => !(r.id === id && r.userId === userId));
    return db.reminders.length < before;
  },
};

/* --------------------------------- Neon ---------------------------------- */

type Sql = NeonQueryFunction<false, false>;

const globalForSql = globalThis as unknown as {
  __mindosSql?: Sql;
  __mindosBootstrap?: Promise<void>;
};

function getSql(): Sql {
  if (!globalForSql.__mindosSql) {
    globalForSql.__mindosSql = neon(process.env.DATABASE_URL as string);
  }
  return globalForSql.__mindosSql;
}

async function insertChunks(sql: Sql, chunks: ChunkRecord[]): Promise<void> {
  for (const c of chunks) {
    await sql`
      INSERT INTO memory_chunks (id, memory_id, user_id, chunk_index, text, terms)
      VALUES (${c.id}, ${c.memoryId}, ${c.userId}, ${c.index}, ${c.text},
              ${JSON.stringify(c.terms)}::jsonb)`;
  }
}

async function bootstrap(sql: Sql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      pinned BOOLEAN NOT NULL DEFAULT false,
      source_type TEXT NOT NULL DEFAULT 'note',
      source_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  // Columns for databases created by earlier versions.
  await sql`ALTER TABLE memories ADD COLUMN IF NOT EXISTS pinned BOOLEAN NOT NULL DEFAULT false`;
  await sql`ALTER TABLE memories ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'note'`;
  await sql`ALTER TABLE memories ADD COLUMN IF NOT EXISTS source_url TEXT`;
  await sql`CREATE INDEX IF NOT EXISTS memories_user_idx ON memories (user_id, created_at DESC)`;
  await sql`
    CREATE TABLE IF NOT EXISTS memory_chunks (
      id TEXT PRIMARY KEY,
      memory_id TEXT NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      chunk_index INT NOT NULL,
      text TEXT NOT NULL,
      terms JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS chunks_user_idx ON memory_chunks (user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS chunks_memory_idx ON memory_chunks (memory_id)`;
  await sql`
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      datetime TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS reminders_user_idx ON reminders (user_id, datetime ASC)`;

  // Idempotent demo seed: only when the demo user is first created, so
  // deleting demo memories later does not resurrect them.
  const demoId = randomUUID();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const inserted = (await sql`
    INSERT INTO users (id, name, email, password_hash)
    VALUES (${demoId}, 'Demo User', ${DEMO_EMAIL}, ${passwordHash})
    ON CONFLICT (email) DO NOTHING
    RETURNING id`) as Array<{ id: string }>;
  if (inserted.length > 0) {
    for (const m of DEMO_MEMORIES) {
      const memoryId = randomUUID();
      const ts = new Date(Date.now() - m.daysAgo * 86_400_000).toISOString();
      await sql`
        INSERT INTO memories (id, user_id, title, content, tags, pinned, source_type, created_at, updated_at)
        VALUES (${memoryId}, ${demoId}, ${m.title}, ${m.content},
                ${JSON.stringify(m.tags)}::jsonb, ${Boolean(m.pinned)}, 'note', ${ts}, ${ts})`;
      await insertChunks(sql, makeChunks(demoId, memoryId, m.title, m.content));
    }
    for (const r of demoReminders()) {
      await sql`
        INSERT INTO reminders (id, user_id, title, details, datetime)
        VALUES (${randomUUID()}, ${demoId}, ${r.title}, ${r.details}, ${r.datetime})`;
    }
  }
}

async function readySql(): Promise<Sql> {
  const sql = getSql();
  if (!globalForSql.__mindosBootstrap) {
    globalForSql.__mindosBootstrap = bootstrap(sql).catch((err) => {
      globalForSql.__mindosBootstrap = undefined;
      throw err;
    });
  }
  await globalForSql.__mindosBootstrap;
  return sql;
}

function rowToUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

function rowToMemory(row: Record<string, unknown>): MemoryRecord {
  const tags = Array.isArray(row.tags)
    ? row.tags.map(String)
    : typeof row.tags === "string"
      ? (JSON.parse(row.tags) as string[])
      : [];
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    content: String(row.content),
    tags,
    pinned: Boolean(row.pinned),
    sourceType: (["note", "link", "upload"].includes(String(row.source_type))
      ? String(row.source_type)
      : "note") as SourceType,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    createdAt: new Date(row.created_at as string).toISOString(),
    updatedAt: new Date(row.updated_at as string).toISOString(),
  };
}

function rowToChunk(row: Record<string, unknown>): ChunkRecord {
  const terms =
    row.terms && typeof row.terms === "object"
      ? (row.terms as Record<string, number>)
      : typeof row.terms === "string"
        ? (JSON.parse(row.terms) as Record<string, number>)
        : {};
  return {
    id: String(row.id),
    memoryId: String(row.memory_id),
    userId: String(row.user_id),
    index: Number(row.chunk_index),
    text: String(row.text),
    terms,
  };
}

function rowToReminder(row: Record<string, unknown>): ReminderRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    details: String(row.details ?? ""),
    datetime: new Date(row.datetime as string).toISOString(),
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

const neonStore: Store = {
  async findUserByEmail(email) {
    const sql = await readySql();
    const rows = (await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`) as Array<
      Record<string, unknown>
    >;
    return rows[0] ? rowToUser(rows[0]) : null;
  },
  async findUserById(id) {
    const sql = await readySql();
    const rows = (await sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`) as Array<
      Record<string, unknown>
    >;
    return rows[0] ? rowToUser(rows[0]) : null;
  },
  async createUser(name, email, passwordHash) {
    const sql = await readySql();
    const rows = (await sql`
      INSERT INTO users (id, name, email, password_hash)
      VALUES (${randomUUID()}, ${name}, ${email}, ${passwordHash})
      ON CONFLICT (email) DO NOTHING
      RETURNING *`) as Array<Record<string, unknown>>;
    return rows[0] ? rowToUser(rows[0]) : null;
  },
  async listMemories(userId) {
    const sql = await readySql();
    const rows = (await sql`
      SELECT * FROM memories WHERE user_id = ${userId}
      ORDER BY pinned DESC, created_at DESC`) as Array<Record<string, unknown>>;
    return rows.map(rowToMemory);
  },
  async createMemory(userId, input) {
    const sql = await readySql();
    const rows = (await sql`
      INSERT INTO memories (id, user_id, title, content, tags, pinned, source_type, source_url)
      VALUES (${randomUUID()}, ${userId}, ${input.title}, ${input.content},
              ${JSON.stringify(input.tags)}::jsonb, ${Boolean(input.pinned)},
              ${input.sourceType ?? "note"}, ${input.sourceUrl ?? null})
      RETURNING *`) as Array<Record<string, unknown>>;
    const memory = rowToMemory(rows[0]);
    await insertChunks(sql, makeChunks(userId, memory.id, memory.title, memory.content));
    return memory;
  },
  async updateMemory(userId, id, patch) {
    const sql = await readySql();
    const existing = (await sql`
      SELECT * FROM memories WHERE id = ${id} AND user_id = ${userId} LIMIT 1`) as Array<
      Record<string, unknown>
    >;
    if (!existing[0]) return null;
    const current = rowToMemory(existing[0]);
    const rows = (await sql`
      UPDATE memories
      SET title = ${patch.title ?? current.title},
          content = ${patch.content ?? current.content},
          tags = ${JSON.stringify(patch.tags ?? current.tags)}::jsonb,
          pinned = ${patch.pinned ?? current.pinned},
          source_type = ${patch.sourceType ?? current.sourceType},
          source_url = ${patch.sourceUrl !== undefined ? patch.sourceUrl : current.sourceUrl},
          updated_at = now()
      WHERE id = ${id} AND user_id = ${userId}
      RETURNING *`) as Array<Record<string, unknown>>;
    if (!rows[0]) return null;
    const memory = rowToMemory(rows[0]);
    if (memory.content !== current.content || memory.title !== current.title) {
      await sql`DELETE FROM memory_chunks WHERE memory_id = ${id}`;
      await insertChunks(sql, makeChunks(userId, id, memory.title, memory.content));
    }
    return memory;
  },
  async deleteMemory(userId, id) {
    const sql = await readySql();
    const rows = (await sql`
      DELETE FROM memories WHERE id = ${id} AND user_id = ${userId} RETURNING id`) as Array<
      Record<string, unknown>
    >;
    return rows.length > 0;
  },
  async listChunks(userId) {
    const sql = await readySql();
    // Backfill chunks for memories that predate chunking.
    const missing = (await sql`
      SELECT m.* FROM memories m
      LEFT JOIN memory_chunks c ON c.memory_id = m.id
      WHERE m.user_id = ${userId} AND c.id IS NULL`) as Array<Record<string, unknown>>;
    for (const row of missing) {
      const m = rowToMemory(row);
      await insertChunks(sql, makeChunks(userId, m.id, m.title, m.content));
    }
    const rows = (await sql`
      SELECT * FROM memory_chunks WHERE user_id = ${userId} ORDER BY memory_id, chunk_index`) as Array<
      Record<string, unknown>
    >;
    return rows.map(rowToChunk);
  },
  async listReminders(userId) {
    const sql = await readySql();
    const rows = (await sql`
      SELECT * FROM reminders WHERE user_id = ${userId} ORDER BY datetime ASC`) as Array<
      Record<string, unknown>
    >;
    return rows.map(rowToReminder);
  },
  async createReminder(userId, title, details, datetime) {
    const sql = await readySql();
    const rows = (await sql`
      INSERT INTO reminders (id, user_id, title, details, datetime)
      VALUES (${randomUUID()}, ${userId}, ${title}, ${details}, ${datetime})
      RETURNING *`) as Array<Record<string, unknown>>;
    return rowToReminder(rows[0]);
  },
  async deleteReminder(userId, id) {
    const sql = await readySql();
    const rows = (await sql`
      DELETE FROM reminders WHERE id = ${id} AND user_id = ${userId} RETURNING id`) as Array<
      Record<string, unknown>
    >;
    return rows.length > 0;
  },
};

export function getStore(): Store {
  return process.env.DATABASE_URL ? neonStore : inMemoryStore;
}

export function usingDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
