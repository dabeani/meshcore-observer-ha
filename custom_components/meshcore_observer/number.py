"""Brightness of the screen."""

from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import PERCENTAGE, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import NodeEntry
from .entity import NodeEntity

PARALLEL_UPDATES = 1


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    add([Brightness(entry.runtime_data, "display_brightness")])


class Brightness(NodeEntity, NumberEntity):
    _attr_entity_category = EntityCategory.CONFIG
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_native_min_value = 1
    _attr_native_max_value = 100
    _attr_native_step = 1
    _attr_mode = NumberMode.SLIDER

    @property
    def native_value(self) -> float | None:
        value = self.coordinator.state["settings"].get("display.brightness")
        return None if value is None else float(value)

    async def async_set_native_value(self, value: float) -> None:
        await self.change("display.brightness", str(int(value)))
