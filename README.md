# AI Code Review Bot

A command-line tool that sends a code file to the Claude API and prints a review of its bugs, security problems, performance and readability.

**Status:** the command-line reviewer works. A chat web page and deployment are planned.

## Features

- Beginner-friendly review in plain language: what the code does, up to five problems with a severity (High / Medium / Low), the smallest before/after fix for each, and which one to fix first
- All AI calls live in one function (`review()`), so the model provider can be swapped in one place
- Prints token usage per request to track cost

## Tech stack

Node.js (ES modules), [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk), model `claude-sonnet-5-5`

## Getting started

Requires Node.js 18+ and a [Claude API key](https://console.anthropic.com).

```bash
npm install
export ANTHROPIC_API_KEY="your-key-here"   # PowerShell: $env:ANTHROPIC_API_KEY="your-key-here"
node cli.js samples/bad_sql.js
```

The key is read from the environment and never stored in the code. The variable lasts only for the current terminal window.

## Project structure

```
review.js    system prompt and review() function
cli.js       reads a file and prints its review
samples/     test files with deliberate flaws (pass to the reviewer, do not run)
fixed/       my corrected versions of the samples
```

## How it works

1. `cli.js` reads the file named on the command line.
2. `review()` sends it to the Claude Messages API with a system prompt that sets the reviewer's role and answer format.
3. The reply is a list of content blocks, so the code returns the block of type `text`.

## Testing

Each sample contains known flaws, plus one clean file to check the bot does not invent problems.

| Sample | Planted flaw | Result |
| --- | --- | --- |
| `off_by_one.js` | Loop reads past the end of the array | Caught it, explained why the result is `NaN`, and gave a one-line fix (`<=` to `<`) |
| `bad_sql.js` | SQL injection, `root` connection, throw in a callback | Long prompt: caught all, plus missing input validation, `SELECT *` and an unclosed connection. Beginner prompt: caught the injection, `root` connection, `SELECT *`, missing input check and unclosed connection, each with a small before/after fix, but missed the `throw` inside the callback |
| `hardcoded_secret.js` | Hardcoded password and key, password in the URL | Caught all planted flaws: hardcoded secrets, password in the URL, easy-to-guess password with no rate limiting, and the secret key sent back to the browser (plus a note about plain HTTP) |
| `slow_duplicates.js` | Nested loops, slow on large arrays | Judged it correct and mentioned it would be slow on very large lists, but suggested no faster alternative |
| `clean_code.js` | None | Correctly said nothing needs fixing and invented no problems |

Example: `bad_sql.js` used 311 input and 1,737 output tokens, roughly 1.7 cents, with the first prompt.

## What I learned

- ES modules need `"type": "module"` in `package.json`.
- A call can succeed and still print `undefined`: the code assumed the reply's first block was text. Logging token counts confirmed the request worked, and selecting the `text` block fixed it.
- Prompt design: the first prompt gave expert-level reviews with a full rewrite. Rewriting it for beginners (plain language, small fixes, at most five issues) made the output much easier to act on.
- The reviewer only reports what the prompt asks for. Slow-but-correct code was not flagged as a problem, so the prompt needs an explicit performance check.
- Long replies are cut off mid-sentence when they hit `max_tokens`. The `hardcoded_secret.js` review was truncated at 2000 tokens, and raising the limit to 3000 fixed it.
- Keeping secrets in environment variables, and checking `git status` before each commit.

## Limitations

- AI reviews can miss real bugs or flag non-issues, and vary between runs. Treat them as a first pass.
- Slow but correct code gets little or no improvement advice with the current prompt.
- The shorter, beginner-style format is easier to read, but it can drop lower-priority issues (it missed the `throw` in a callback in `bad_sql.js`).

## Roadmap

- [x] Beginner-friendly prompt: plain language, at most five issues, small before/after fixes
- [ ] "Could be better" section for slow-but-correct code (for example, suggesting a `Set` or `Map`)
- [ ] Express server and chat page for follow-up questions
- [ ] Deploy, with a live demo link and a screenshot