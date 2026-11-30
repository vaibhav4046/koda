# Connect your agent

KODA is an MCP server. Any MCP client can use its tools; writes still pass the policy gate, the kill switch and the hash-chained audit log, tagged with the client's name (`mcp:claude-code`, `mcp:codex`, …). The **Agent tab → Connect your agent** panel shows the same snippets with your real paths filled in, a **Test connection** button and recent MCP activity.

Below, `<repo>` is the absolute path of this folder and `<node>` is your absolute `node` path (the panel fills both in). Start the app (`npm run dev`) for HTTP; stdio starts its own process and works from any working directory.

- HTTP endpoint: `http://localhost:3000/api/mcp` (Streamable HTTP, JSON responses). Add `?client=<name>` so activity is labelled even if the client doesn't keep a session.
- stdio command: `<node> <repo>/node_modules/tsx/dist/cli.mjs <repo>/mcp/stdio.ts` (or `npm run mcp` inside the repo).

**Verified** = config shape checked against the client's official docs on 2026-11-30. **Generic** = plain MCP details; check your client's MCP docs.

| Client | Status | Setup |
| --- | --- | --- |
| Claude Code | Verified ([docs](https://code.claude.com/docs/en/mcp)) | `claude mcp add --transport http koda "http://localhost:3000/api/mcp?client=claude-code"`<br>stdio: `claude mcp add --transport stdio koda -- <node> <repo>/node_modules/tsx/dist/cli.mjs <repo>/mcp/stdio.ts` |
| Claude Desktop | Verified ([docs](https://modelcontextprotocol.io/docs/develop/connect-local-servers)) | Settings → Developer → Edit Config, add `{"mcpServers":{"koda":{"command":"<node>","args":["<repo>/node_modules/tsx/dist/cli.mjs","<repo>/mcp/stdio.ts"]}}}`, restart. (No `cwd` key exists, so use absolute paths.) |
| Codex | Verified ([docs](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)) | `~/.codex/config.toml`: `[mcp_servers.koda]` with `url = "http://localhost:3000/api/mcp?client=codex"` (streamable HTTP), or `command`/`args`/`cwd` for stdio. With a token: `bearer_token_env_var = "KODA_MCP_TOKEN"`. |
| Cursor | Verified ([docs](https://cursor.com/docs/context/mcp)) | `.cursor/mcp.json` or `~/.cursor/mcp.json`: `{"mcpServers":{"koda":{"url":"http://localhost:3000/api/mcp?client=cursor"}}}` (`headers` for a token). |
| VS Code | Verified ([docs](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)) | `.vscode/mcp.json`: `{"servers":{"koda":{"type":"http","url":"http://localhost:3000/api/mcp?client=vscode"}}}` |
| ChatGPT | Verified ([docs](https://developers.openai.com/api/docs/guides/developer-mode)) | ChatGPT connects from OpenAI's servers, so it can't reach `localhost`. Open a tunnel (`cloudflared tunnel --url http://localhost:3000` or `ngrok http 3000`) or use ChatGPT's Secure MCP Tunnel, then Developer mode → create a connector with `https://<tunnel>/api/mcp?client=chatgpt`. KODA's API only answers loopback hosts, so if the tunnel forwards its own hostname, add it to `KODA_ALLOWED_HOSTS` in `.env` (comma-separated) and restart. ChatGPT supports OAuth or no auth, not a static bearer token, so expose KODA only briefly and close the tunnel after. |
| Hermes Agent | Verified ([docs](https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp)) | `~/.hermes/config.yaml`: `mcp_servers: { koda: { url: "http://localhost:3000/api/mcp?client=hermes" } }` (`headers:` for a token, or `command`/`args`/`cwd` for stdio), then `/reload mcp`. |
| OpenClaw | Verified ([docs](https://docs.openclaw.ai/cli/mcp/transports)) | `openclaw mcp set koda '{"url":"http://localhost:3000/api/mcp?client=openclaw","transport":"streamable-http"}'`, then `openclaw mcp probe koda`. |
| Anything else | Generic | Point it at the HTTP endpoint or the stdio command above. Check your client's MCP docs for where they go. |

## Optional token

Set `KODA_MCP_TOKEN` in `.env` and every `/api/mcp` request must send `Authorization: Bearer <token>` (otherwise HTTP 401). Without a token, HTTP MCP is read-only: the 10 read tools work and write calls return `-32001`. Set one before you add any host to `KODA_ALLOWED_HOSTS`, and set one if a client needs to file notes over HTTP. The panel never receives the token from the server; you paste it into the panel to fill the snippets. stdio is unaffected (it's a local process).

## Agent skill

`skills/koda/SKILL.md` is an Agent Skills file that teaches an agent to query KODA before answering, cite `[[slugs]]`, never delete without the user, and respect approvals and the kill switch.

| Client | Status | Install |
| --- | --- | --- |
| Claude Code | Verified ([docs](https://code.claude.com/docs/en/skills)) | `cp -r <repo>/skills/koda ~/.claude/skills/koda` (or `.claude/skills/koda` in a project) |
| Hermes Agent | Verified ([docs](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills)) | In `~/.hermes/config.yaml`: `skills: { external_dirs: ["<repo>/skills"] }`, then `/reload skills` |
| OpenClaw | Verified ([docs](https://docs.openclaw.ai/tools/skills)) | `openclaw skills install <repo>/skills/koda --global` |
| Others | Generic | If your client loads `SKILL.md` folders, point it at `<repo>/skills/koda`; otherwise paste the file into its instructions. |

## Desktop and Google Drive

`electron/main.js` is an optional shell that loads the same local URL in a window and opens outside links in your browser. Electron is not a project dependency: install it when you want it (`npm i -D electron`) and run `npm run desktop`, or set `KODA_URL` to a deployed instance. The PWA remains the default.

For Google Drive, use Drive for desktop to mount your folder locally, then choose **Drive folder** in *Teach KODA your taste → Privacy & consent → forget/import*. KODA reads only file names and the first 2 KB of Markdown files under that path (`src/lib/importers/apply.ts`); there is no OAuth flow and no upload of your files.

## What a client sees

`initialize` returns an `Mcp-Session-Id`; KODA remembers the client's `clientInfo.name` for that session (in memory, until restart) and falls back to `?client=`. The kill switch makes write tools fail with HTTP 503 / error -32003. `koda_delete_note` only creates an approval request. Every call lands in `traces/audit.jsonl`.
