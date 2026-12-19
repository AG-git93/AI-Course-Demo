"""Check what the Qwen server supports. Run: uv run check.py"""
import os
import sys
from urllib.parse import urlparse

import httpx

import qwen

url, key = qwen.server_url(), qwen.setting("QWEN_API_KEY")
http = httpx.Client(headers={"Authorization": f"Bearer {key}"}, timeout=120)
parsed = urlparse(url)
if parsed.scheme == "http" and parsed.hostname not in {"localhost", "127.0.0.1"}:
    print("NOTE  Plain http: your key and prompts are not encrypted. Fine on a private network or VPN only.")


def call(label: str, method: str, path: str, body: dict | None = None) -> dict | None:
    try:
        response = http.request(method, url + path, json=body)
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


models = call("Server reachable, key accepted (/v1/models)", "GET", "/v1/models")
if models:
    for item in models.get("data", []):
        limit = item.get("max_model_len")
        print(f"        model: {item.get('id')}" + (f"  (context {limit})" if limit else ""))
name = os.getenv("QWEN_MODEL", "").strip()
if not name:
    sys.exit("Set QWEN_MODEL in .env to one of the names above, then run this again.")

question = [{"role": "user", "content": "What is the weather in Delhi? Use the tool."}]
schema = {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}
app_ok = call("Demo app (/v1/chat/completions)", "POST", "/v1/chat/completions",
              {"model": name, "messages": [{"role": "user", "content": "Say hello."}], "max_tokens": 512})
reply = call("Claude Code (/v1/messages)", "POST", "/v1/messages",
             {"model": name, "messages": question, "max_tokens": 2048,
              "tools": [{"name": "get_weather", "description": "Get the weather", "input_schema": schema}]})
tools_ok = bool(reply) and any(b.get("type") == "tool_use" for b in reply.get("content") or [])
if reply:
    print("OK    Tool calling" if tools_ok else
          "FAIL  Tool calling: the model answered without using the tool. Claude Code cannot edit files or run commands without this.")
print(f"\nDemo app: {'ready' if app_ok else 'not ready'}.  Claude Code: {'ready' if tools_ok else 'not ready'}.")
sys.exit(0 if app_ok and tools_ok else 1)
