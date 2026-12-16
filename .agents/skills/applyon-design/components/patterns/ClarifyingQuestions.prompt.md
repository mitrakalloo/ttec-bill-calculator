# ClarifyingQuestions

Structured pre-task clarification block: the AI asks one or more multiple-choice questions before running the main task, instead of guessing intent.

- One card, one or more `questions`, each single-select (radio) or `multi` (checkbox), with an optional `allowOther` free-text option.
- `mode="all"` (default) shows every question at once; `mode="stepped"` shows one question per screen with a dot page-selector and Back/Next, like a conversational clarification flow (e.g. Claude's own clarifying-question prompts).
- Submit is disabled logically (not visually — validates on click) until every question has an answer; shows an inline error otherwise.
- Use for: scoping an ambiguous request, picking among a few valid interpretations, confirming constraints (tone, length, audience) before generating output.
- Do not use for open-ended follow-up (use `PromptInput`) or a single yes/no confirmation (use `ConfirmDialog`).
