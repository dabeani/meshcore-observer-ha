# MeshCore Observer for Home Assistant — Changelog

What changed in each released version of the integration. Newest version at the top. HACS installs these versions.

The firmware for the repeater has its own changelog: https://github.com/dabeani/meshcore-observer/blob/meshcore-observer/CHANGELOG_OBSERVER.md

## 1.4.9 — 2027-01-02

- **Light and dark:** the panel now follows Home Assistant's theme. It was always dark; with a light theme the bar at the top and all views are light, and they change along when the theme changes. Works with every firmware version.

## 1.4.8 — 2027-01-01

- Radio view of the panel: the noise of this moment as tiles at the top. "Noise now" is the noise floor on the repeater's own channel, with the value steadied over 5 minutes below it. On boards with an LR2021 a second tile shows the noise at 2.4 GHz, the chip's other band; it is measured only while the Radio view is open
- Radio view, "Transmitters off frequency": a sentence tells how far the repeater's own frequency is off and how exact that number is (LR2021 boards, after six hours of measuring)
- Device view: no "Radio chip 0.0 °C" tile any more on boards that cannot measure it (fixed in the firmware)
- This changelog
- English, German, Slovak and Hungarian

The new values need the repeater firmware v1.19.3.21 or later: the "Latest build" of https://github.com/dabeani/meshcore-observer/releases. With an older firmware everything works as before and the new tiles stay away.

## 1.4.7 — 2026-12-31

- New sensor: temperature of the radio chip (boards with an LR2021; the chip measures it itself)
- New sensor: share of the time the receiver had turned itself down. This is the chip's normal reaction to a strong packet from a sender nearby
- Device view of the panel: tile with the radio chip's temperature and its lowest and highest value since the restart
- English, German, Slovak and Hungarian

The new values need the repeater firmware from 2026-12-31 or later: the "Latest build" of https://github.com/dabeani/meshcore-observer/releases. With an older firmware or another radio chip everything works as before and the new sensors stay away.

## 1.4.6 — 2026-12-31

- Radio view: how many packets arrived without an error since the restart but could not be used, by reason
- New pictures in the README, with the Device view and its runs on battery

The new value needs the repeater firmware from 2026-12-31 or later: the "Latest build" of https://github.com/dabeani/meshcore-observer/releases. With an older firmware everything works as before.

## 1.4.5 — 2026-12-30

- Battery runs: new sensors "Running on battery", "On battery since", "Last run on battery" and "Battery time left (by the last run)". The time left comes from the last run that went on until the battery was empty, not from the voltage; it stays unknown until there was one such run
- Device view: each run on battery in a list under the voltage chart
- Radio: new counters "Radio watchdog restarts" and "Received but unusable packets"
- Warnings for automations and notifications: "Channel full" and "Noise high" switch on when the channel use of the last hour or the noise floor reaches a limit. Set the limits under Configure (50 % and −100 dBm at first)
- German, Slovak and Hungarian texts of the page reviewed entry by entry

The new sensors need the repeater firmware from 2026-12-30 (late evening) or later: the "Latest build" of https://github.com/dabeani/meshcore-observer/releases. With an older firmware everything works as before.

## 1.4.4 — 2026-12-30

- Radio view: failed receptions of the last 24 hours by reason (too weak, disturbed, broken off, rejected) and their share per hour over 7 days, for all SFs or a single one
- Radio view: how many packet starts the radio could not read at all (a lower bound, not per SF)
- "Channel busy" (sensor and Airtime view), "Room on the channel" and the airtime chart now include failed receptions, each with the average airtime of the readable packets on its SF. This is an estimate; before, they counted as free air, so the value was too low. Expect the sensor to rise after the update
- Improve view: a note when extra spreading factors from SF9 on are received next to SF7 or SF8 on an LR2021

The new values need the repeater firmware from 2026-12-30 or later. With an older firmware everything works as before.

## 1.4.3 — 2026-12-29

- Airtime view: shows which coding rates the received packets use, for all SFs or a single one. The repeater now measures the rate of each packet, so received airtime is counted correctly for senders with another coding rate
- Device view: new tile "Sent on a busy channel", how often the repeater had to send although the channel had not become free
- Device view: says "none connected" when the repeater reports that it has no battery

The new values need the repeater firmware from 2026-12-29 or later (SX1262 and LR2021 boards). With an older firmware everything works as before. Received airtime counted before the firmware update is not corrected afterwards.

## 1.4.2 — 2026-12-28

- Airtime view: says that airtime is calculated with the repeater's own radio settings and shows the coding rate in use
- Removed the note that some radios report the coding rate of each packet: that report proved unreliable. For correct values on LR2021 boards, also update the repeater's firmware

## 1.4.1 — 2026-12-28

- Own packets heard again: never more than were sent
- Farthest contact and range: nodes with a wrong position are left out and named in the overview
- Short relay IDs that fit several relays no longer show a wrong name
- A full node list: nodes of 24 hours are marked as a minimum, *New nodes in 24 hours* is unknown
- The position of the repeater is no longer missing when its settings load slowly

## 1.4.0 — 2026-12-27

New in the Radio view, for repeaters with an LR2021 radio and the current observer firmware:
- how far the receiver turned itself up for each packet
- which nodes transmit off frequency

With other radios or older firmware the two cards stay hidden.

## 1.3.0 — 2026-12-27

**One switch for all views.** If your repeater receives on several spreading factors, the switch at the top of the MeshCore page shows everything for all of them together or for a single one: overview, map, network, nodes, repeating, airtime, traffic, radio and replay.

Values that belong to the device as a whole, such as battery or noise floor, are marked as such. The complete numbers per spreading factor need the *Latest build* of the [firmware](https://github.com/dabeani/meshcore-observer/releases) from 27 December 2026 or newer. With an older one the page still works and shows a dash where a value exists only as a total.

## 1.2.0 — 2026-12-26

- Choose for each repeater which users may open the MeshCore page: Settings, Devices & services, MeshCore Observer, gear. The others do not see it in the sidebar and get no data from it. Administrators always have access.
- Nothing changes after the update until you turn off *All users may open the MeshCore page*.

## 1.1.1 — 2026-12-26

- Icon and logo in Home Assistant (2026.3 or newer)
- The screenshots in the description use full addresses, so that HACS can show them too

## 1.1.0 — 2026-12-26

- **New page *MeshCore* in the sidebar:** overview, live packets, map, network, nodes, airtime, radio, device and settings, in English, German, Slovak and Hungarian
- **Quiet activity list:** the sensors for the latest packet (per SF) and the latest node are off by default. Switch them on under *Configure*.
- *Replay* and the exact position of the repeater need the latest build of the firmware.

## 1.0.0 — 2026-12-26

First release. Shows a MeshCore repeater with the observer firmware as a device in Home Assistant, directly over the local network. Needs Home Assistant 2025.8 or newer and a firmware with the *Smart home* page (for now the Wio-LR2021 Dev Kit MQTT observer).
