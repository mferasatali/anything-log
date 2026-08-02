import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { formatError } from './errors';
import type { LogEntry, LogType } from './models';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class LogsService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);

  readonly types = signal<LogType[]>([]);
  readonly logs = signal<LogEntry[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async refresh(opts?: { q?: string; typeId?: string | null; archived?: boolean }) {
    const client = this.supabase.client;
    const user = this.auth.user();
    if (!client || !user) return;

    this.loading.set(true);
    this.error.set(null);
    try {
      let { data: types, error: tErr } = await client
        .from('log_types')
        .select('*')
        .eq('user_id', user.id)
        .order('name');
      if (tErr) throw tErr;

      if (!types?.length) {
        await this.seedDefaultTypes(user.id);
        const again = await client
          .from('log_types')
          .select('*')
          .eq('user_id', user.id)
          .order('name');
        if (again.error) throw again.error;
        types = again.data;
      }

      this.types.set((types ?? []) as LogType[]);
      this.logs.set(await this.fetchLogs(opts));
    } catch (e) {
      this.error.set(formatError(e));
    } finally {
      this.loading.set(false);
    }
  }

  private async seedDefaultTypes(userId: string) {
    const client = this.supabase.client!;
    const defaults = [
      { name: 'Note', slug: 'note', color: '#64748b', icon: 'note' },
      { name: 'Fuel', slug: 'fuel', color: '#c2410c', icon: 'fuel' },
      { name: 'Call', slug: 'call', color: '#0369a1', icon: 'call' },
      { name: 'Promise', slug: 'promise', color: '#7c2d12', icon: 'flag' },
      { name: 'Health', slug: 'health', color: '#047857', icon: 'heart' },
    ];
    const { error } = await client.from('log_types').insert(
      defaults.map((d) => ({
        user_id: userId,
        ...d,
        field_schema: [],
      })),
    );
    if (error) throw error;
  }

  private async fetchLogs(opts?: {
    q?: string;
    typeId?: string | null;
    archived?: boolean;
  }): Promise<LogEntry[]> {
    const client = this.supabase.client!;
    const user = this.auth.user()!;
    let query = client
      .from('logs')
      .select('*, log_types(id,name,color,icon,slug)')
      .eq('user_id', user.id)
      .eq('archived', opts?.archived ?? false)
      .order('pinned', { ascending: false })
      .order('happened_at', { ascending: false })
      .limit(200);

    if (opts?.typeId) query = query.eq('type_id', opts.typeId);

    const { data, error } = await query;
    if (error) throw error;

    let rows = (data ?? []) as LogEntry[];
    const q = opts?.q?.trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) => {
        const hay = `${r.title} ${r.body} ${(r.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return rows;
  }

  async createLog(input: {
    title: string;
    body: string;
    type_id: string | null;
    happened_at: string;
    tags: string[];
    fields: Record<string, string | number | null>;
    pinned?: boolean;
  }) {
    const client = this.supabase.client;
    const user = this.auth.user();
    if (!client || !user) throw new Error('Not signed in');

    const { error } = await client.from('logs').insert({
      user_id: user.id,
      title: input.title.trim() || input.body.slice(0, 80) || 'Untitled',
      body: input.body.trim(),
      type_id: input.type_id,
      happened_at: input.happened_at,
      tags: input.tags,
      fields: input.fields,
      pinned: input.pinned ?? false,
    });
    if (error) throw error;
  }

  async updateLog(
    id: string,
    patch: Partial<{
      title: string;
      body: string;
      type_id: string | null;
      happened_at: string;
      tags: string[];
      fields: Record<string, string | number | null>;
      pinned: boolean;
      archived: boolean;
    }>,
  ) {
    const client = this.supabase.client;
    if (!client) throw new Error('Not configured');
    const { error } = await client
      .from('logs')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  }

  async deleteLog(id: string) {
    const client = this.supabase.client;
    if (!client) throw new Error('Not configured');
    const { error } = await client.from('logs').delete().eq('id', id);
    if (error) throw error;
  }

  async createType(name: string, color: string) {
    const client = this.supabase.client;
    const user = this.auth.user();
    if (!client || !user) throw new Error('Not signed in');
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const { error } = await client.from('log_types').insert({
      user_id: user.id,
      name: name.trim(),
      slug: slug || `type-${Date.now()}`,
      color,
      icon: 'dot',
      field_schema: [],
    });
    if (error) throw error;
  }

  async deleteType(id: string) {
    const client = this.supabase.client;
    if (!client) throw new Error('Not configured');
    const { error } = await client.from('log_types').delete().eq('id', id);
    if (error) throw error;
  }
}
