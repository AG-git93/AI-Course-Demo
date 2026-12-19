# AI Course Demo on self-hosted Qwen

1. Install [uv](https://docs.astral.sh/uv/), run `cp .env.example .env`, then fill in `.env` (server address, key, model name). Git ignores this file.
2. Check the server: `uv run check.py`
3. Chat with the model: `uv run chat.py`
4. Run Claude Code on Qwen: `./claude-qwen`

Use Qwen in your own code:

```python
import qwen
reply = qwen.client().chat.completions.create(
    model=qwen.model(), messages=[{"role": "user", "content": "Hello"}])
print(reply.choices[0].message.content)
```

## If Claude Code is "not ready"

- **`/v1/messages` fails:** the server has no Anthropic-style API. vLLM and Ollama both have one, so try updating first.
- **Tool calling fails on vLLM:** start it with `--enable-auto-tool-choice` and the `--tool-call-parser` that matches your Qwen version. Also set `--served-model-name` to a name without `/`.
- **Context errors:** set `QWEN_CONTEXT_TOKENS` to the server's real limit. Claude Code needs about 64,000 or more.

Anthropic does not support running Claude Code on other models, so expect some features, such as web search, not to work.
