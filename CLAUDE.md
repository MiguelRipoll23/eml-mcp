# eml-mcp

Email MCP server with CLI for managing `.eml` files.

## Entry Points

| Command | Source | Description |
|---------|--------|-------------|
| `eml-mcp` | `src/server.ts` | MCP server (used by Claude Desktop) |
| `eml` | `src/cli.ts` | CLI utility — search, compose, index management |

## Build

**Always run `npm run build` after making changes** — not just `npx tsc --noEmit`.  
`npm run build` compiles TypeScript (`tsc`) and runs `npm link`, which updates the globally linked `eml` bin so the command immediately uses the new code.

```bash
npm run build   # compile + re-link bins
npm test        # run vitest suite
```

## Data Directory

All runtime data lives under a single configurable base path (default `~/.eml`):

| Path | Contents |
|------|----------|
| `~/.eml/index.db` | SQLite full-text search index |
| `~/.eml/config.json` | Saved email directory path |

Override with `--data-path=<path>` on any entry point.

## Shared Config

The MCP server writes `config.json` on startup. The CLI reads it so the email directory does not need to be passed on every invocation after first run.

## Project Hierarchy

```
src/
├── server.ts                  # MCP server entry point
├── cli.ts                     # CLI entry point
├── constants/
│   ├── paths.ts               # Data directory path helpers (~/.eml/*)
│   └── version.ts             # Package version constant
├── types/
│   ├── email.types.ts         # ParsedEmail, EmailHeader, SearchFilters
│   ├── index.types.ts         # IndexEntry, index DB row shape
│   ├── service.types.ts       # Services, ServerConfig interfaces
│   └── error.types.ts         # MCP error helpers (toMcpSuccess/toMcpError)
├── services/
│   ├── email-parser.ts        # .eml → ParsedEmail (mailparser)
│   ├── index-service.ts       # SQLite FTS index (search, upsert, refresh)
│   ├── filesystem-service.ts  # Inbox/outbox/drafts file discovery
│   ├── attachment-service.ts  # Attachment extraction and temp-file handling
│   ├── email-composer.ts      # Compose/reply .eml files
│   └── config-store.ts        # Reads/writes ~/.eml/config.json
├── tools/
│   ├── email-tools.ts         # MCP tools: search_emails, get_email, compose_email, …
│   ├── index-tools.ts         # MCP tools: refresh_index
│   └── attachment-tools.ts    # MCP tools: extract_attachments, open_attachment
└── cli/
    ├── shared.ts               # DATA_PATH_ARG, resolveEmailDirectory, buildServices
    └── email-commands.ts       # email/attachment CLI subcommands
```

## Dev Scripts

```bash
npm run dev          # tsx src/server.ts (MCP server)
npm run dev:cli      # CLI via tsx
```
