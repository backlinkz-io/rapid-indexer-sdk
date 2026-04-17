import type {
  RapidIndexerConfig,
  MeResponse,
  CreateIndexerOptions,
  CreateCheckerOptions,
  CreateTrafficOptions,
  CreateCtrOptions,
  CreateTaskResponse,
  CreateTrafficResponse,
  GetTaskResponse,
  GetTaskLinksResponse,
  ListSearchEnginesResponse,
  HealthResponse,
  ApiResponse,
} from "./types";

export * from "./types";

const DEFAULT_BASE_URL = "https://rapid-indexer.com/api/v1/index.php";

export class RapidIndexerError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "RapidIndexerError";
    this.status = status;
  }
}

export class RapidIndexer {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: RapidIndexerConfig | string) {
    if (typeof config === "string") {
      this.apiKey = config;
      this.baseUrl = DEFAULT_BASE_URL;
    } else {
      this.apiKey = config.apiKey;
      this.baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
    }
  }

  private async request<T extends ApiResponse>(
    action: string,
    method: "GET" | "POST" = "GET",
    body?: Record<string, unknown>
  ): Promise<T> {
    const url = `${this.baseUrl}?action=${action}`;

    const headers: Record<string, string> = {
      "X-API-Key": this.apiKey,
      "Content-Type": "application/json",
    };

    const res = await fetch(url, {
      method,
      headers,
      body: method === "POST" ? JSON.stringify(body) : undefined,
    });

    const data = (await res.json()) as T;

    if (!res.ok || data.success === false) {
      throw new RapidIndexerError(
        data.error ?? `Request failed with status ${res.status}`,
        res.status
      );
    }

    return data;
  }

  /**
   * Get the authenticated user's profile and credit balance.
   */
  async me(): Promise<MeResponse> {
    return this.request<MeResponse>("me");
  }

  /**
   * Submit URLs for Google/Yandex indexing.
   *
   * @param urls - Array of URLs to index
   * @param options - Optional settings (title, engine, vip, drip feed)
   */
  async createIndexerTask(
    urls: string[],
    options?: CreateIndexerOptions
  ): Promise<CreateTaskResponse> {
    return this.request<CreateTaskResponse>("create_task", "POST", {
      type: "indexer",
      urls,
      engine: options?.engine ?? "google",
      title: options?.title,
      vip: options?.vip ?? false,
      drip_feed: options?.drip_feed ?? false,
      drip_duration_days: options?.drip_duration_days,
    });
  }

  /**
   * Check whether URLs are indexed in Google/Yandex.
   *
   * @param urls - Array of URLs to check
   * @param options - Optional settings (title, engine)
   */
  async createCheckerTask(
    urls: string[],
    options?: CreateCheckerOptions
  ): Promise<CreateTaskResponse> {
    return this.request<CreateTaskResponse>("create_task", "POST", {
      type: "checker",
      urls,
      engine: options?.engine ?? "google",
      title: options?.title,
    });
  }

  /**
   * Create an AI-powered traffic campaign.
   *
   * @param url - Target URL to send visitors to
   * @param options - Campaign configuration (quantity required, min 30)
   */
  async createTrafficTask(
    url: string,
    options: CreateTrafficOptions
  ): Promise<CreateTrafficResponse> {
    return this.request<CreateTrafficResponse>("create_task", "POST", {
      type: "traffic",
      url,
      ...options,
    });
  }

  /**
   * Create a CTR (click-through rate) campaign via search engines.
   *
   * @param url - Target URL to boost in search results
   * @param options - Campaign configuration (quantity and keywords required)
   */
  async createCtrTask(
    url: string,
    options: CreateCtrOptions
  ): Promise<CreateTrafficResponse> {
    return this.request<CreateTrafficResponse>("create_task", "POST", {
      type: "ctr",
      url,
      traffic_mode: "SEARCHENGINETRAFFIC",
      ...options,
    });
  }

  /**
   * Get task status and progress by ID.
   *
   * @param taskId - The task ID returned from create methods
   */
  async getTask(taskId: number): Promise<GetTaskResponse> {
    return this.request<GetTaskResponse>(`get_task&task_id=${taskId}`);
  }

  /**
   * Get individual link results for a task.
   *
   * @param taskId - The task ID returned from create methods
   */
  async getTaskLinks(taskId: number): Promise<GetTaskLinksResponse> {
    return this.request<GetTaskLinksResponse>(
      `get_task_links&task_id=${taskId}`
    );
  }

  /**
   * List available search engines for CTR campaigns.
   */
  async listSearchEngines(): Promise<ListSearchEnginesResponse> {
    return this.request<ListSearchEnginesResponse>("list_search_engines");
  }

  /**
   * Check API health and available features.
   */
  async health(): Promise<HealthResponse> {
    const url = `${this.baseUrl}?action=health`;
    const res = await fetch(url, {
      headers: { "X-API-Key": this.apiKey },
    });
    return (await res.json()) as HealthResponse;
  }
}

export default RapidIndexer;
