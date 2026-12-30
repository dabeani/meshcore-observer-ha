"""Constants of the MeshCore Observer integration."""

DOMAIN = "meshcore_observer"

CONF_KEY = "key"
CONF_NEIGHBOURS = "neighbours"
CONF_MAP = "map"
CONF_ACTIVITY = "activity"
CONF_BUSY_LIMIT = "busy_limit"    # %: "Channel full" is on from here
CONF_NOISE_LIMIT = "noise_limit"  # dBm: "Noise high" is on from here
BUSY_LIMIT = 50
NOISE_LIMIT = -100
CONF_PAGE_ALL = "page_all"        # everyone may open the page in the sidebar
CONF_PAGE_USERS = "page_users"    # otherwise administrators and these users (ids)

SCAN_SECONDS = 30        # state and counters
SLOW_SECONDS = 300       # node list and history: up to 100 KB, and the node stores a value every 5 minutes
