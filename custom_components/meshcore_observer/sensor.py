"""All sensors. Values come from model.py; names from translations/."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass as Dev
from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.const import (
    DEGREE, LIGHT_LUX, PERCENTAGE, SIGNAL_STRENGTH_DECIBELS_MILLIWATT, EntityCategory,
    UnitOfElectricCurrent, UnitOfElectricPotential, UnitOfEnergy, UnitOfFrequency, UnitOfInformation, UnitOfLength,
    UnitOfPower, UnitOfPressure, UnitOfTemperature, UnitOfTime,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import model
from .const import CONF_ACTIVITY, CONF_NEIGHBOURS
from .coordinator import NodeCoordinator, NodeEntry
from .entity import NodeEntity

PARALLEL_UPDATES = 0

NOW = SensorStateClass.MEASUREMENT
TOTAL = SensorStateClass.TOTAL_INCREASING       # counts up, starts at 0 again after a restart or at midnight UTC
DB = "dB"


@dataclass(frozen=True)
class Kind:
    state: SensorStateClass | None = NOW
    unit: str | None = None                      # None: from the translation, if there is one ("packets")
    dev: Dev | None = None
    digits: int | None = None
    diag: bool = False                           # shown under "Diagnostic"


COUNT = Kind(TOTAL)
SHARE = Kind(unit=PERCENTAGE, digits=1)
PLAIN = Kind()

SENSORS: dict[str, Kind] = {
    # device
    "started": Kind(None, dev=Dev.TIMESTAMP, diag=True),
    "reset": Kind(None, diag=True),
    "battery": Kind(unit=UnitOfElectricPotential.VOLT, dev=Dev.VOLTAGE, digits=2),
    "battery_since": Kind(None, dev=Dev.TIMESTAMP),
    "battery_left": Kind(unit=UnitOfTime.HOURS, dev=Dev.DURATION, digits=1),
    "battery_last": Kind(unit=UnitOfTime.HOURS, dev=Dev.DURATION, digits=1),
    "watchdog": Kind(TOTAL, diag=True),
    "rejected": Kind(TOTAL, diag=True),
    "cpu_temp": Kind(unit=UnitOfTemperature.CELSIUS, dev=Dev.TEMPERATURE, digits=0, diag=True),
    "radio_temp": Kind(unit=UnitOfTemperature.CELSIUS, dev=Dev.TEMPERATURE, digits=1, diag=True),
    "gain_reduced": Kind(unit=PERCENTAGE, digits=2, diag=True),
    "wifi_rssi": Kind(unit=SIGNAL_STRENGTH_DECIBELS_MILLIWATT, dev=Dev.SIGNAL_STRENGTH, diag=True),
    "ip": Kind(None, diag=True),
    "heap_free": Kind(unit=UnitOfInformation.BYTES, dev=Dev.DATA_SIZE, digits=0, diag=True),
    "heap_min": Kind(unit=UnitOfInformation.BYTES, dev=Dev.DATA_SIZE, digits=0, diag=True),
    "heap_max_alloc": Kind(unit=UnitOfInformation.BYTES, dev=Dev.DATA_SIZE, digits=0, diag=True),
    "tx_queue": Kind(diag=True),
    "mqtt_queue": Kind(diag=True),
    "mqtt_ok": Kind(TOTAL, diag=True),
    "mqtt_err": Kind(TOTAL, diag=True),
    "clock_off": Kind(unit=UnitOfTime.SECONDS, diag=True),
    # radio
    "noise": Kind(unit=SIGNAL_STRENGTH_DECIBELS_MILLIWATT, dev=Dev.SIGNAL_STRENGTH),
    "rssi": Kind(unit=SIGNAL_STRENGTH_DECIBELS_MILLIWATT, dev=Dev.SIGNAL_STRENGTH),
    "snr": Kind(unit=DB, digits=1),
    "freq": Kind(None, unit=UnitOfFrequency.MEGAHERTZ, dev=Dev.FREQUENCY, digits=3, diag=True),
    "bw": Kind(None, unit=UnitOfFrequency.KILOHERTZ, dev=Dev.FREQUENCY, digits=2, diag=True),
    "sf": Kind(None, diag=True),
    "cr": Kind(None, diag=True),
    "tx_power": Kind(None, unit=SIGNAL_STRENGTH_DECIBELS_MILLIWATT, diag=True),
    "cad_scans": Kind(TOTAL, diag=True),
    "cad_busy": Kind(unit=PERCENTAGE, digits=1, diag=True),
    "cad_cut": Kind(TOTAL, diag=True),
    "cad_raise": Kind(diag=True),
    # the last hour
    "hour_rx": PLAIN, "hour_tx": PLAIN,
    "hour_tx_air": Kind(unit=PERCENTAGE, digits=2),
    "hour_busy": SHARE,
    "hour_sf_rx": PLAIN,
    "hour_sf_air": SHARE,
    "hour_sf_snr": Kind(unit=DB, digits=1),
    # since the last restart
    "recv": COUNT, "sent": COUNT, "recv_flood": COUNT, "recv_direct": COUNT, "sent_flood": COUNT, "sent_direct": COUNT,
    "rx_err": COUNT, "direct_dups": COUNT, "flood_dups": COUNT,
    "damaged": SHARE,
    "airtime_s": Kind(TOTAL, UnitOfTime.SECONDS, Dev.DURATION, 0),
    "rx_airtime_s": Kind(TOTAL, UnitOfTime.SECONDS, Dev.DURATION, 0),
    # since the statistics began; survives a restart
    "total_rx": COUNT, "total_tx": COUNT, "total_tx_fail": COUNT,
    "total_bytes_tx": Kind(TOTAL, UnitOfInformation.BYTES, Dev.DATA_SIZE, 0),
    "duplicates": SHARE,
    "busiest_hour": Kind(None),
    "floods": COUNT,
    "crossed": SHARE,
    "bridge": Kind(None),
    "sf_rx": COUNT, "sf_tx": COUNT, "sf_dup": COUNT, "sf_flood": COUNT,
    "sf_bytes": Kind(TOTAL, UnitOfInformation.BYTES, Dev.DATA_SIZE, 0),
    "sf_air": Kind(TOTAL, UnitOfTime.SECONDS, Dev.DURATION, 0),
    "sf_hops": Kind(None),
    "sf_last": Kind(None, dev=Dev.TIMESTAMP),
    "sf_snr": Kind(unit=DB, digits=1),
    "sf_strong": Kind(None, unit=DB, digits=1),
    "sf_weak": Kind(None, unit=DB, digits=1),
    **{f"type_{n}": COUNT for n in model.PACKET_TYPES if n},
    # repeating, since the last change of a radio setting
    "rep_total": COUNT, "rep_first": SHARE, "rep_picked": SHARE,
    "rep_wait": Kind(unit=UnitOfTime.SECONDS, dev=Dev.DURATION, digits=2),
    "own_picked": SHARE,
    **{f"fate_{n}": COUNT for n in model.FATES},
    # nodes
    "neighbours": PLAIN, "nodes": PLAIN, "nodes_day": PLAIN, "nodes_new": PLAIN, "nodes_direct": PLAIN, "relays_day": PLAIN,
    **{f"nodes_{n}": PLAIN for n in model.NODE_TYPES.values()},
    "nodes_clock": PLAIN,
    "node_newest": Kind(None), "node_latest": Kind(None),
    "neighbour_snr": Kind(unit=DB, digits=1),
    # sensors connected to the node
    "ext_temperature": Kind(unit=UnitOfTemperature.CELSIUS, dev=Dev.TEMPERATURE, digits=1),
    "ext_humidity": Kind(unit=PERCENTAGE, dev=Dev.HUMIDITY, digits=1),
    "ext_pressure": Kind(unit=UnitOfPressure.HPA, dev=Dev.ATMOSPHERIC_PRESSURE, digits=1),
    "ext_voltage": Kind(unit=UnitOfElectricPotential.VOLT, dev=Dev.VOLTAGE, digits=2),
    "ext_current": Kind(unit=UnitOfElectricCurrent.AMPERE, dev=Dev.CURRENT, digits=3),
    "ext_power": Kind(unit=UnitOfPower.WATT, dev=Dev.POWER),
    "ext_energy": Kind(TOTAL, UnitOfEnergy.KILO_WATT_HOUR, Dev.ENERGY, 3),
    "ext_light": Kind(unit=LIGHT_LUX, dev=Dev.ILLUMINANCE),
    "ext_concentration": Kind(unit="ppm"),
    "ext_distance": Kind(unit=UnitOfLength.METERS, dev=Dev.DISTANCE, digits=2),
    "ext_altitude": Kind(unit=UnitOfLength.METERS, dev=Dev.DISTANCE),
    "ext_direction": Kind(unit=DEGREE),
    "ext_percentage": Kind(unit=PERCENTAGE),
    "ext_frequency": Kind(unit=UnitOfFrequency.HERTZ, dev=Dev.FREQUENCY),
    **{f"ext_{n}": PLAIN for n in ("analog", "analog_out", "generic", "input", "output", "presence")},
}


# They change with nearly every packet and have no unit, so Home Assistant writes each change
# into its activity list. Only created when the option is on.
CHATTY = {"sf_last", "node_latest"}


async def async_setup_entry(hass: HomeAssistant, entry: NodeEntry, add: AddConfigEntryEntitiesCallback) -> None:
    coordinator, known = entry.runtime_data, set()
    left_out = set() if entry.options.get(CONF_ACTIVITY, False) else set(CHATTY)
    if not entry.options.get(CONF_NEIGHBOURS, True):
        left_out.add("neighbour_snr")
    registry, gone = er.async_get(hass), tuple(f"{entry.unique_id}_{what}" for what in left_out)
    for old in er.async_entries_for_config_entry(registry, entry.entry_id):
        if old.domain == "sensor" and old.unique_id.startswith(gone):
            registry.async_remove(old.entity_id)        # created earlier, with the option on

    @callback
    def add_new() -> None:
        """Also later on: a new SF, a newly heard neighbour, a sensor that was plugged in."""
        fresh = [k for k in coordinator.data if k not in known and k[0] not in left_out and k[0] in SENSORS]
        known.update(fresh)
        add([Neighbour(coordinator, k) if k[0] == "neighbour_snr" else NodeSensor(coordinator, k) for k in fresh])

    add_new()
    entry.async_on_unload(coordinator.async_add_listener(add_new))


class NodeSensor(NodeEntity, SensorEntity):
    def __init__(self, coordinator: NodeCoordinator, key: model.Key, label: str | None = None) -> None:
        super().__init__(coordinator, *key, label)
        kind = SENSORS[key[0]]
        self._key = key
        self._attr_state_class = kind.state
        self._attr_device_class = kind.dev
        if kind.unit:
            self._attr_native_unit_of_measurement = kind.unit
        self._attr_suggested_display_precision = kind.digits
        if kind.diag:
            self._attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def available(self) -> bool:
        return super().available and self._key in self.coordinator.data

    @property
    def native_value(self) -> Any:
        return self.coordinator.data.get(self._key)


class Neighbour(NodeSensor):
    """Signal of a fixed node heard without a relay. Unavailable after a day of silence."""

    def __init__(self, coordinator: NodeCoordinator, key: model.Key) -> None:
        super().__init__(coordinator, key, model.node_name(model.neighbours(coordinator.nodes)[key[1]]))

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        n = model.neighbours(self.coordinator.nodes).get(self._key[1])
        if not n:
            return None
        return {"node_id": n["k"], "type": model.NODE_TYPES.get(n["t"]), "rssi": n.get("rssi"), "best_snr": n.get("best"),
                "last_heard": model._time(n["ld"]), "adverts": n["c"]}
