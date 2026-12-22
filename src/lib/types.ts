/** Shared contracts between the agent core, API routes, MCP server and UI. */

export type PaperSource = "huggingface" | "openalex" | "arxiv" | "snapshot" | "upload" | "keenable" | "blog" | "article" | "openreview" | "youtube";

export interface Paper {
  id: string;
  title: string;
  abstract: string;
  authors: string[];
  publishedAt: string;
  tags: string[];
  upvotes: number;
  url: string;
  source: PaperSource;
  thumbnailUrl?: string;
  doi?: string;
  arxivId?: string;
}

export interface ScoreBreakdown {
  affinity: number;
  repulsion: number;
  freshness: number;
  velocity: number;
}

export interface RankedPaper extends Paper {
  matchScore: number;
  isExploration: boolean;
  breakdown: ScoreBreakdown;
  /** Which candidate generators surfaced this paper (taste-neighbors, topic, trending, fresh, exploration). */
  retriever?: string[];
  /** Multi-objective head outputs in [0,1]. */
  predicted?: { like: number; open: number; skip: number };
}

export type NoteStatus = "unread" | "briefed" | "cited";

export interface VaultNote {
  slug: string;
  title: string;
  authors: string[];
  publishedAt: string;
  source: PaperSource;
  tags: string[];
  status: NoteStatus;
  url?: string;
  doi?: string;
  arxivId?: string;
  validFrom: string;
  validUntil: string | null;
  supersedes?: string;
  noveltyDelta: number;
  filedAt: string;
  summary: string;
  body: string;
  links: string[];
  backlinks: string[];
}

export type NoteCard = Omit<VaultNote, "body">;

export interface Deadline {
  id: string;
  title: string;
  due: string;
  kind: "assignment" | "reading" | "submission";
  linked: string[];
}

export interface ContextTelemetry {
  totalDocs: number;
  totalChunks: number;
  stage1Kept: number;
  stage2Kept: number;
  stage3Chunks: number;
  graphExpanded: number;
  expiredPruned: number;
  duplicatesDropped: number;
  rawTokens: number;
  packedTokens: number;
  tokenBudget: number;
  compressionPct: number;
  recoverability: number;
  compactionRetried: boolean;
  latencyMs: number;
  /** Prompt tokens served from the provider's prefix cache; present only when the provider reports it. */
  cachedPromptTokens?: number;
}

/** Packs below this recoverability trigger one relaxed re-pack; the UI marks packs at/above it with a check. */
export const RECOVERABILITY_TARGET = 0.85;

export interface Citation {
  id: string;
  slug: string;
  title: string;
  snippet: string;
}

export type LlmProvider = "groq" | "openrouter" | "ollama" | "sandbox";

export interface ChatAnswer {
  answer: string;
  citations: Citation[];
  unsupported: string[];
  faithfulness: number;
  telemetry: ContextTelemetry;
  provider: LlmProvider;
  latencyMs: number;
  blocked?: string;
}

export type AgentName =
  | "planner"
  | "scout"
  | "sentry"
  | "curator"
  | "scribe"
  | "briefer"
  | "librarian"
  | "system"
  | "operator";

export type TraceKind =
  | "run_start"
  | "step"
  | "tool_call"
  | "tool_result"
  | "decision"
  | "guardrail"
  | "retry"
  | "error"
  | "kill"
  | "run_end";

export interface TraceEvent {
  runId: string;
  seq: number;
  ts: string;
  agent: AgentName;
  kind: TraceKind;
  message: string;
  data?: Record<string, unknown>;
  tokens?: number;
}

export type RunStatus = "running" | "completed" | "killed" | "failed";

export interface RunSummary {
  runId: string;
  trigger: "manual" | "schedule" | "cli" | "mcp" | "assignment";
  startedAt: string;
  endedAt?: string;
  status: RunStatus;
  filed: string[];
  skipped: number;
  blocked: number;
  llmCalls: number;
  tokens: number;
  costUsd: number;
  /** Candidates the sentry screened this run (older runs lack it). */
  screened?: number;
  /** Wall-clock run time, set at run_end. */
  seconds?: number;
  /** Assumption: about 2 minutes to screen one abstract by hand. */
  estManualMinutes?: number;
}

export type PolicyVerdict = "ALLOW" | "BLOCK" | "REQUIRE_APPROVAL";

export interface PendingApproval {
  id: string;
  action: string;
  target: string;
  reason: string;
  requestedBy: AgentName | "mcp" | "agui";
  createdAt: string;
  status: "pending" | "approved" | "denied";
}

export interface AuditEntry {
  id: string;
  ts: string;
  actor: string;
  action: string;
  target: string;
  decision: PolicyVerdict | "INFO" | "ABSTAIN";
  reason: string;
  inputSha256: string;
  prevHash: string;
  entryHash: string;
}

export interface Schedule {
  id: string;
  topic: string;
  hour: number;
  minute: number;
  enabled: boolean;
  createdAt: string;
  lastRunAt?: string;
}

export interface SystemStatus {
  /** Tiered retrieval-index cache (hot/warm/cold), optional. */
  indexCache?: { hot: number; warm: number; cold: number; warmBytes: number; budgetBytes: number; built: number; warmHitRate: number | null; evictions: number };
  killed: boolean;
  killReason?: string;
  llm: LlmProvider;
  vaultCount: number;
  pendingApprovals: number;
  auditEntries: number;
  auditValid: boolean;
  lastRun?: RunSummary;
  schedules: Schedule[];
}

export interface TasteTopic {
  topic: string;
  weight: number;
}

export interface ExploreResponse {
  papers: RankedPaper[];
  taste: TasteTopic[];
  sources: Record<string, "live" | "cached" | "failed" | "snapshot" | "off">;
  /** Staged ranking counts: sourced -> firstPass -> ranked -> shown. */
  funnel?: { sourced: number; firstPass: number; ranked: number; shown: number };
}

export interface PodcastLine {
  host: "A" | "B";
  text: string;
}

export interface Flashcard {
  front: string;
  back: string;
  /** Chunk id (slug#n) the card is grounded in. */
  cite: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explain: string;
  cite: string;
}

export const COMPARE_COLUMNS = ["problem", "method", "data", "result", "limitation"] as const;
export type CompareColumn = (typeof COMPARE_COLUMNS)[number];

/** An empty text means the source does not state it; cells are never guessed. */
export interface CompareCell {
  text: string;
  cite?: string;
}

export interface CompareRow {
  slug: string;
  title: string;
  cells: Record<CompareColumn, CompareCell>;
}

/** Audio overview styles: a 2-minute brief, a deep dive, a critique of weak points, or a two-sided debate. */
export type PodcastMode = "brief" | "deep" | "critique" | "debate";

export interface StudioResult {
  kind: "report" | "brief" | "podcast" | "flashcards" | "quiz" | "guide" | "compare" | "timeline";
  title: string;
  markdown: string;
  script?: PodcastLine[];
  cards?: Flashcard[];
  quiz?: QuizQuestion[];
  podcastMode?: PodcastMode;
  table?: CompareRow[];
  citations: Citation[];
  provider: LlmProvider;
}

export type AssignmentStatus = "needs-due-date" | "planned" | "done";

export interface AssignmentReading {
  slug: string;
  /** YYYY-MM-DD to have it read by; null until the assignment has a due date. */
  by: string | null;
  done: boolean;
}

/** An assignment posted to KODA (inbox file, course calendar, paste or MCP); stored in vault/assignments/<slug>.md. */
export interface Assignment {
  slug: string;
  title: string;
  /** YYYY-MM-DD, or null when no due date could be read (never guessed). */
  due: string | null;
  posted: string;
  /** YYYY-MM-DD the reading plan counts forward from (posted day, or the day a missing due date was supplied). */
  planFrom: string;
  status: AssignmentStatus;
  topic: string;
  source: "inbox" | "ics" | "paste" | "mcp";
  readings: AssignmentReading[];
  brief: string;
}
