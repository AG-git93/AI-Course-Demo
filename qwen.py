"""Shared connection to the self-hosted Qwen server. Import this from your app."""
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(Path(__file__).with_name(".env"))


def setting(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        sys.exit(f"{name} is empty. Fill it in in the .env file.")
    return value


def base_url() -> str:
    """API address without a trailing slash. /chat/completions is added to this."""
    return setting("QWEN_BASE_URL").rstrip("/")


def client() -> OpenAI:
    return OpenAI(base_url=base_url(), api_key=setting("QWEN_API_KEY"))


def model() -> str:
    return setting("QWEN_MODEL")
