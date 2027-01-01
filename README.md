# MeshCore Observer in Home Assistant

Shows a repeater with the observer firmware as a device in Home Assistant. Home Assistant asks the
repeater directly over your home network. No MQTT, no cloud and no companion radio are needed.

![Overview](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-overview.jpg)

<p align="center">
  <a href="https://buymeacoffee.com/bmks"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Support%20Me-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

You need:

- a repeater whose firmware has the *Smart home* page (for now the Wio-LR2021 Dev Kit MQTT observer)
- Home Assistant 2025.8 or newer, on the same network (the icon is shown from 2026.3 on)

## Setting up

1. Install the integration with [HACS](https://hacs.xyz):

   [![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=dabeani&repository=meshcore-observer-ha&category=integration)

   Choose *Add*, then *Download*, and restart Home Assistant. Without HACS, copy the folder
   `custom_components/meshcore_observer` into the folder `custom_components` next to Home Assistant's
   `configuration.yaml` and restart.
2. Open the web portal of the repeater, then *Statistics*, *Smart home*, and choose *Create a key*. The
   key is shown only once.
3. In Home Assistant open *Settings*, *Devices & services*. The repeater should be listed as discovered.
   Choose *Add* and enter the key.

If it is not discovered, choose *Add integration*, *MeshCore Observer*, and enter the repeater's
address as well. Discovery does not cross network borders, for example between two VLANs or out of a
Docker container without host networking.

Leave *Start the web portal at boot* switched on in the portal, because Home Assistant uses the same
web server.

## The page in the sidebar

*MeshCore* appears in the sidebar as soon as a repeater is set up. It shows how the mesh is doing, every packet
as it arrives, a map, the network, all nodes, airtime, radio and device, in English, German, Slovak or Hungarian.
Administrators can also set the light and the screen there. It is made for repeaters, so there are no messages.

| | |
|---|---|
| ![Live packets](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-live.jpg) | ![Map](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-map.jpg) |
| ![Network](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-network.jpg) | ![Nodes](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-nodes.jpg) |

The *Device* view shows the battery voltage and every run on battery:

![Device](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-device.jpg)

### Who may open it

At first every user of your Home Assistant can. To choose the users yourself, open *Settings*, *Devices & services*,
*MeshCore Observer*, the gear next to the repeater, turn off *All users may open the MeshCore page* and choose the
users. The others no longer see the entry in the sidebar and get no data. Administrators always have access. With
several repeaters you choose for each one. The sensors are normal entities and stay visible to the other users.

*All pictures come from a simulator. Names, positions and values are invented.*

If the repeater receives on several spreading factors (SF), the switch at the top shows every view for all of
them together or for a single one. With an older firmware some values exist only as a total; the page then
shows "—".

![Only SF8](https://raw.githubusercontent.com/dabeani/meshcore-observer-ha/main/images/ha-sf8.jpg)

*Replay* and the exact position of the repeater need the *Latest build* of the [firmware](https://github.com/dabeani/meshcore-observer/releases). With an older one
the map is centred on the location set in Home Assistant. The map pictures come from OpenStreetMap; without
internet the page shows a radar instead.

## What else you get

- **Device:** battery, chip temperature, WiFi signal, memory, last restart and its reason, MQTT connections
- **Battery runs:** whether the repeater runs on battery, since when, how long the last run lasted, and
  how much time is left by the last run that went on until the battery was empty
- **Radio:** noise floor, signal, settings, results of the channel check, restarts by the radio watchdog,
  packets that were received but unusable; on an LR2021 also the radio chip's temperature and how often
  strong signals made the receiver turn itself down
- **Warnings for automations:** *Channel full* and *Noise high* switch on when the channel use of the
  last hour or the noise floor reaches a limit. Set the limits under *Configure* (50 % and −100 dBm at first)
- **Traffic:** packets, airtime and signal per hour, since the restart and in total, for each spreading
  factor and each packet type
- **Repeating:** what was repeated today, what was not and why, and whether others carried it on
- **Nodes:** how many were heard, of which kind, and the signal of each fixed node heard directly
- **Connected sensors:** whatever the firmware measures, such as temperature or humidity
- **Settings:** blue LED, screen and brightness, and a button that makes the LED flash

Values are read every 30 seconds, the node list and the values per hour every 5 minutes.

The repeater remembers up to 300 nodes (100 on a Heltec V3). In a larger mesh that list is full: *Nodes heard in
24 hours* is then a minimum, and *New nodes in 24 hours* is unknown.

Under *Configure* you can show the heard nodes on the map. Add `meshcore_observer` as a geolocation
source to the map card. You can also switch off the sensors for the signal of each neighbour.

The sensors for the latest packet per spreading factor and for the latest node are off by default, because
Home Assistant would write every change into its activity list. You can switch them on under *Configure* as well.

## Security

The key allows reading and changing the LED and the screen, nothing else. It does not open the web
portal. The connection is not encrypted, so use it only in your home network and do not make the repeater
reachable from the internet.

A new key makes the old one invalid. Home Assistant then asks for the new one.

## When something does not work

| What you see | What to do |
|---|---|
| *The repeater does not answer* | Open the repeater's address in a browser. If the portal does not appear either, check WiFi and *Start the web portal at boot* |
| *The repeater does not accept this key* | Create a new key on the *Smart home* page |
| Everything is unavailable after the repeater got a new address | *Reconfigure* in the menu of the integration; discovery usually does it by itself |

## What changed

Every released version is listed in [CHANGELOG.md](https://github.com/dabeani/meshcore-observer-ha/blob/main/CHANGELOG.md).

## Development

The integration is developed together with the firmware, in the folder `homeassistant` of
[meshcore-observer](https://github.com/dabeani/meshcore-observer). The tests are there too: they run it in a
real Home Assistant against a simulated repeater.
