"""Check what the Qwen server supports. Run: uv run check.py"""
import sys
from urllib.parse import urlparse

import httpx

import qwen

url, key, name = qwen.base_url(), qwen.setting("QWEN_API_KEY"), qwen.model()
http = httpx.Client(headers={"Authorization": f"Bearer {key}"}, timeout=120)
parsed = urlparse(url)
if parsed.scheme == "http" and parsed.hostname not in {"localhost", "127.0.0.1"}:
    print("NOTE  Plain http: your key and prompts are not encrypted. Do not send private data.")


def call(label: str, address: str, body: dict) -> dict | None:
    try:
        response = http.post(address, json={"model": name, **body})
        response.raise_for_status()
        data = response.json()
    except httpx.HTTPStatusError as error:
        print(f"FAIL  {label}: HTTP {error.response.status_code} {error.response.text[:300]}")
    except (httpx.HTTPError, ValueError) as error:
        print(f"FAIL  {label}: {error}")
    else:
        print(f"OK    {label}")
        return data
    return None


weather = [{"role": "user", "content": "What is the weather in Delhi? Use the tool."}]
schema = {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}

chat = call("Chat", f"{url}/chat/completions",
            {"messages": [{"role": "user", "content": "Say hello in five words."}], "max_tokens": 50})
if chat:
    print(f"        Qwen said: {chat['choices'][0]['message']['content']}")

tools = call("Tool request accepted", f"{url}/chat/completions",
             {"messages": weather, "max_tokens": 200, "tools": [
                 {"type": "function", "function": {"name": "get_weather", "parameters": schema}}]})
if tools:
    used = bool(tools["choices"][0]["message"].get("tool_calls"))
    print("OK    Model called the tool" if used else "NOTE  Model answered without calling the tool")

# Claude Code adds /v1/messages to the address, so test exactly what claude-qwen would use.
messages = call("Claude Code API (optional)", f"{url.removesuffix('/v1')}/v1/messages",
                {"messages": weather, "max_tokens": 200, "tools": [{"name": "get_weather", "input_schema": schema}]})
claude_ok = bool(messages) and any(b.get("type") == "tool_use" for b in messages.get("content") or [])

print(f"\nDemo app: {'ready' if chat else 'not ready'}.  Claude Code: {'ready' if claude_ok else 'not supported by this server'}.")
sys.exit(0 if chat else 1)
