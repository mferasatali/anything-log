import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LogsService } from '../../core/logs.service';

const COLORS = ['#0d9488', '#0369a1', '#c2410c', '#047857', '#7c2d12', '#64748b', '#a16207'];

@Component({
  selector: 'app-types',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './types.component.html',
  styleUrl: './types.component.scss',
})
export class TypesComponent implements OnInit {
  readonly logsApi = inject(LogsService);

  name = '';
  color = COLORS[0];
  colors = COLORS;
  busy = signal(false);
  error = signal<string | null>(null);

  async ngOnInit() {
    await this.logsApi.refresh();
  }

  async add() {
    this.error.set(null);
    if (!this.name.trim()) {
      this.error.set('Type name required.');
      return;
    }
    this.busy.set(true);
    try {
      await this.logsApi.createType(this.name, this.color);
      this.name = '';
      await this.logsApi.refresh();
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
    } finally {
      this.busy.set(false);
    }
  }

  async remove(id: string, name: string) {
    if (!confirm(`Delete type “${name}”? Existing logs keep their text.`)) return;
    await this.logsApi.deleteType(id);
    await this.logsApi.refresh();
  }
}
