"""The page in the sidebar, and the commands with which it gets its data.

frontend/panel.js runs in Home Assistant. It shows frontend/view.html in a sandboxed frame,
which runs the repeater's own Statistics page (statistics.js, a copy of webui/statistics.js).
Names in there come from strangers by radio: the sandbox keeps them away from the login.

Who may see a repeater there is an option of the repeater. The commands check it, so hiding the
entry in the sidebar is only a convenience.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.auth.models import User
from homeassistant.components.websocket_api.connection import current_connection
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .api import ApiError
from .const import CONF_PAGE_ALL, CONF_PAGE_USERS, DOMAIN
from .coordinator import NodeCoordinator

FILES = f"/{DOMAIN}_files"
PATH = "meshcore-observer"


def may_see(user: User, entry: ConfigEntry) -> bool:
    return user.is_admin or entry.options.get(CONF_PAGE_ALL, True) or user.id in entry.options.get(CONF_PAGE_USERS, [])


class _Panel(frontend.Panel):
    """Home Assistant only knows pages for everyone or for administrators, and asks for each
    connection. This page answers "administrators only" to everyone who may see no repeater."""

    hass: HomeAssistant

    @property
    def require_admin(self) -> bool:
        connection = current_connection.get()
        return connection is not None and not any(may_see(connection.user, e) for e in self.hass.config_entries.async_entries(DOMAIN))


async def async_setup_panel(hass: HomeAssistant) -> None:
    """Once per start of Home Assistant."""
    await hass.http.async_register_static_paths([StaticPathConfig(FILES, str(Path(__file__).parent / "frontend"), True)])
    for command in (ws_nodes, ws_get, ws_set):
        websocket_api.async_register_command(hass, command)


async def async_show_panel(hass: HomeAssistant) -> None:
    if frontend.async_panel_exists(hass, PATH):
        hass.bus.async_fire(frontend.EVENT_PANELS_UPDATED)      # the options may have changed: open browsers ask again
        return
    version = (await async_get_integration(hass, DOMAIN)).version
    await panel_custom.async_register_panel(
        hass, PATH, "meshcore-observer-panel", sidebar_title="MeshCore", sidebar_icon="mdi:radio-tower",
        module_url=f"{FILES}/panel.js?v={version}", config={"files": FILES, "version": str(version)})
    panel = hass.data[frontend.DATA_PANELS][PATH]
    panel.hass = hass
    panel.__class__ = _Panel


def _coordinator(hass: HomeAssistant, entry_id: str) -> NodeCoordinator | None:
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        return None
    return entry.runtime_data


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/nodes"})
@callback
def ws_nodes(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The repeaters this user may see, with the last known state of each."""
    out = []
    for entry in hass.config_entries.async_entries(DOMAIN):
        if not may_see(connection.user, entry):
            continue
        c = _coordinator(hass, entry.entry_id)
        out.append({"entry_id": entry.entry_id, "title": entry.title, "host": entry.data["host"],
                    "online": bool(c and c.last_update_success), "state": c.state if c else None})
    connection.send_result(msg["id"], out)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/get", vol.Required("entry_id"): str,
    vol.Required("part"): vol.In(["live", "nodes", "history", "flows"]), vol.Optional("since", default=0): vol.All(int, vol.Range(min=0)),
    vol.Optional("bands", default=False): bool,
})
@websocket_api.async_response
async def ws_get(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """One part of the statistics, straight from the repeater."""
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN or not may_see(connection.user, entry):
        connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "no access to this repeater")
        return
    c = _coordinator(hass, msg["entry_id"])
    try:
        if c is None:
            raise ApiError("not connected")
        connection.send_result(msg["id"], await c.api.get(msg["part"], msg["since"], msg["bands"]))
    except ApiError as err:
        connection.send_error(msg["id"], "unavailable", str(err))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/set", vol.Required("entry_id"): str,
    vol.Required("name"): vol.In(["led", "led.flash", "display.mode", "display.brightness", "identify"]), vol.Optional("value", default=""): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Light and screen, the same as the entities."""
    c = _coordinator(hass, msg["entry_id"])
    try:
        if c is None:
            raise ApiError("not connected")
        await c.change(msg["name"], msg["value"])
        connection.send_result(msg["id"])
    except ApiError as err:
        connection.send_error(msg["id"], "unavailable", str(err))
