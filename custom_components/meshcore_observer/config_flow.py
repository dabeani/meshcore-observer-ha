"""Setting up: address and key, or found on the network and only the key."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow, OptionsFlowWithReload
from homeassistant.const import CONF_HOST
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import SelectOptionDict, SelectSelector, SelectSelectorConfig, SelectSelectorMode
from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo

from .api import ApiError, KeyRejected, NodeApi, clean_host
from .const import BUSY_LIMIT, CONF_BUSY_LIMIT, CONF_NOISE_LIMIT, NOISE_LIMIT, CONF_ACTIVITY, CONF_KEY, CONF_MAP, CONF_NEIGHBOURS, CONF_PAGE_ALL, CONF_PAGE_USERS, DOMAIN


class NodeConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self) -> None:
        self._host = ""
        self._name = ""

    async def _ask(self, host: str, key: str) -> tuple[dict[str, Any] | None, dict[str, str]]:
        """(state of the node, {}) or (None, errors)"""
        try:
            return await NodeApi(async_get_clientsession(self.hass), host, key).get("state"), {}
        except KeyRejected:
            return None, {CONF_KEY: "invalid_auth"}
        except ApiError:
            return None, {"base": "cannot_connect"}

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            host = clean_host(user_input[CONF_HOST])
            state, errors = await self._ask(host, user_input[CONF_KEY])
            if state:
                await self.async_set_unique_id(state["id"])
                self._abort_if_unique_id_configured(updates={CONF_HOST: host})
                return self.async_create_entry(title=state["name"], data={CONF_HOST: host, CONF_KEY: user_input[CONF_KEY].strip()})
        schema = vol.Schema({vol.Required(CONF_HOST): str, vol.Required(CONF_KEY): str})
        return self.async_show_form(step_id="user", data_schema=self.add_suggested_values_to_schema(schema, user_input), errors=errors)

    async def async_step_zeroconf(self, discovery_info: ZeroconfServiceInfo) -> ConfigFlowResult:
        node = discovery_info.properties.get("id")
        if not node:
            return self.async_abort(reason="cannot_connect")
        self._host = discovery_info.host if discovery_info.port in (None, 80) else f"{discovery_info.host}:{discovery_info.port}"
        self._name = discovery_info.properties.get("name") or node[:8]
        await self.async_set_unique_id(node)
        self._abort_if_unique_id_configured(updates={CONF_HOST: self._host})
        self.context["title_placeholders"] = {"name": self._name}
        return await self.async_step_found()

    async def async_step_found(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            state, errors = await self._ask(self._host, user_input[CONF_KEY])
            if state and state["id"] != self.unique_id:
                return self.async_abort(reason="wrong_node")
            if state:
                return self.async_create_entry(title=state["name"], data={CONF_HOST: self._host, CONF_KEY: user_input[CONF_KEY].strip()})
        return self.async_show_form(step_id="found", data_schema=vol.Schema({vol.Required(CONF_KEY): str}), errors=errors,
                                    description_placeholders={"name": self._name, "host": self._host})

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """The key was renewed or access was switched off."""
        entry, errors = self._get_reauth_entry(), {}
        if user_input is not None:
            state, errors = await self._ask(entry.data[CONF_HOST], user_input[CONF_KEY])
            if state:
                await self.async_set_unique_id(state["id"])
                self._abort_if_unique_id_mismatch(reason="wrong_node")
                return self.async_update_reload_and_abort(entry, data_updates={CONF_KEY: user_input[CONF_KEY].strip()})
        return self.async_show_form(step_id="reauth_confirm", data_schema=vol.Schema({vol.Required(CONF_KEY): str}), errors=errors,
                                    description_placeholders={"name": entry.title})

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """The node has a new address."""
        entry, errors = self._get_reconfigure_entry(), {}
        if user_input is not None:
            host = clean_host(user_input[CONF_HOST])
            state, errors = await self._ask(host, entry.data[CONF_KEY])
            if CONF_KEY in errors:
                errors = {"base": "invalid_auth"}
            if state:
                await self.async_set_unique_id(state["id"])
                self._abort_if_unique_id_mismatch(reason="wrong_node")
                return self.async_update_reload_and_abort(entry, data_updates={CONF_HOST: host})
        schema = vol.Schema({vol.Required(CONF_HOST, default=entry.data[CONF_HOST]): str})
        return self.async_show_form(step_id="reconfigure", data_schema=schema, errors=errors)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return NodeOptionsFlow()


class NodeOptionsFlow(OptionsFlowWithReload):
    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        old, errors = self.config_entry.options, {}
        if user_input is not None:
            if not (user_input[CONF_PAGE_ALL] and user_input.get(CONF_PAGE_USERS)):
                return self.async_create_entry(data=user_input)
            # chosen users would have no effect
            old, errors = user_input, {CONF_PAGE_USERS: "all_or_chosen"}
        # Administrators always have access, so they are not in the list.
        users = {u.id: u.name or u.id for u in await self.hass.auth.async_get_users() if u.is_active and not u.system_generated and not u.is_admin}
        fields: dict[Any, Any] = {
            vol.Required(CONF_NEIGHBOURS, default=old.get(CONF_NEIGHBOURS, True)): bool,
            vol.Required(CONF_MAP, default=old.get(CONF_MAP, False)): bool,
            vol.Required(CONF_ACTIVITY, default=old.get(CONF_ACTIVITY, False)): bool,
            vol.Required(CONF_BUSY_LIMIT, default=old.get(CONF_BUSY_LIMIT, BUSY_LIMIT)): vol.All(vol.Coerce(int), vol.Range(1, 100)),
            vol.Required(CONF_NOISE_LIMIT, default=old.get(CONF_NOISE_LIMIT, NOISE_LIMIT)): vol.All(vol.Coerce(int), vol.Range(-130, -50)),
            vol.Required(CONF_PAGE_ALL, default=old.get(CONF_PAGE_ALL, True)): bool,
        }
        if users:
            chosen = [i for i in old.get(CONF_PAGE_USERS, []) if i in users]      # without deleted ones
            fields[vol.Optional(CONF_PAGE_USERS, default=chosen)] = SelectSelector(SelectSelectorConfig(
                options=[SelectOptionDict(value=i, label=n) for i, n in sorted(users.items(), key=lambda x: x[1].casefold())],
                multiple=True, mode=SelectSelectorMode.LIST))
        return self.async_show_form(step_id="init", data_schema=vol.Schema(fields), errors=errors)
