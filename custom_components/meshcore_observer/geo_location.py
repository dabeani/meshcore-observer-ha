"""Optional: the nodes heard in the last 24 hours on Home Assistant's map."""

from __future__ import annotations

from typing import Any

from homeassistant.components.geo_location import GeolocationEvent
from homeassistant.const import UnitOfLength
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util.location import distance

from . import model
from .const import CONF_MAP, DOMAIN
from .coordinator import NodeCoordinator, NodeEntry

PARALLEL_UPDATES = 0


def _placed(coordinator: NodeCoordinator) -> dict[str, dict[str, Any]]:
    j = coordinator.nodes
    return {n["k"]: n for n in j["nodes"] if "lat" in n and n["l"] > j["now"] - model.DAY} if j else {}


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    if not entry.options.get(CONF_MAP, False):
        return
    coordinator, shown = entry.runtime_data, {}

    @callback
    def update() -> None:
        placed = _placed(coordinator)
        for key in [k for k in shown if k not in placed]:
            hass.async_create_task(shown.pop(key).async_remove(force_remove=True))
        fresh = {k: MapNode(coordinator, k) for k in placed if k not in shown}
        shown.update(fresh)
        add(fresh.values())

    update()
    entry.async_on_unload(coordinator.async_add_listener(update))


class MapNode(CoordinatorEntity[NodeCoordinator], GeolocationEvent):
    """Without a unique ID: these come and go and are not kept in the registry."""

    _attr_source = DOMAIN
    _attr_unit_of_measurement = UnitOfLength.KILOMETERS
    _attr_icon = "mdi:radio-tower"

    def __init__(self, coordinator: NodeCoordinator, key: str) -> None:
        super().__init__(coordinator)
        self._id = key
        self._read(_placed(coordinator)[key])

    def _read(self, n: dict[str, Any]) -> None:
        home = self.coordinator.hass.config
        self._attr_name = model.node_name(n)
        self._attr_latitude, self._attr_longitude = n["lat"], n["lon"]
        metres = distance(home.latitude, home.longitude, n["lat"], n["lon"])
        self._attr_distance = None if metres is None else round(metres / 1000, 1)
        self._attr_extra_state_attributes = {"node_id": n["k"], "type": model.NODE_TYPES.get(n["t"]), "relays": n["h"],
                                             "last_heard": model._time(n["l"])}

    @callback
    def _handle_coordinator_update(self) -> None:
        n = _placed(self.coordinator).get(self._id)
        if n:
            self._read(n)
            super()._handle_coordinator_update()
