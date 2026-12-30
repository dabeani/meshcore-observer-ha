"""Yes/no values: MQTT connections, radio errors, switches of the node."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import BUSY_LIMIT, CONF_BUSY_LIMIT, CONF_NOISE_LIMIT, NOISE_LIMIT
from .coordinator import NodeCoordinator, NodeEntry
from .entity import NodeEntity
from .model import ERRORS

PARALLEL_UPDATES = 0


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    coordinator, known = entry.runtime_data, set()
    add([Flag(coordinator, "repeat"), Flag(coordinator, "cad"), Errors(coordinator),
         Limit(coordinator, "channel_full", "hour_busy", entry.options.get(CONF_BUSY_LIMIT, BUSY_LIMIT)),
         Limit(coordinator, "noise_high", "noise", entry.options.get(CONF_NOISE_LIMIT, NOISE_LIMIT))])
    battery = False

    @callback
    def add_new() -> None:
        fresh = [s for s in _slots(coordinator) if s not in known]
        known.update(fresh)
        add([Broker(coordinator, n) for n in fresh])
        nonlocal battery
        if not battery and ("on_battery", "") in coordinator.data:     # a node with a battery and firmware that notes its runs
            battery = True
            add([OnBattery(coordinator)])

    add_new()
    entry.async_on_unload(coordinator.async_add_listener(add_new))


def _slots(coordinator: NodeCoordinator) -> dict[int, dict[str, Any]]:
    return {s["n"]: s for s in (coordinator.state.get("stats") or {}).get("slots", [])}


class Flag(NodeEntity, BinarySensorEntity):
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def is_on(self) -> bool:
        return bool(self.coordinator.state.get(self.translation_key))


class Limit(NodeEntity, BinarySensorEntity):
    """On while a value is at or above the limit from the settings. For automations and notifications."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, coordinator: NodeCoordinator, what: str, value: str, limit: float) -> None:
        super().__init__(coordinator, what)
        self._value, self._limit = (value, ""), limit

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.data.get(self._value) is not None

    @property
    def is_on(self) -> bool | None:
        value = self.coordinator.data.get(self._value)
        return None if value is None else value >= self._limit

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"limit": self._limit, "value": self.coordinator.data.get(self._value)}


class OnBattery(NodeEntity, BinarySensorEntity):
    """On while the node runs without its charger."""

    def __init__(self, coordinator: NodeCoordinator) -> None:
        super().__init__(coordinator, "on_battery")

    @property
    def available(self) -> bool:
        return super().available and ("on_battery", "") in self.coordinator.data

    @property
    def is_on(self) -> bool | None:
        return self.coordinator.data.get(("on_battery", ""))


class Errors(NodeEntity, BinarySensorEntity):
    """On after a radio error; the node remembers it until its next restart."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: NodeCoordinator) -> None:
        super().__init__(coordinator, "radio_error")

    @property
    def is_on(self) -> bool:
        return bool(self.coordinator.state.get("errors"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        flags = self.coordinator.state.get("errors", 0)
        return {name: bool(flags & (1 << bit)) for bit, name in ERRORS.items()}


class Broker(NodeEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: NodeCoordinator, slot: int) -> None:
        super().__init__(coordinator, "mqtt", str(slot))
        self._slot = slot

    @property
    def available(self) -> bool:
        return super().available and self._slot in _slots(self.coordinator)

    @property
    def is_on(self) -> bool | None:
        slot = _slots(self.coordinator).get(self._slot)
        return slot["state"] == "ok" if slot else None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        slot = _slots(self.coordinator).get(self._slot)
        return {"server": slot["name"], "status": slot["state"]} if slot else None
