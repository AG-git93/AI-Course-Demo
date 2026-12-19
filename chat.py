"""Chat with Qwen in the terminal. Run: uv run chat.py"""
from openai import OpenAIError

import qwen


def main() -> None:
    client, model = qwen.client(), qwen.model()
    messages = [{"role": "system", "content": "You are a helpful assistant."}]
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
        reply = ""
        try:
            stream = client.chat.completions.create(model=model, messages=messages, stream=True)
            for chunk in stream:
                piece = chunk.choices[0].delta.content if chunk.choices else None
                if piece:
                    reply += piece
                    print(piece, end="", flush=True)
            print()
        except OpenAIError as error:
            print(f"\nRequest failed: {error}")
            messages.pop()
            continue
        messages.append({"role": "assistant", "content": reply})


if __name__ == "__main__":
    main()
