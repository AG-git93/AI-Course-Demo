# AI Course Demo: connect to a Qwen API

Connect to a self-hosted Qwen model from your terminal, then from Python. You need the **server address** and **API key** shared with you. Commands are for Mac and Linux. On Windows, use WSL.

```
AI-Course-Demo/
├── .env.example    template for your settings
├── .env            your settings and key (you create this; Git ignores it)
├── qwen.py         the shared connection to Qwen
├── check.py        tests the connection
├── chat.py         a simple terminal chat
├── claude-qwen     optional: runs Claude Code on Qwen
└── pyproject.toml  the Python packages needed
```

## Step 1: Get the code

```bash
git clone https://github.com/biplob819/AI-Course-Demo.git
cd AI-Course-Demo
```

## Step 2: Add your settings

```bash
cp .env.example .env
nano .env
```

Fill in `QWEN_BASE_URL` and `QWEN_API_KEY`, with no spaces around `=`. The address stops **before** `/chat/completions`, for example `http://SERVER_IP:443/api1`. In nano, press Ctrl+O then Enter to save, and Ctrl+X to exit.

## Step 3: Call Qwen without any code

Load your settings into this terminal window, then send a question:

```bash
set -a; source .env; set +a

curl -sS --max-time 60 "$QWEN_BASE_URL/chat/completions" \
  -H "Authorization: Bearer $QWEN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"'"$QWEN_MODEL"'","messages":[{"role":"user","content":"Explain what a GPU does in simple terms"}],"max_tokens":200,"temperature":0.7}'
```

You should get JSON back. The answer is in `choices` → `message` → `content`. To see only the answer, install [jq](https://jqlang.org) and add `| jq -r '.choices[0].message.content'` to the end.

## Step 4: Call Qwen from Python

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), which installs the Python packages for you. Then run:

```bash
uv run check.py
uv run chat.py
```

`check.py` should end with `Demo app: ready`. In the chat, type `exit` to stop.

## Step 5: Use Qwen in your own code

Create a file such as `my_app.py` in this folder and run it with `uv run my_app.py`:

```python
import qwen

reply = qwen.client().chat.completions.create(
    model=qwen.model(),
    messages=[{"role": "user", "content": "Give me three names for a coffee shop"}],
    max_tokens=200,
)
print(reply.choices[0].message.content)
```

## If something goes wrong

| What you see | What to do |
|---|---|
| `401` or `403` | Check `QWEN_API_KEY` for a typo or extra space. |
| `404` or `Not Found` | Check that `QWEN_BASE_URL` includes the path, such as `/api1`, and not `/chat/completions`. |
| Timeout or connection refused | The server may be off, or your network may be blocking it. |
| `Upstream failure` | The gateway may not support `stream=True`. Leave it out. |
| You changed `.env` but curl uses the old value | Run `set -a; source .env; set +a` again. |

## Keep your key safe

Never commit `.env` or paste your key into code, chat or screenshots. If the address starts with `http://`, traffic is not encrypted, so do not send private data.

## Optional: Claude Code on Qwen

`./claude-qwen` runs Claude Code on your server, but only if the server has the Anthropic-style `/v1/messages` API with tool calling, and a context window of about 64,000 tokens or more. `check.py` tells you whether the API is there. Anthropic does not support running Claude Code on other models.
