export interface RapidIndexerConfig {
  apiKey: string;
  baseUrl?: string;
}

// --- User ---

export interface User {
  id: number;
  email: string;
  credits_balance: number;
  created_at: string;
}

// --- Task Creation ---

export interface CreateIndexerOptions {
  title?: string;
  engine?: "google" | "yandex";
  vip?: boolean;
  drip_feed?: boolean;
  drip_duration_days?: number;
}

export interface CreateCheckerOptions {
  title?: string;
  engine?: "google" | "yandex";
}

export interface CreateTrafficOptions {
  title?: string;
  quantity: number;
  mode?: "single" | "campaign";
  days?: number;
  country?: string;
  device?: "mixed" | "desktop" | "mobile" | "tablet";
  desktop_percent?: number;
  mobile_percent?: number;
  tablet_percent?: number;
  referring_url?: string;
  ai_enabled?: boolean;
  ai_prompt?: string;
  click_links?: string;
  click_chance?: number;
  video_chance?: number;
  delay_min?: number;
  delay_max?: number;
  pages_min?: number;
  pages_max?: number;
  bounce_rate?: number;
}

export interface CreateCtrOptions {
  title?: string;
  quantity: number;
  keywords: string[];
  search_engine?: string;
  search_pages_max?: number;
  search_language?: string;
  search_only?: boolean;
  mode?: "single" | "campaign";
  days?: number;
  country?: string;
  device?: "mixed" | "desktop" | "mobile" | "tablet";
  desktop_percent?: number;
  mobile_percent?: number;
  tablet_percent?: number;
  delay_min?: number;
  delay_max?: number;
  bounce_rate?: number;
}

// --- Responses ---

export interface ApiResponse {
  success: boolean;
  error?: string;
}

export interface MeResponse extends ApiResponse {
  user: User;
}

export interface CreateTaskResponse extends ApiResponse {
  message: string;
  task_id: number;
  is_drip_feed?: boolean;
}

export interface CreateTrafficResponse extends ApiResponse {
  message: string;
  task_id: number;
  campaign_id?: number;
  status: string;
  visitors: number;
  days: number;
  ctr_mode?: {
    search_engine: string;
    keywords_count: number;
    search_only: boolean;
  };
}

export interface TaskProgress {
  updated: number;
  pending: number;
}

export interface Task {
  id: number;
  title: string | null;
  type: string;
  engine: string;
  status: string;
  vip: boolean;
  progress: TaskProgress;
  created_at: string;
  completed_at: string | null;
}

export interface GetTaskResponse extends ApiResponse {
  task: Task;
}

export interface TaskLink {
  url: string;
  status: string;
  error_code: string | null;
  checked_at: string | null;
}

export interface GetTaskLinksResponse extends ApiResponse {
  links: TaskLink[];
}

export interface SearchEngine {
  name: string;
  domain: string;
  type: "search" | "ecommerce";
  region?: string;
}

export interface ListSearchEnginesResponse extends ApiResponse {
  search_engines: Record<string, SearchEngine>;
  total: number;
}

export interface HealthResponse {
  status: string;
  version: string;
  features: {
    indexer: boolean;
    checker: boolean;
    traffic: boolean;
    ctr: boolean;
  };
}
