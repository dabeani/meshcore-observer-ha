"""Turns the node's raw data into sensor values. No Home Assistant in here.

values() returns {(what, which): value}. `what` is the entry in sensor.py's SENSORS and
in the translations; `which` tells several of a kind apart: an SF, an MQTT server, a
neighbour's key, a sensor channel, or "" when there is only one.
Field order of the lists: see src/helpers/NodeStatistics.h.
"""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

Key = tuple[str, str]
DAY = 86400

NODE_TYPES = {1: "companion", 2: "repeater", 3: "room", 4: "sensor"}
PACKET_TYPES = ["request", "response", "text", "ack", "advert", "group_text", "group_data", "anon_request",
                "path", "trace", "multipart", "control", None, None, None, "custom"]
FATES = ["repeated", "repeat_off", "max_hops", "unscoped", "max_advert", "region", "loop", "unknown_sf"]
ERRORS = {0: "queue_full", 1: "channel_busy", 2: "receiver_start", 4: "radio_watchdog"}

# CayenneLPP type: (what, bytes, divisor, signed)
LPP = {0: ("ext_input", 1, 1, False), 1: ("ext_output", 1, 1, False), 2: ("ext_analog", 2, 100, True), 3: ("ext_analog_out", 2, 100, True),
       100: ("ext_generic", 4, 1, False), 101: ("ext_light", 2, 1, False), 102: ("ext_presence", 1, 1, False),
       103: ("ext_temperature", 2, 10, True), 104: ("ext_humidity", 1, 2, False), 115: ("ext_pressure", 2, 10, False),
       116: ("ext_voltage", 2, 100, False), 117: ("ext_current", 2, 1000, True), 118: ("ext_frequency", 4, 1, False),
       120: ("ext_percentage", 1, 1, False), 121: ("ext_altitude", 2, 1, True), 125: ("ext_concentration", 2, 1, False),
       128: ("ext_power", 2, 1, False), 130: ("ext_distance", 4, 1000, False), 131: ("ext_energy", 4, 1000, False),
       132: ("ext_direction", 2, 1, False)}
LPP_SKIP = {113: 6, 133: 4, 134: 6, 135: 3, 136: 9, 142: 1}   # motion, time, colour, position, switch


def _time(t: int) -> datetime | None:
    return datetime.fromtimestamp(t, UTC) if t else None


def _share(part: float, whole: float) -> float | None:
    return part / whole * 100 if whole else None


def external(lpp: str) -> dict[Key, float]:
    """The node's own sensors. The firmware puts the battery first and the chip's
    temperature last, both on channel 1; they are left out here."""
    raw, pos = bytes.fromhex(lpp), 0
    found: list[tuple[str, int, float]] = []
    while pos + 2 < len(raw) and raw[pos]:
        channel, kind = raw[pos], raw[pos + 1]
        pos += 2
        if kind in LPP:
            what, size, div, signed = LPP[kind]
            if pos + size > len(raw):
                break
            found.append((what, channel, int.from_bytes(raw[pos:pos + size], "big", signed=signed) / div))
            pos += size
        elif kind in LPP_SKIP:
            pos += LPP_SKIP[kind]
        else:
            break                             # length unknown: nothing after it can be read
    if found and found[0][:2] == ("ext_voltage", 1):
        found.pop(0)
    if found and found[-1][:2] == ("ext_temperature", 1):
        found.pop()
    out: dict[Key, float] = {}
    for what, channel, value in found:
        which, n = str(channel), 2
        while (what, which) in out:           # two of a kind on one channel
            which, n = f"{channel}.{n}", n + 1
        out[(what, which)] = value
    return out


def _state(st: dict[str, Any], out: dict[Key, Any]) -> None:
    for name in ("reset", "tx_power", "direct_dups", "flood_dups", "neighbours", "cpu_temp", "freq", "bw", "cr"):
        out[(name, "")] = st.get(name)
    for name in ("watchdog", "rejected", "radio_temp", "gain_reduced"):   # newer firmware only; the last two: LR2021 only
        if name in st:
            out[(name, "")] = st[name]
    out[("sf", "")] = ", ".join(str(x) for x in [st["sf"], *st.get("extra_sf", [])])
    for sf, scans, busy, cut, raised in st.get("checks", []):
        out[("cad_scans", str(sf))] = scans
        out[("cad_busy", str(sf))] = _share(busy, scans)
        out[("cad_cut", str(sf))] = cut
        out[("cad_raise", str(sf))] = raised
    out.update(external(st.get("lpp", "")))
    s = st.get("stats")
    if not s:
        return
    for name in ("noise", "rssi", "snr", "airtime_s", "rx_airtime_s", "recv", "sent", "rx_err", "sent_flood", "sent_direct",
                 "recv_flood", "recv_direct", "tx_queue", "mqtt_queue", "wifi_rssi", "ip", "heap_free", "heap_min", "heap_max_alloc"):
        out[(name, "")] = s.get(name)
    out[("noise", "")] = s.get("noise") or None        # 0 = not measured yet
    out[("battery", "")] = s["batt_mv"] / 1000 if s.get("batt_mv") else None
    out[("damaged", "")] = _share(s["rx_err"], s["rx_err"] + s["recv"])
    for slot in s.get("slots", []):
        out[("mqtt_ok", str(slot["n"]))] = slot["ok"]
        out[("mqtt_err", str(slot["n"]))] = slot["err"]


def _live(v: dict[str, Any], out: dict[Key, Any]) -> None:
    now = v["now"]
    out[("total_tx", "")] = v["tx"]
    out[("total_tx_fail", "")] = v["tx_fail"]
    out[("total_bytes_tx", "")] = v["bytes_tx"]
    out[("busiest_hour", "")] = v["hour_rx"]
    out[("floods", "")] = v["floods"]
    out[("crossed", "")] = _share(v["crossed"], v["floods"])
    types = [0] * 16
    rx = flood = dup = 0
    for x in v["sfs"]:
        sf = str(x["sf"])
        rx, flood, dup = rx + x["rx"], flood + x["flood"], dup + x["dup"]
        types = [a + b for a, b in zip(types, x["types"], strict=True)]
        if not x["sf"]:
            continue                                   # SF unknown: only in the sums
        for what, name in (("sf_rx", "rx"), ("sf_tx", "tx"), ("sf_dup", "dup"), ("sf_flood", "flood"), ("sf_bytes", "bytes"), ("sf_hops", "mh")):
            out[(what, sf)] = x[name]
        out[("sf_air", sf)] = x["air"] / 1000
        out[("sf_last", sf)] = _time(x["last"])
        if x["rx"]:
            out[("sf_snr", sf)] = x["snr"]
            out[("sf_strong", sf)] = x["strong"]
            out[("sf_weak", sf)] = x["weak"]
    out[("total_rx", "")] = rx
    out[("duplicates", "")] = _share(dup, flood)
    for i, name in enumerate(PACKET_TYPES):
        if name:
            out[(f"type_{name}", "")] = types[i]
    # [sf, repeated, nobody was faster, carried on, average wait ms, own, own carried on], since the last change of a setting
    for sf, n, first, picked, wait, own, own_picked in v["rep"]:
        if not sf:
            continue
        out[("rep_total", str(sf))] = n
        out[("rep_first", str(sf))] = _share(first, n)
        out[("rep_picked", str(sf))] = _share(picked, n)
        out[("rep_wait", str(sf))] = wait / 1000 if n else None
        out[("own_picked", str(sf))] = _share(min(own_picked, own), own)   # older firmware counted some that were not ours
    today = next((d for d in v["fate"] if d[0] == now // DAY), None)
    for i, name in enumerate(FATES):
        out[(f"fate_{name}", "")] = today[i + 1] if today else 0


def _history(h: dict[str, Any], out: dict[Key, Any]) -> None:
    """The last hour, from the 5-minute values."""
    if "batt_runs" in h:
        out.update(battery(h["batt_runs"]))
    slots = [s for s in h["slots"] if s[0] > h["now"] - 3600]
    if not slots:
        return
    secs = max(300, min(3600, h["now"] - slots[0][0]))
    per_hour = 3600 / secs
    out[("hour_tx", "")] = round(sum(s[1] for s in slots) * per_hour)
    out[("hour_tx_air", "")] = tx_air = sum(s[4] for s in slots) / 10 / secs
    by_sf: dict[int, list[float]] = {}
    for s in slots:
        for sf, n, air, snr in s[8]:
            row = by_sf.setdefault(sf, [0, 0, 0])
            row[0] += n
            row[1] += air
            row[2] += snr * n
    out[("hour_rx", "")] = round(sum(r[0] for r in by_sf.values()) * per_hour)
    # A failed reception filled the channel too; its length is unknown, so it counts with the
    # average airtime of the readable packets on its SF.
    failed = 0.0
    for t, rows in h.get("fail", []):
        if t >= slots[0][0]:
            failed += sum(sum(r[1:]) * by_sf[r[0]][1] / by_sf[r[0]][0] for r in rows if by_sf.get(r[0], [0])[0])
    out[("hour_busy", "")] = min(100, tx_air + (sum(r[1] for r in by_sf.values()) + failed) / 10 / secs)
    for sf, (n, air, snr) in by_sf.items():
        if sf and n:
            out[("hour_sf_rx", str(sf))] = round(n * per_hour)
            out[("hour_sf_air", str(sf))] = air / 10 / secs
            out[("hour_sf_snr", str(sf))] = snr / n


def battery(runs: list[list[int]]) -> dict[Key, Any]:
    """Runs on battery: [start, end, mV at the start, lowest mV, 0 still running / 1 charger came back / 2 went off].
    Time left comes from the latest run that lasted until the node went off and began at a
    similar voltage; the voltage alone says little about it."""
    current = runs[-1] if runs and runs[-1][4] == 0 else None
    ended = [r for r in runs if r[4] != 0]
    out: dict[Key, Any] = {("on_battery", ""): current is not None,
                           ("battery_since", ""): _time(current[0]) if current else None,
                           ("battery_left", ""): None,
                           ("battery_last", ""): (ended[-1][1] - ended[-1][0]) / 3600 if ended else None}
    if current:
        like = [r for r in runs if r[4] == 2 and abs(r[2] - current[2]) <= 120]
        if like:
            out[("battery_left", "")] = max(0, (like[-1][1] - like[-1][0]) - (current[1] - current[0])) / 3600
    return out


def _nodes(j: dict[str, Any], out: dict[Key, Any]) -> None:
    now, nodes = j["now"], j["nodes"]
    recent = [n for n in nodes if n["l"] > now - DAY]
    out[("nodes", "")] = len(nodes)
    out[("nodes_day", "")] = len(recent)
    # List full: a node that was dropped counts as new when it is heard again. Then the number is not known.
    out[("nodes_new", "")] = sum(1 for n in nodes if n["f"] > now - DAY) if len(nodes) < j.get("max", 1 << 30) else None
    out[("nodes_direct", "")] = sum(1 for n in nodes if n.get("ld", 0) > now - DAY)
    for number, name in NODE_TYPES.items():
        out[(f"nodes_{name}", "")] = sum(1 for n in recent if n["t"] == number)
    clocks = sorted(n["ck"] for n in recent if "ck" in n)
    out[("nodes_clock", "")] = sum(1 for c in clocks if abs(c) > 300)
    if len(clocks) >= 5:                               # most nodes agree: then the difference is ours
        out[("clock_off", "")] = -clocks[len(clocks) // 2]
    if nodes:
        newest = max(nodes, key=lambda n: n["f"])
        out[("node_newest", "")] = node_name(newest)
        latest = max(nodes, key=lambda n: n["l"])
        out[("node_latest", "")] = node_name(latest)
    out[("relays_day", "")] = sum(1 for r in j["relays"] if r[3] > now - DAY)


def node_name(n: dict[str, Any]) -> str:
    return n.get("n") or n["k"][:8]


def neighbours(j: dict[str, Any] | None) -> dict[str, dict[str, Any]]:
    """Fixed nodes heard without a relay during the last 24 hours, by key."""
    if not j:
        return {}
    return {n["k"]: n for n in j["nodes"] if n["t"] != 1 and n.get("ld", 0) > j["now"] - DAY}


def bridge(live: dict[str, Any], nodes: dict[str, Any] | None) -> tuple[str, float] | None:
    """The relay that most likely carries packets from one SF to another: (name, share of
    the evidence in %). None when nothing stands out."""
    points: dict[str, float] = {}
    for kind, relay, _a, _b, _n, _last, weight in live["cross"]:
        if kind == 1 and relay:
            points[relay] = points.get(relay, 0) + weight
    # The same relay appears with IDs of different length: add the short one to the long one.
    for short in sorted(points, key=len):
        longer = [p for p in points if p != short and p.startswith(short)]
        if len(longer) == 1:
            points[longer[0]] += points.pop(short)
    if not points or not live["crossed"]:
        return None
    ranked = sorted(points.items(), key=lambda p: -p[1])
    relay, weight = ranked[0]
    if weight < 5 or (len(ranked) > 1 and weight < ranked[1][1] * 1.25):
        return None
    known = [n for n in (nodes or {}).get("nodes", []) if n["k"].startswith(relay)]
    return (node_name(known[0]) if len(known) == 1 else relay), min(100, weight / live["crossed"] * 100)


def values(state: dict[str, Any], live: dict[str, Any] | None, history: dict[str, Any] | None,
           nodes: dict[str, Any] | None) -> dict[Key, Any]:
    """Everything there is a sensor for. None = not known at the moment."""
    out: dict[Key, Any] = {}
    _state(state, out)
    if live:
        _live(live, out)
        if live["floods"]:
            found = bridge(live, nodes)
            out[("bridge", "")] = found[0] if found else None
    if history:
        _history(history, out)
    if nodes:
        _nodes(nodes, out)
        for key, n in neighbours(nodes).items():
            out[("neighbour_snr", key)] = n.get("snr")
    return out
