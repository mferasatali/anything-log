import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  busy = signal(false);
  localError = signal<string | null>(null);

  readonly authError = this.auth.error;

  async submit() {
    this.localError.set(null);
    if (!this.email.trim() || this.password.length < 6) {
      this.localError.set('Enter a valid email and password (6+ chars).');
      return;
    }
    this.busy.set(true);
    const res = await this.auth.signIn(this.email.trim(), this.password);
    this.busy.set(false);
    if (res.ok) await this.router.navigateByUrl('/app');
  }
}
