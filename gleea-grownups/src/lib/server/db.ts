/**
 * Repository interface + a simple in-memory implementation.
 *
 * The in-memory store keeps the prototype runnable with no database. For real
 * deployments, implement `Repository` against Postgres via prisma/schema.prisma
 * and swap the export below — the rest of the backend depends only on the
 * interface. State here is per server instance and NOT durable.
 */
import type {
  GeneratedPrompt,
  Household,
  MessageLog,
  Reflection,
  User,
} from './types';

function id(prefix: string): string {
  const rand =
    globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}_${rand}`;
}

function now(): string {
  return new Date().toISOString();
}

export interface Repository {
  createUser(
    input: Omit<User, 'id' | 'createdAt'>,
  ): Promise<User>;
  getUser(userId: string): Promise<User | null>;
  getUserByPhone(phoneE164: string): Promise<User | null>;
  updateUser(userId: string, patch: Partial<User>): Promise<User | null>;
  listSendableUsers(): Promise<User[]>;

  createGeneratedPrompt(
    input: Omit<GeneratedPrompt, 'id' | 'createdAt'>,
  ): Promise<GeneratedPrompt>;
  recentPrompts(userId: string, limit: number): Promise<GeneratedPrompt[]>;
  lastPrompt(userId: string): Promise<GeneratedPrompt | null>;

  logMessage(input: Omit<MessageLog, 'id'>): Promise<MessageLog>;

  createReflection(
    input: Omit<Reflection, 'id'>,
  ): Promise<Reflection>;

  createHousehold(ownerUserId: string): Promise<Household>;
  addToHousehold(householdId: string, userId: string): Promise<Household | null>;
}

class InMemoryRepository implements Repository {
  private users = new Map<string, User>();
  private prompts: GeneratedPrompt[] = [];
  private messages: MessageLog[] = [];
  private reflections: Reflection[] = [];
  private households = new Map<string, Household>();

  async createUser(input: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const user: User = { ...input, id: id('user'), createdAt: now() };
    this.users.set(user.id, user);
    return user;
  }

  async getUser(userId: string): Promise<User | null> {
    return this.users.get(userId) ?? null;
  }

  async getUserByPhone(phoneE164: string): Promise<User | null> {
    for (const u of this.users.values()) {
      if (u.phoneE164 === phoneE164) return u;
    }
    return null;
  }

  async updateUser(userId: string, patch: Partial<User>): Promise<User | null> {
    const u = this.users.get(userId);
    if (!u) return null;
    const next = { ...u, ...patch, id: u.id };
    this.users.set(userId, next);
    return next;
  }

  async listSendableUsers(): Promise<User[]> {
    return [...this.users.values()].filter((u) => u.status === 'active');
  }

  async createGeneratedPrompt(
    input: Omit<GeneratedPrompt, 'id' | 'createdAt'>,
  ): Promise<GeneratedPrompt> {
    const prompt: GeneratedPrompt = { ...input, id: id('gp'), createdAt: now() };
    this.prompts.push(prompt);
    return prompt;
  }

  async recentPrompts(userId: string, limit: number): Promise<GeneratedPrompt[]> {
    return this.prompts
      .filter((p) => p.userId === userId)
      .slice(-limit)
      .reverse();
  }

  async lastPrompt(userId: string): Promise<GeneratedPrompt | null> {
    for (let i = this.prompts.length - 1; i >= 0; i--) {
      if (this.prompts[i].userId === userId) return this.prompts[i];
    }
    return null;
  }

  async logMessage(input: Omit<MessageLog, 'id'>): Promise<MessageLog> {
    const msg: MessageLog = { ...input, id: id('msg') };
    this.messages.push(msg);
    return msg;
  }

  async createReflection(input: Omit<Reflection, 'id'>): Promise<Reflection> {
    const r: Reflection = { ...input, id: id('refl') };
    this.reflections.push(r);
    return r;
  }

  async createHousehold(ownerUserId: string): Promise<Household> {
    const h: Household = {
      id: id('hh'),
      ownerUserId,
      memberUserIds: [ownerUserId],
      createdAt: now(),
    };
    this.households.set(h.id, h);
    return h;
  }

  async addToHousehold(
    householdId: string,
    userId: string,
  ): Promise<Household | null> {
    const h = this.households.get(householdId);
    if (!h) return null;
    if (!h.memberUserIds.includes(userId)) h.memberUserIds.push(userId);
    return h;
  }
}

// Single shared instance for the running server. Replace with a Prisma-backed
// implementation for production.
export const repo: Repository = new InMemoryRepository();
