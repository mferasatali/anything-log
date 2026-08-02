import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LogsService } from '../../core/logs.service';
import type { LogEntry } from '../../core/models';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
})
export class TimelineComponent implements OnInit {
  readonly logsApi = inject(LogsService);

  q = '';
  typeId: string | null = null;
  busyId = signal<string | null>(null);

  ngOnInit() {
    void this.reload();
  }

  async reload() {
    await this.logsApi.refresh({
      q: this.q,
      typeId: this.typeId || null,
    });
  }

  async togglePin(log: LogEntry) {
    this.busyId.set(log.id);
    try {
      await this.logsApi.updateLog(log.id, { pinned: !log.pinned });
      await this.reload();
    } finally {
      this.busyId.set(null);
    }
  }

  async archive(log: LogEntry) {
    this.busyId.set(log.id);
    try {
      await this.logsApi.updateLog(log.id, { archived: true });
      await this.reload();
    } finally {
      this.busyId.set(null);
    }
  }

  async remove(log: LogEntry) {
    if (!confirm('Delete this log permanently?')) return;
    this.busyId.set(log.id);
    try {
      await this.logsApi.deleteLog(log.id);
      await this.reload();
    } finally {
      this.busyId.set(null);
    }
  }

  exportCsv() {
    const rows = this.logsApi.logs();
    const header = ['happened_at', 'type', 'title', 'body', 'tags', 'pinned'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.happened_at,
          r.log_types?.name ?? '',
          csv(r.title),
          csv(r.body),
          csv((r.tags || []).join('|')),
          String(r.pinned),
        ].join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anything-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

function csv(v: string) {
  const s = v.replace(/"/g, '""');
  return `"${s}"`;
}
