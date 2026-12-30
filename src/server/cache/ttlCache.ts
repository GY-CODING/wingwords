import 'server-only';

interface Entry<TValue> {
  value: TValue;
  expiresAt: number;
}

interface TtlCacheOptions {
  ttlMs: number;
  maxEntries: number;
}

/**
 * Values shared by every visitor, in the memory of this process. Requests for
 * the same key share one load, and an expired value is still used when its
 * source fails.
 */
export class TtlCache<TValue> {
  private readonly entries = new Map<string, Entry<TValue>>();
  private readonly loading = new Map<
    string,
    Promise<ReadonlyMap<string, TValue>>
  >();

  constructor(private readonly options: TtlCacheOptions) {}

  /** `load` only gets the unknown keys; the ones it does not return are not kept. */
  async getMany(
    keys: string[],
    load: (missing: string[]) => Promise<ReadonlyMap<string, TValue>>
  ): Promise<Map<string, TValue>> {
    const now = Date.now();
    const wanted = [...new Set(keys)];
    const found = new Map<string, TValue>();
    const pending: string[] = [];
    for (const key of wanted) {
      const entry = this.entries.get(key);
      if (entry && entry.expiresAt > now) {
        this.keep(key, entry);
        found.set(key, entry.value);
      } else pending.push(key);
    }

    const missing = pending.filter((key) => !this.loading.has(key));
    if (missing.length > 0) this.start(missing, load);

    await Promise.all(
      pending.map(async (key) => {
        try {
          const value = (await this.loading.get(key))?.get(key);
          if (value !== undefined) found.set(key, value);
        } catch (error) {
          const stale = this.entries.get(key);
          if (!stale) throw error;
          found.set(key, stale.value);
        }
      })
    );
    return found;
  }

  clear(): void {
    this.entries.clear();
    this.loading.clear();
  }

  private start(
    keys: string[],
    load: (missing: string[]) => Promise<ReadonlyMap<string, TValue>>
  ): void {
    const request = load(keys)
      .then((values) => {
        const expiresAt = Date.now() + this.options.ttlMs;
        values.forEach((value, key) => this.keep(key, { value, expiresAt }));
        return values;
      })
      .finally(() => keys.forEach((key) => this.loading.delete(key)));
    keys.forEach((key) => this.loading.set(key, request));
  }

  /** Last used goes last, so the first ones are the ones to drop. */
  private keep(key: string, entry: Entry<TValue>): void {
    this.entries.delete(key);
    this.entries.set(key, entry);
    for (const oldest of this.entries.keys()) {
      if (this.entries.size <= this.options.maxEntries) break;
      this.entries.delete(oldest);
    }
  }
}
