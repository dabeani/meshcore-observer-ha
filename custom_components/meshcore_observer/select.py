"""What the blue LED shows, and when the screen is on."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import NodeCoordinator, NodeEntry
from .entity import NodeEntity

PARALLEL_UPDATES = 1

# translation key: (name on the node, options). Same words as in src/helpers/HomeSettings.h.
SELECTS = {
    "led": ("led", ["off", "tx", "rx", "activity", "heartbeat", "problem"]),
    "led_flash": ("led.flash", ["normal", "short"]),
    "display_mode": ("display.mode", ["auto", "on", "off"]),
}


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    has_led = entry.runtime_data.state["settings"]["has_led"]
    add(Choice(entry.runtime_data, key) for key in SELECTS if has_led or not key.startswith("led"))


class Choice(NodeEntity, SelectEntity):
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: NodeCoordinator, key: str) -> None:
        super().__init__(coordinator, key)
        self._name, self._attr_options = SELECTS[key]

    @property
    def current_option(self) -> str | None:
        return self.coordinator.state["settings"].get(self._name)

    async def async_select_option(self, option: str) -> None:
        await self.change(self._name, option)
