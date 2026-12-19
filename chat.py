"""Chat with Qwen in the terminal. Run: uv run chat.py"""
from openai import OpenAIError

import qwen


def main() -> None:
    client, model = qwen.client(), qwen.model()
    system = {"role": "system", "content": "You are a helpful assistant."}
    messages = []
    print(f"Chatting with {model}. Type 'exit' to stop.")
    while True:
        try:
            text = input("\nYou: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            return
        if text.lower() in {"exit", "quit"}:
            return
        if not text:
            continue
        messages.append({"role": "user", "content": text})
        print("Qwen: ", end="", flush=True)
        try:
            # Not streamed: some gateways in front of Qwen do not support stream=True.
            # Only recent messages are sent, so long chats fit a small (8,192 token) context window.
            response = client.chat.completions.create(
                model=model, messages=[system, *messages[-9:]], max_tokens=1000)
            reply = response.choices[0].message.content or ""
            print(reply)
        except OpenAIError as error:
            print(f"\nRequest failed: {error}")
            messages.pop()
            continue
        messages.append({"role": "assistant", "content": reply})


if __name__ == "__main__":
    main()
