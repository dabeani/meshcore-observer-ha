"""What all entities of a node have in common."""

from __future__ import annotations

from homeassistant.const import CONF_HOST
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .api import ApiError
from .const import DOMAIN
from .coordinator import NodeCoordinator


class NodeEntity(CoordinatorEntity[NodeCoordinator]):
    _attr_has_entity_name = True

    def __init__(self, coordinator: NodeCoordinator, what: str, which: str = "", label: str | None = None) -> None:
        super().__init__(coordinator)
        node, state = coordinator.config_entry.unique_id, coordinator.state
        self._attr_translation_key = what
        self._attr_unique_id = f"{node}_{what}_{which}" if which else f"{node}_{what}"
        if which:
            self._attr_translation_placeholders = {"which": label or which}
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, node)},
            name=state["name"],
            manufacturer="MeshCore",
            model=state["board"],
            sw_version=state["fw"],
            serial_number=node,
            configuration_url=f"http://{coordinator.config_entry.data[CONF_HOST]}/",
        )

    async def change(self, name: str, value: str = "") -> None:
        """Send one setting to the node and show it at once."""
        try:
            await self.coordinator.api.set(name, value)
        except ApiError as err:
            raise HomeAssistantError(f"Not changed: {err}") from err
        settings = self.coordinator.state.get("settings", {})
        if name in settings:
            settings[name] = value
        self.coordinator.async_update_listeners()
