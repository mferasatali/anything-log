import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Session, User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  private readonly sessionSig = signal<Session | null>(null);
  private readonly readySig = signal(false);
  private readonly errorSig = signal<string | null>(null);

  readonly session = this.sessionSig.asReadonly();
  readonly ready = this.readySig.asReadonly();
  readonly error = this.errorSig.asReadonly();
  readonly user = computed<User | null>(() => this.sessionSig()?.user ?? null);
  readonly isLoggedIn = computed(() => !!this.sessionSig());
  readonly configured = this.supabase.configured;

  constructor() {
    void this.bootstrap();
  }

  private async bootstrap() {
    if (!this.supabase.client) {
      this.readySig.set(true);
      return;
    }
    const { data } = await this.supabase.client.auth.getSession();
    this.sessionSig.set(data.session);
    this.supabase.client.auth.onAuthStateChange((_event, session) => {
      this.sessionSig.set(session);
    });
    this.readySig.set(true);
  }

  async signUp(email: string, password: string) {
    this.errorSig.set(null);
    if (!this.supabase.client) {
      this.errorSig.set('Supabase is not configured.');
      return { ok: false as const };
    }
    const { data, error } = await this.supabase.client.auth.signUp({ email, password });
    if (error) {
      this.errorSig.set(error.message);
      return { ok: false as const };
    }
    this.sessionSig.set(data.session);
    return { ok: true as const, needsEmailConfirm: !data.session };
  }

  async signIn(email: string, password: string) {
    this.errorSig.set(null);
    if (!this.supabase.client) {
      this.errorSig.set('Supabase is not configured.');
      return { ok: false as const };
    }
    const { data, error } = await this.supabase.client.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      this.errorSig.set(error.message);
      return { ok: false as const };
    }
    this.sessionSig.set(data.session);
    return { ok: true as const };
  }

  async signOut() {
    if (this.supabase.client) {
      await this.supabase.client.auth.signOut();
    }
    this.sessionSig.set(null);
    await this.router.navigateByUrl('/login');
  }
}
