# AI Code Review Bot

A local chatbot that reviews code with the Claude API. Paste a code file, get a beginner-friendly review of its bugs, security problems and performance, then ask follow-up questions in the same chat. A command-line mode is included too.

**Runs locally with your own API key.** There is no hosted demo, so nobody else can spend your API credit.

## Screenshots

**1. Paste code to review**

![Code pasted into the chat](screenshots/test_code.png)

**2. The review (in three parts)**

![Review, part 1](screenshots/response_part_1.png)
![Review, part 2](screenshots/response_part_2.png)
![Review, part 3](screenshots/response_part_3.png)

**3. Follow-up questions (in three parts)**

![Follow-up, part 1](screenshots/follow_up_part_1.png)
![Follow-up, part 2](screenshots/follow_up_part_2.png)
![Follow-up, part 3](screenshots/follow_up_part_3.png)

**4. What you see when the server is not running**

![Error when the server is not available](screenshots/error_when_server_not_available.png)

## Features

- Chat page with memory: the full conversation is sent each turn, so follow-ups like "explain problem 1 more simply" work
- Plain-language reviews: what the code does, up to five problems with a severity (High / Medium / Low), the smallest before/after fix for each, and which to fix first
- Command-line mode for reviewing a single file
- All AI calls live in one function (`review()`), so the model provider can be swapped in one place
- Input size cap on the server, and token usage printed per request to track cost

## Tech stack

Node.js (ES modules), Express, plain HTML and JavaScript, [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk), model `claude-sonnet-5-5`

## Getting started

Requires Node.js 18+ and a [Claude API key](https://console.anthropic.com) with some credit.

```bash
git clone https://github.com/Piyush-SN/code-review-bot.git
cd code-review-bot
npm install
export ANTHROPIC_API_KEY="your-key-here"   # PowerShell: $env:ANTHROPIC_API_KEY="your-key-here"
node server.js
```

Then open http://localhost:3000 and paste some code.

To review a single file from the command line instead:

```bash
node cli.js samples/bad_sql.js
```

`.env.example` shows the name of the variable the app reads. The key is never stored in the code, and the variable lasts only for the current terminal window. A review costs roughly 1 to 3 cents.

## Project structure

```
server.js     Express server: serves the chat page and the /api/chat endpoint
public/       the chat page (HTML and JavaScript)
review.js     system prompt and the review() function that calls Claude
cli.js        command-line reviewer
samples/      test files with deliberate flaws (pass to the reviewer, do not run)
solutions/    my corrected versions of the samples
screenshots/  images used in this README
test.js       quick check that the API key and setup work
```

## How it works

1. The chat page keeps the conversation in a `messages` array and sends all of it to `/api/chat` on every turn.
2. `server.js` checks the request (valid roles, text only, 15,000 characters at most) and passes it to `review()`.
3. `review()` calls the Claude Messages API with a system prompt that sets the reviewer's role and answer format.
4. The reply is a list of content blocks, so the code returns the block of type `text`, and the page renders it as Markdown.

## Example session

Using `samples/hardcoded_secret.js`:

1. The review reported two High and two Medium issues, each with a small fix.
2. I asked whether fixing only the two High ones was enough. It said to fix those first, but to fix the Medium ones too if the code ever leaves a local machine.
3. I asked for the full fixed code, and it returned it.
4. I pasted the fixed code back in. It found no remaining issues and noted that HTTPS and sessions would be needed before putting it on the internet.

A model reviewing its own fix is not independent verification, so the fixed version still needs to be run and read by a person.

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
- The reviewer only reports what the prompt asks for, so slow-but-correct code was not flagged as a problem.
- Long replies are cut off mid-sentence when they hit `max_tokens`. One review was truncated at 2000 tokens, and raising the limit to 3000 fixed it.
- Public code is safe as long as the API key is not in it, but a public running server would spend the owner's credit. That is why this project runs locally.
- Keeping secrets in environment variables, and checking `git status` before each commit.

## Limitations

- Runs locally only. Each user needs their own API key and credit.
- AI reviews can miss real bugs or flag non-issues, and vary between runs. Treat them as a first pass.
- Slow but correct code gets little or no improvement advice with the current prompt.
- The shorter, beginner-style format can drop lower-priority issues (it missed the `throw` in a callback in `bad_sql.js`).
- A model checking its own fix is not independent verification.

## Roadmap

- [x] Beginner-friendly prompt: plain language, at most five issues, small before/after fixes
- [x] Express server and chat page for follow-up questions
- [ ] "Could be better" section for slow-but-correct code (for example, suggesting a `Set` or `Map`)
- [ ] Optional hosted demo, with a spend limit and rate limiting
