# MeshCore Observer in Home Assistant

Shows a repeater with the observer firmware as a device in Home Assistant. Home Assistant asks the
repeater directly over your home network. No MQTT, no cloud and no companion radio are needed.

You need:

- a repeater whose firmware has the *Smart home* page (for now the Wio-LR2021 Dev Kit MQTT observer)
- Home Assistant 2025.8 or newer, on the same network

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

## What you get

- **Device:** battery, chip temperature, WiFi signal, memory, last restart and its reason, MQTT connections
- **Radio:** noise floor, signal, settings, results of the channel check
- **Traffic:** packets, airtime and signal per hour, since the restart and in total, for each spreading
  factor and each packet type
- **Repeating:** what was repeated today, what was not and why, and whether others carried it on
- **Nodes:** how many were heard, of which kind, and the signal of each fixed node heard directly
- **Connected sensors:** whatever the firmware measures, such as temperature or humidity
- **Settings:** blue LED, screen and brightness, and a button that makes the LED flash

Values are read every 30 seconds, the node list and the values per hour every 5 minutes.

Under *Configure* you can show the heard nodes on the map. Add `meshcore_observer` as a geolocation
source to the map card. You can also switch off the sensors for the signal of each neighbour.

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

## Development

The integration is developed together with the firmware, in the folder `homeassistant` of
[meshcore-observer](https://github.com/dabeani/meshcore-observer). The tests are there too: they run it in a
real Home Assistant against a simulated repeater.
