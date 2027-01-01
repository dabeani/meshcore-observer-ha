"""Access to /api/home of the node (src/helpers/esp32/HomeService.cpp)."""

from __future__ import annotations

import asyncio
import json
from typing import Any

import aiohttp

TIMEOUT = aiohttp.ClientTimeout(total=20)


class ApiError(Exception):
    """The node did not answer, or not as expected."""


class KeyRejected(ApiError):
    """The key is wrong, or access is switched off on the node."""


def clean_host(text: str) -> str:
    """Host as typed by the user, also a pasted web address, as host[:port]."""
    text = text.strip()
    for scheme in ("http://", "https://"):
        if text.lower().startswith(scheme):
            text = text[len(scheme):]
    return text.split("/")[0]


class NodeApi:
    """One node. Requests go out one after the other: its web server has little room."""

    def __init__(self, session: aiohttp.ClientSession, host: str, key: str) -> None:
        self._session = session
        self._one = asyncio.Lock()
        self._url = f"http://{host}/api/home"
        self._headers = {"Authorization": f"Bearer {key.strip()}"}

    async def _request(self, method: str, params: dict[str, str]) -> dict[str, Any]:
        try:
            async with self._one, self._session.request(
                method, self._url, params=params, headers=self._headers, timeout=TIMEOUT, allow_redirects=False
            ) as res:
                body = await res.read()
                if res.status in (401, 403):
                    raise KeyRejected("key rejected")
                if res.status != 200:
                    raise ApiError(f"status {res.status}")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ApiError(str(err) or type(err).__name__) from err
        try:
            # Node names arrive by radio and may be cut in the middle of a character.
            data = json.loads(body.decode("utf-8", "replace"), strict=False)
        except ValueError as err:
            raise ApiError("incomplete answer") from err
        if not isinstance(data, dict):
            raise ApiError("unexpected answer")
        return data

    async def get(self, part: str, since: int = 0, bands: bool = False) -> dict[str, Any]:
        """One of the parts state, live, nodes, history, flows. bands: the panel's Radio view is open,
        so the node also measures the noise on its radio's second band."""
        params = {"part": part}
        if since:
            params["since"] = str(since)
        if bands:
            params["bands"] = "1"
        return await self._request("GET", params)

    async def set(self, name: str, value: str = "") -> None:
        """Change one setting, or name="identify"."""
        await self._request("POST", {"set": name, "value": value})
