"""Fetches the node's data: state and counters often, lists and history rarely."""

from __future__ import annotations

import logging
import time
from datetime import datetime, timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from . import model
from .api import ApiError, KeyRejected, NodeApi
from .const import DOMAIN, SCAN_SECONDS, SLOW_SECONDS

_LOGGER = logging.getLogger(__name__)

type NodeEntry = ConfigEntry[NodeCoordinator]


class NodeCoordinator(DataUpdateCoordinator[dict[model.Key, Any]]):
    """data = model.values(); the raw answers are kept next to it."""

    config_entry: NodeEntry

    def __init__(self, hass: HomeAssistant, entry: NodeEntry, api: NodeApi) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=timedelta(seconds=SCAN_SECONDS))
        self.api = api
        self.state: dict[str, Any] = {}
        self.live: dict[str, Any] | None = None
        self.nodes: dict[str, Any] | None = None
        self.history: dict[str, Any] | None = None
        self.started: datetime | None = None
        self._slow_at = 0.0

    async def change(self, name: str, value: str = "") -> None:
        """Send one setting to the node and show it at once."""
        await self.api.set(name, value)
        settings = self.state.get("settings", {})
        if name in settings:
            settings[name] = type(settings[name])(value)
        self.async_update_listeners()

    async def _async_update_data(self) -> dict[model.Key, Any]:
        try:
            self.state = await self.api.get("state")
            if self.state.get("id") != self.config_entry.unique_id:
                raise UpdateFailed("another node answers at this address")
        except KeyRejected as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except ApiError as err:
            raise UpdateFailed(str(err)) from err
        # The statistics are an extra: when one is missing, the rest stays available.
        try:
            self.live = await self.api.get("live", self.live["seq"] if self.live else 0)
            if time.monotonic() >= self._slow_at:
                now = self.live["now"]
                self.history = await self.api.get("history", max(0, now - 3600))
                self.nodes = await self.api.get("nodes")
                self._slow_at = time.monotonic() + SLOW_SECONDS - SCAN_SECONDS / 2
        except KeyRejected as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except (ApiError, KeyError, TypeError) as err:
            _LOGGER.debug("Statistics not updated: %r", err)
        uptime = (self.state.get("stats") or {}).get("uptime_s")
        if uptime is not None:
            started = dt_util.utcnow().replace(microsecond=0) - timedelta(seconds=uptime + self.state.get("age_ms", 0) // 1000)
            if self.started is None or abs((started - self.started).total_seconds()) > 60:
                self.started = started           # otherwise it would jump by a second now and then
        try:
            out = model.values(self.state, self.live, self.history, self.nodes)
        except (KeyError, IndexError, TypeError, ValueError) as err:
            raise UpdateFailed(f"answer not understood: {err!r}") from err
        out[("started", "")] = self.started
        return out
