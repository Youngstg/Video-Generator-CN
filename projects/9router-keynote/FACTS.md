# FACTS · 9Router (decolua/9router)

## 1. What is 9Router?
- **Repository:** `decolua/9router` (Open Source under MIT License)
- **Identity:** Local AI Gateway, Reverse Proxy, and Intelligent Multi-Provider Model Router tailored for AI coding assistants.
- **Target Integrations:** Claude Code, Cursor, Windsurf, Cline, Roo Code, Aider, Codex, GitHub Copilot, and any OpenAI-compatible client.
- **Local Endpoint:** Runs by default on `http://localhost:20128` (API base at `http://localhost:20128/v1`).
- **One-Command Startup:** `npx 9router` or `docker run -p 20128:20128 decolua/9router`.

---

## 2. Core Problem Solved
AI coding assistants consume vast amounts of tokens and hit severe operational bottlenecks:
1. **Mid-Task Failure (Rate Limit 429):** When an LLM provider hits rate limits or token exhaustion mid-generation, the agent aborts the task, losing context and wasting developer time.
2. **Vendor Lock-in & Provider Fragmentation:** Different models use incompatible SDKs and API schemas (Anthropic vs OpenAI vs Google Gemini vs local Ollama).
3. **Exploding Token Costs:** Tool calls like `git diff`, `ripgrep`, directory trees, and terminal outputs inject tens of thousands of verbose tokens into the context window.

---

## 3. Key Technical Architecture & Features
### A. Universal Multi-Model Connection Matrix
- Connects to **40+ AI Providers** and **100+ Models** simultaneously.
- Supported Providers: Anthropic (Claude 3.5 Sonnet / Haiku / Opus), OpenAI (GPT-4o / o1 / o3-mini), DeepSeek (V3 / R1), Google (Gemini 1.5 Pro / Flash), Groq, Together AI, OpenRouter, Mistral, xAI Grok, Ollama / Local LLMs.
- Standardizes all upstreams behind a unified OpenAI-compatible `/v1/chat/completions` and `/v1/models` format.

### B. Smart 3-Tier Auto-Fallback (Zero-Downtime Routing)
- Configures dynamic fallback cascades:
  - **Tier 1 (Subscription / Direct Tier):** Primary high-tier models (e.g. Anthropic direct API, Claude Pro/Team keys).
  - **Tier 2 (Affordable / High-Throughput Aggregators):** Ultra-low-cost APIs (DeepSeek direct, OpenRouter, Together AI).
  - **Tier 3 (Free / High-Quota Fallbacks):** Free or heavily discounted endpoints (Gemini Free Tier, Groq Free Llama 3.3, Cloudflare AI).
- Automatic failover: When Tier 1 encounters `429 Too Many Requests`, `503 Service Unavailable`, or credit exhaustion, 9Router catches the error in milliseconds and reroutes the active generation stream to Tier 2 without throwing an error to the coding client.
- Zero downtime, zero prompt re-typing, zero broken context.

### C. Multi-Account Round-Robin
- Supports adding multiple API keys per provider.
- Intelligently balances requests across keys to multiply rate limits and bypass single-key concurrency caps.

### D. RTK (Request Token Compression) Token Saver
- Built-in algorithmic lossless compression filter for verbose developer tool payloads (`git diff`, `cat`, `ls`, `grep`).
- Strips redundant whitespace, ANSI escape sequences, boilerplate formatting, and duplicate log lines.
- Achieves **20% to 40% token savings** per prompt roundtrip.

### E. Real-Time Web Dashboard
- Visual monitoring interface on `http://localhost:20128`.
- Live request timeline, cost tracking, token counters, provider latency graphs, and visual route fallback editor.
