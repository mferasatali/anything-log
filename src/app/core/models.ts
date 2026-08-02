export type FieldType = 'text' | 'number';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
}

export interface LogType {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  color: string;
  icon: string;
  field_schema: FieldDef[];
  created_at: string;
}

export interface LogEntry {
  id: string;
  user_id: string;
  type_id: string | null;
  title: string;
  body: string;
  happened_at: string;
  tags: string[];
  fields: Record<string, string | number | null>;
  pinned: boolean;
  archived: boolean;
  created_at: string;
  updated_at: string;
  log_types?: Pick<LogType, 'id' | 'name' | 'color' | 'icon' | 'slug'> | null;
}
