import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  busy = signal(false);
  localError = signal<string | null>(null);
  info = signal<string | null>(null);

  readonly authError = this.auth.error;

  async submit() {
    this.localError.set(null);
    this.info.set(null);
    if (!this.email.trim() || this.password.length < 6) {
      this.localError.set('Email + password (6+ characters) required.');
      return;
    }
    this.busy.set(true);
    const res = await this.auth.signUp(this.email.trim(), this.password);
    this.busy.set(false);
    if (!res.ok) return;
    if (res.needsEmailConfirm) {
      this.info.set('Check your email to confirm, then sign in.');
      return;
    }
    await this.router.navigateByUrl('/app');
  }
}
