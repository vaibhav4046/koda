/** Per-client MCP setup snippets, filled with this machine's real URL + paths. Formats checked against each client's docs on 2026-11-30. */

export interface McpInfo {
  httpUrl: string;
  repoPath: string;
  stdioCommand: { command: string; args: string[] };
  tokenRequired: boolean;
  tools: { name: string; write: boolean }[];
}
export type SnippetLang = "bash" | "json" | "toml" | "yaml" | "text";
export interface Snippet { label: string; lang: SnippetLang; code: string }
export type ClientId = "claude-code" | "claude-desktop" | "codex" | "cursor" | "vscode" | "chatgpt" | "hermes" | "openclaw" | "other";
export interface ClientGuide {
  id: ClientId;
  name: string;
  /** true = config shape checked against the client's official docs; false = generic MCP instructions. */
  verified: boolean;
  docsUrl?: string;
  intro: string;
  snippets: Snippet[];
  skill?: Snippet;
}

export const TOKEN_PLACEHOLDER = "<KODA_MCP_TOKEN>";

const json = (v: unknown) => JSON.stringify(v, null, 2);
/** TOML literal string: no escaping, so Windows backslashes survive. */
const lit = (s: string) => `'${s}'`;

export function buildGuides(info: McpInfo, token: string): ClientGuide[] {
  const tok = token.trim() || TOKEN_PLACEHOLDER;
  const auth = info.tokenRequired ? { Authorization: `Bearer ${tok}` } : undefined;
  const url = (client: string) => `${info.httpUrl}?client=${client}`;
  const { command, args } = info.stdioCommand;
  const sep = info.repoPath.includes("\\") ? "\\" : "/";
  const skillDir = [info.repoPath, "skills", "koda"].join(sep);
  const quoted = [command, ...args].map((a) => `"${a}"`).join(" ");
  const header = info.tokenRequired ? ` \\\n  --header "Authorization: Bearer ${tok}"` : "";
  const stdioJson = { command, args };

  return [
    {
      id: "claude-code", name: "Claude Code", verified: true, docsUrl: "https://code.claude.com/docs/en/mcp",
      intro: "Run in a terminal. HTTP needs the KODA dev server running; stdio starts its own process.",
      snippets: [
        { label: "HTTP", lang: "bash", code: `claude mcp add --transport http koda "${url("claude-code")}"${header}` },
        { label: "stdio", lang: "bash", code: `claude mcp add --transport stdio koda -- ${quoted}` },
      ],
      skill: { label: "Install the KODA skill (personal)", lang: "bash", code: `cp -r "${skillDir}" ~/.claude/skills/koda` },
    },
    {
      id: "claude-desktop", name: "Claude Desktop", verified: true, docsUrl: "https://modelcontextprotocol.io/docs/develop/connect-local-servers",
      intro: "Settings → Developer → Edit Config (Windows: %APPDATA%\\Claude\\claude_desktop_config.json, macOS: ~/Library/Application Support/Claude/). Merge this, then fully restart Claude Desktop.",
      snippets: [{ label: "claude_desktop_config.json (stdio)", lang: "json", code: json({ mcpServers: { koda: stdioJson } }) }],
    },
    {
      id: "codex", name: "Codex", verified: true, docsUrl: "https://learn.chatgpt.com/docs/extend/mcp?surface=cli",
      intro: "Add to ~/.codex/config.toml (or a trusted project's .codex/config.toml). Codex supports streamable HTTP and stdio; check with `codex mcp list`.",
      snippets: [
        { label: "config.toml (HTTP)", lang: "toml", code: `[mcp_servers.koda]\nurl = "${url("codex")}"${info.tokenRequired ? `\nbearer_token_env_var = "KODA_MCP_TOKEN"` : ""}` },
        { label: "config.toml (stdio)", lang: "toml", code: `[mcp_servers.koda]\ncommand = ${lit(command)}\nargs = [${args.map(lit).join(", ")}]\ncwd = ${lit(info.repoPath)}` },
      ],
    },
    {
      id: "cursor", name: "Cursor", verified: true, docsUrl: "https://cursor.com/docs/context/mcp",
      intro: "Project: .cursor/mcp.json in your repo. Global: ~/.cursor/mcp.json.",
      snippets: [
        { label: "mcp.json (HTTP)", lang: "json", code: json({ mcpServers: { koda: { url: url("cursor"), ...(auth ? { headers: auth } : {}) } } }) },
        { label: "mcp.json (stdio)", lang: "json", code: json({ mcpServers: { koda: { type: "stdio", ...stdioJson } } }) },
      ],
    },
    {
      id: "vscode", name: "VS Code", verified: true, docsUrl: "https://code.visualstudio.com/docs/agents/reference/mcp-configuration",
      intro: "Add to .vscode/mcp.json (top-level key is \"servers\"). Newer Copilot setups also read mcpServers from a root .mcp.json.",
      snippets: [{ label: ".vscode/mcp.json (HTTP)", lang: "json", code: json({ servers: { koda: { type: "http", url: url("vscode"), ...(auth ? { headers: auth } : {}) } } }) }],
    },
    {
      id: "chatgpt", name: "ChatGPT", verified: true, docsUrl: "https://developers.openai.com/api/docs/guides/developer-mode",
      intro: "ChatGPT connects from OpenAI's servers, so it cannot reach localhost. You need a public HTTPS URL (a tunnel) or ChatGPT's Secure MCP Tunnel option. It supports OAuth or no auth, not a static bearer token, so KODA_MCP_TOKEN won't work there: only expose KODA briefly, and close the tunnel when done.",
      snippets: [
        { label: "1. Open a tunnel (either one)", lang: "bash", code: "cloudflared tunnel --url http://localhost:3000\n# or: ngrok http 3000" },
        { label: "2. ChatGPT → Settings → Apps & Connectors → Developer mode → Create; Server URL:", lang: "text", code: "https://<your-tunnel-host>/api/mcp?client=chatgpt" },
      ],
    },
    {
      id: "hermes", name: "Hermes", verified: true, docsUrl: "https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp",
      intro: "Add under mcp_servers in ~/.hermes/config.yaml, then run /reload mcp in a session.",
      snippets: [
        { label: "config.yaml (HTTP)", lang: "yaml", code: `mcp_servers:\n  koda:\n    url: "${url("hermes")}"${auth ? `\n    headers:\n      Authorization: "Bearer ${tok}"` : ""}` },
        { label: "config.yaml (stdio)", lang: "yaml", code: `mcp_servers:\n  koda:\n    command: ${JSON.stringify(command)}\n    args: ${JSON.stringify(args)}\n    cwd: ${JSON.stringify(info.repoPath)}` },
      ],
      skill: { label: "Load the KODA skill (~/.hermes/config.yaml), then /reload skills", lang: "yaml", code: `skills:\n  external_dirs:\n    - ${JSON.stringify([info.repoPath, "skills"].join(sep))}` },
    },
    {
      id: "openclaw", name: "OpenClaw", verified: true, docsUrl: "https://docs.openclaw.ai/cli/mcp/transports",
      intro: "Saves the server under mcp.servers in ~/.openclaw/openclaw.json. Check it with `openclaw mcp probe koda`.",
      snippets: [{ label: "HTTP", lang: "bash", code: `openclaw mcp set koda '${JSON.stringify({ url: url("openclaw"), transport: "streamable-http", ...(auth ? { headers: auth } : {}) })}'` }],
      skill: { label: "Install the KODA skill (all local agents)", lang: "bash", code: `openclaw skills install "${skillDir}" --global` },
    },
    {
      id: "other", name: "Other MCP", verified: false,
      intro: "Generic MCP details. Check your client's MCP docs for where these go.",
      snippets: [
        { label: "Streamable HTTP endpoint", lang: "text", code: `${url("my-client")}${info.tokenRequired ? `\nAuthorization: Bearer ${tok}` : ""}` },
        { label: "stdio command", lang: "text", code: quoted },
      ],
    },
  ];
}
