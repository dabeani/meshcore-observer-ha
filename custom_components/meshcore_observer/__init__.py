"""MeshCore Observer: a repeater with the observer firmware, directly over the local network."""

from __future__ import annotations

from homeassistant.const import CONF_HOST, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import NodeApi
from .const import CONF_KEY, DOMAIN
from .coordinator import NodeCoordinator, NodeEntry
from .panel import async_setup_panel, async_show_panel

PLATFORMS = [Platform.BINARY_SENSOR, Platform.BUTTON, Platform.GEO_LOCATION, Platform.NUMBER, Platform.SELECT, Platform.SENSOR]


CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    await async_setup_panel(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry) -> bool:
    await async_show_panel(hass)             # also when the node does not answer yet
    api = NodeApi(async_get_clientsession(hass), entry.data[CONF_HOST], entry.data[CONF_KEY])
    entry.runtime_data = NodeCoordinator(hass, entry, api)
    await entry.runtime_data.async_config_entry_first_refresh()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: NodeEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
