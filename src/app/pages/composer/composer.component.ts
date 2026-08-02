import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { formatError } from '../../core/errors';
import { LogsService } from '../../core/logs.service';

@Component({
  selector: 'app-composer',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './composer.component.html',
  styleUrl: './composer.component.scss',
})
export class ComposerComponent implements OnInit {
  private readonly logsApi = inject(LogsService);
  private readonly router = inject(Router);

  title = '';
  body = '';
  typeId: string | null = null;
  tagsRaw = '';
  happenedLocal = toLocalInput(new Date());
  busy = signal(false);
  error = signal<string | null>(null);

  readonly types = this.logsApi.types;

  async ngOnInit() {
    if (!this.types().length) {
      await this.logsApi.refresh();
    }
  }

  async save() {
    this.error.set(null);
    if (!this.body.trim() && !this.title.trim()) {
      this.error.set('Write a title or note body.');
      return;
    }
    this.busy.set(true);
    try {
      const tags = this.tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await this.logsApi.createLog({
        title: this.title,
        body: this.body,
        type_id: this.typeId,
        happened_at: new Date(this.happenedLocal).toISOString(),
        tags,
        fields: {},
      });
      await this.router.navigateByUrl('/app');
    } catch (e) {
      this.error.set(formatError(e));
    } finally {
      this.busy.set(false);
    }
  }
}

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
