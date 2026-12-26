"""Constants of the MeshCore Observer integration."""

DOMAIN = "meshcore_observer"

CONF_KEY = "key"
CONF_NEIGHBOURS = "neighbours"
CONF_MAP = "map"
CONF_ACTIVITY = "activity"

SCAN_SECONDS = 30        # state and counters
SLOW_SECONDS = 300       # node list and history: up to 100 KB, and the node stores a value every 5 minutes
