"""OpenAI Fast mode (OPENAI_SERVICE_TIER=fast): asked for on chat calls, dropped safely if OpenAI turns it down."""
import asyncio
import json

import httpx
import pytest
from pydantic import BaseModel

from backend import provider
from backend.gap import vision
from backend.lessons.writer import ModelLessonAdapter
from backend.provider import ExtractionError

REAL_CLIENT = httpx.AsyncClient


class Answer(BaseModel):
    number: str


def reply(content, tier=None):
    body = {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps(content), "refusal": None}}]}
    if tier:
        body["service_tier"] = tier
    return httpx.Response(200, json=body)


@pytest.fixture
def openai(monkeypatch):
    """OpenAI settings with a stand-in server that records every request body."""
    monkeypatch.setenv("SIDEKICK_MODEL_PROVIDER", "openai")
    monkeypatch.setenv("VISION_API_KEY", "test-secret")
    monkeypatch.setenv("VISION_MODEL", "gpt-6.1-terra")
    monkeypatch.setenv("VISION_BASE_URL", "https://vision.example.test/v1")
    monkeypatch.delenv("OPENAI_SERVICE_TIER", raising=False)
    monkeypatch.setattr(provider, "_tier_refused", "")
    seen, answers = [], []

    def handler(request):
        seen.append(json.loads(request.content))
        return answers.pop(0) if answers else reply({"number": "47"}, tier=seen[-1].get("service_tier") or "default")
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: REAL_CLIENT(transport=httpx.MockTransport(handler), **kwargs))
    return seen, answers


def ask():
    return asyncio.run(vision.structured_call(Answer, task="check", system="s", user="u"))


def test_fast_mode_is_asked_for_only_when_it_is_switched_on(openai, monkeypatch):
    seen, _ = openai
    assert ask().number == "47" and "service_tier" not in seen[-1]
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "fast")
    assert ask().number == "47" and seen[-1]["service_tier"] == "fast"
    assert "openai_tier=fast" in provider.describe()
    # Anything else in the setting means the standard speed.
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "turbo")
    ask()
    assert "service_tier" not in seen[-1] and "openai_tier" not in provider.describe()


def test_fast_mode_turned_down_is_asked_again_at_standard_speed_and_not_asked_for_again(openai, monkeypatch, capsys):
    seen, answers = openai
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "fast")
    answers.append(httpx.Response(400, json={"error": {"message": "service_tier 'fast' is not supported for this model", "param": "service_tier"}}))
    assert ask().number == "47"
    assert seen[0]["service_tier"] == "fast" and "service_tier" not in seen[1] and len(seen) == 2
    ask()
    assert "service_tier" not in seen[2] and len(seen) == 3
    out = capsys.readouterr().out
    assert out.count("openai fast mode turned down (status 400)") == 1
    assert "openai_tier=fast (turned down: status 400)" in provider.describe()


def test_an_error_that_is_not_about_fast_mode_still_fails_the_call(openai, monkeypatch):
    seen, answers = openai
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "fast")
    answers.append(httpx.Response(400, json={"error": {"message": "image too large", "param": "messages"}}))
    with pytest.raises(ExtractionError) as caught:
        ask()
    assert caught.value.code == "provider_unavailable" and len(seen) == 1 and provider.service_tier() == "fast"
    async def at_once(seconds):
        return None
    monkeypatch.setattr("backend.gap.vision.asyncio.sleep", at_once)
    answers.extend(httpx.Response(429, json={"error": {"message": "rate limit"}}) for _ in range(3))
    with pytest.raises(ExtractionError):
        ask()
    assert len(seen) == 4
    assert provider.service_tier() == "fast"


def test_the_lesson_writer_asks_for_fast_mode_and_falls_back_the_same_way(openai, monkeypatch):
    seen, answers = openai
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "fast")
    writer = ModelLessonAdapter()
    assert asyncio.run(writer._json("s", {"brief": 1})) == {"number": "47"} and seen[-1]["service_tier"] == "fast"
    answers.append(httpx.Response(400, json={"error": {"message": "Unsupported value for service_tier", "param": "service_tier"}}))
    assert asyncio.run(writer._json("s", {"brief": 2})) == {"number": "47"}
    assert seen[-2]["service_tier"] == "fast" and "service_tier" not in seen[-1]


def test_the_startup_check_says_which_tier_openai_used(openai, monkeypatch, capsys):
    seen, answers = openai
    asyncio.run(vision.tier_check())
    assert seen == [] and capsys.readouterr().out == ""   # off: no call at all
    monkeypatch.setenv("OPENAI_SERVICE_TIER", "fast")
    asyncio.run(vision.tier_check())
    out = capsys.readouterr().out
    body = seen[-1]
    assert body["service_tier"] == "fast" and body["messages"][1]["content"][1]["image_url"]["url"].startswith("data:image/png;base64,")
    assert body["response_format"]["json_schema"]["strict"] is True
    assert "openai check ok model=gpt-6.1-terra tier_asked=fast tier_used=fast seconds=" in out and "test-secret" not in out
    answers.append(httpx.Response(400, json={"error": {"message": "service_tier not available", "param": "service_tier"}}))
    asyncio.run(vision.tier_check())
    assert "openai fast mode turned down (status 400)" in capsys.readouterr().out and provider.service_tier() is None
