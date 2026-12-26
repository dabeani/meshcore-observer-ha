"""Makes the LED flash for ten seconds, to find the node."""

from __future__ import annotations

from homeassistant.components.button import ButtonDeviceClass, ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import NodeEntry
from .entity import NodeEntity

PARALLEL_UPDATES = 1


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    if entry.runtime_data.state["settings"]["has_led"]:
        add([Identify(entry.runtime_data, "identify")])


class Identify(NodeEntity, ButtonEntity):
    _attr_device_class = ButtonDeviceClass.IDENTIFY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    async def async_press(self) -> None:
        await self.change("identify")
