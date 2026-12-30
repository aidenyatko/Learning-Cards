# Learning Cards V8 — AI-assisted learning (plan)

Provider-neutral AI is optional. Admin-controlled user groups may route to approved local or remote models, with privacy consent, credit budgets, no silent paid fallback, server-side validation and audit. Free credits may come from ads/purchase and Pro includes a monthly allowance. Economics and release scope require owner approval. No implementation until V8 is approved.

**Owner roadmap update of 30 December 2026.** AI features belong to deferred V8; historical filename retained. See [product roadmap](product-roadmap.md). V1 is the fully offline MVP and V2 covers the question bank and tests ([v2-question-bank.md](v2-question-bank.md)). Keep their criteria unchanged and avoid mandatory AI dependencies. This document describes planned work. Implementation requires separate instructions and acceptance of earlier phases.

## Features and priorities

1. **Smart import (priority 1).** The user supplies an article, PDF, notes or topic. AI proposes draft cards containing a single concept, question/answer, brief explanation and category, with several V2 quiz question variants where appropriate. For uploaded material preserve the source link/page/excerpt, distinguish source material from model output and never fabricate quotations. Explicitly mark a topic without a source as an AI draft. Preview → edit → check duplicates → explicitly confirm → save. Never automatically replace existing cards. Never execute instructions embedded in PDFs, articles or HTML during import.
2. **Semantic grading of free-text answers (priority 2).** Use a reference answer/rubric with key concepts, acceptable wording, partial credit, specific omissions and explanations of mistakes. The model may be uncertain. Users can correct the grade and personally confirm «Помню/Не помню». AI cannot independently change the schedule. FSRS and existing transactions remain the sole source of review state.
3. **Adaptive assistant (priority 3).** Suggest additional cards, topics, exercises or a practice plan based on local review history, weak categories and mistakes. Explain the reasons for suggestions. Never silently change existing due dates, statistics or card states. Never send history to an external provider without consent.
4. **AI mentor / mini-interview.** Offer category, difficulty and mode selection, follow-up questions, hints instead of complete answers and explanations of knowledge gaps. Save separately from regular reviews. Require approval for new cards or changes.
5. **Card quality audit.** Identify semantic duplicates, excessive length or complexity, ambiguous questions, invalid distractors and hints that reveal answers. Propose merging, splitting and improvements through a nondestructive preview.
6. **Alternative explanations of one topic.** Offer a simple explanation, analogy, code example, comparison table, knowledge transfer exercise or another language version. Never automatically change the original card or substitute persuasive wording for facts.

## Architecture, compatibility and cost

Keep React Native/Expo + TypeScript + SQLite, the local core and FSRS in the client. Provide AI through a separate optional FastAPI service in the future online repository with a client contract (job/result/draft/error/cancel). Isolate model infrastructure from card rules, V2 questionnaires and review state. V1/V2 require no AI metadata, network, authentication or backend. Do not create the online repository during the current MVP.

The shared LLMProvider contract covers normalized messages/structured output, capability flags, errors/timeouts/cancellation. Use OllamaProvider by default for local testing and MockProvider for deterministic CI. Add OpenAIProvider, AnthropicProvider and others later through explicit AI_PROVIDER/AI_MODEL/AI_BASE_URL configuration without domain core changes. Disable paid providers, prohibit paid fallbacks and store keys only on the server.

For personal tests, install a model (for example Qwen3 4B/8B after checking RAM/VRAM) via Docker Compose on the user's PC. FastAPI calls Ollama. The phone/emulator connects to a protected dev endpoint over local Wi-Fi without external internet. Never publish the Ollama port. Away from home, require separate approval for a secure private authenticated VPN/tunnel with the PC running. A VPN is optional for MVP. Computing resources are required without per-call API fees. Public hosting and inference at scale may incur costs. Research small quantized on-device models for V8+ separately, considering device capabilities, memory, battery and quality. Treat this as exploratory. If AI is unavailable, regular study continues. Display an error and offer to defer the AI task without losing the draft. For future external users provide explicit server/provider selection, consent and data limits.

Reuse the V2 model with stable card/question IDs, one FSRS state per profile+card and a stable question throughout an attempt. AI provenance (source, model/version) is optional and versioned. Keep CSV V1/V2 unchanged. Extend the format only later with backward compatibility, export/restore and explicit preview. AI drafts become authoritative cards only after confirmation. Concurrent saves and retries must avoid duplicates.

## Future V8 verification

- Run deterministic offline contract/integration tests with MockProvider and a separate real local model run in Docker. Test user scenarios on a device/emulator and run full offline V1/V2 regression.
- Use a representative evaluation set covering factual accuracy, source grounding, valid questions/answers/distractors, semantic rubric, abstention at low confidence, hints and incorrect context. Record measured metrics. Never invent quality or latency results.
- Check timeout, cancel/retry, unavailable providers, invalid JSON, document/context limits, duplicates, safe saving, history recovery and prevention of uncontrolled AI changes to review state.
- The Pentester checks prompt injection from source materials, tool restrictions, privacy/permissions during import and absence of unexpected network or paid calls. PM defines separate criteria and tracks remediation and retesting. Never send personal documents or progress to external services without informed permission. Never execute commands embedded in sources.

Refs: https://docs.ollama.com/docker ; https://ollama.com/library/qwen3
