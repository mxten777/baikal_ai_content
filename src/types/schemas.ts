// JSONB 스키마 타입 정의 — content_types.request_form_schema / metadata_schema / file_metadata

// ── Request Form Schema (브리프 폼 구조) ─────────────────────────
export interface RequestFormSchema {
  sections: FormSection[]
}

export interface FormSection {
  key: string
  title: string
  fields: FormField[]
}

export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'multi-select'
  | 'radio'
  | 'boolean'
  | 'file'
  | 'url'
  | 'date'

export interface FormField {
  key: string
  label: string
  type: FormFieldType
  required: boolean
  options?: FormFieldOption[]
  default?: unknown
  min?: number
  max?: number
  placeholder?: string
  helper_text?: string
  conditional?: { field: string; value: unknown }
}

export interface FormFieldOption {
  value: string
  label: string
}

// ── Metadata Schema (결과물 파일 메타데이터 구조) ─────────────────
export interface MetadataSchema {
  fields: MetadataField[]
}

export interface MetadataField {
  key: string
  label: string
  type: 'integer' | 'string' | 'boolean' | 'number' | 'array'
  unit?: string
}

// ── File Metadata JSONB (콘텐츠 유형별) ──────────────────────────
export interface MusicFileMetadata {
  duration_seconds?: number
  bpm?: number
  key?: string
  sample_rate?: number
  bit_depth?: number
  format?: string
  mood_tags?: string[]
}

export interface VoiceFileMetadata {
  duration_seconds?: number
  language?: string
  voice_gender?: string
  voice_age_range?: string
  speaking_speed?: string
  tone?: string
  format?: string
  sample_rate?: number
}

export interface ScriptFileMetadata {
  word_count?: number
  page_count?: number
  language?: string
  format?: string
  line_count?: number
}

export interface VideoFileMetadata {
  duration_seconds?: number
  resolution?: string
  frame_rate?: number
  aspect_ratio?: string
  format?: string
  codec?: string
}

export interface ImageFileMetadata {
  width_px?: number
  height_px?: number
  dpi?: number
  color_mode?: string
  has_transparency?: boolean
  format?: string
}

export type FileMetadata =
  | MusicFileMetadata
  | VoiceFileMetadata
  | ScriptFileMetadata
  | VideoFileMetadata
  | ImageFileMetadata
  | Record<string, unknown>

// ── Prompt Template Variable ──────────────────────────────────────
export interface PromptVariable {
  key: string
  label: string
}
