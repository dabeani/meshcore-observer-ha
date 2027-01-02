/* The MeshCore page in Home Assistant's sidebar: a header with the state of the repeater, and
   below it the repeater's Statistics page in a sandboxed frame (view.html). */
const TEXT = {
  en: { battery: "Battery", wifi: "WiFi", noise: "Noise floor", up: "Running for", chip: "Chip", repeat: "Repeating", on: "on", off: "off", online: "Connected", offline: "No connection", portal: "Open the repeater's settings", identify: "Flash the light", none: "No repeater set up yet. Add one under Settings, Devices & services.", denied: "You have no access to this page. Ask an administrator of Home Assistant.", wait: "Connecting to the repeater…", d: "d", h: "h", m: "min" },
  de: { battery: "Akku", wifi: "WLAN", noise: "Grundrauschen", up: "Läuft seit", chip: "Chip", repeat: "Weiterleiten", on: "an", off: "aus", online: "Verbunden", offline: "Keine Verbindung", portal: "Einstellungen des Repeaters öffnen", identify: "Licht blinken lassen", none: "Noch kein Repeater eingerichtet. Füge ihn unter Einstellungen, Geräte & Dienste hinzu.", denied: "Du hast keinen Zugriff auf diese Seite. Frage einen Administrator von Home Assistant.", wait: "Verbinde mit dem Repeater…", d: "T", h: "Std", m: "Min" },
  sk: { battery: "Batéria", wifi: "WiFi", noise: "Úroveň šumu", up: "Beží", chip: "Čip", repeat: "Preposielanie", on: "zap.", off: "vyp.", online: "Pripojené", offline: "Bez spojenia", portal: "Otvoriť nastavenia opakovača", identify: "Zablikať svetlom", none: "Zatiaľ nie je nastavený žiadny opakovač. Pridajte ho v časti Nastavenia, Zariadenia a služby.", denied: "K tejto stránke nemáte prístup. Požiadajte správcu Home Assistant.", wait: "Pripájam sa k opakovaču…", d: "d", h: "h", m: "min" },
  hu: { battery: "Akkumulátor", wifi: "WiFi", noise: "Zajszint", up: "Működik", chip: "Chip", repeat: "Továbbítás", on: "be", off: "ki", online: "Kapcsolódva", offline: "Nincs kapcsolat", portal: "Az átjátszó beállításainak megnyitása", identify: "Fény villogtatása", none: "Még nincs átjátszó beállítva. Add hozzá a Beállítások, Eszközök és szolgáltatások alatt.", denied: "Nincs hozzáférésed ehhez az oldalhoz. Fordulj a Home Assistant adminisztrátorához.", wait: "Kapcsolódás az átjátszóhoz…", d: "n", h: "ó", m: "p" },
};
const KEEP = "meshcore-observer-";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(KEEP + k); localStorage.setItem(KEEP + k, v); } catch { return null; } };

// Light or dark is Home Assistant's decision: see set hass().
const CSS = `
:host{--bg:#f4f6f8;--tx:#1a2330;--mu:#5a6880;--ln:#d8e0ea;--bar:#fff;--in:#eaeff5;--g1:#cfe2fb;--g2:#d3efeb;--f:#1a23300a;--fl:#1a23301a;--bad:#b52f2f;color-scheme:light}
:host(.dark){--bg:#090e16;--tx:#e8eef7;--mu:#93a1b5;--ln:#22304a;--bar:#0d1522;--in:#0b1220;--g1:#1f5fae66;--g2:#0f6b6b55;--f:#ffffff0d;--fl:#ffffff1c;--bad:#ff9b9c;color-scheme:dark}
:host{display:flex;flex-direction:column;height:calc(100vh - var(--safe-area-inset-top,0px) - var(--safe-area-inset-bottom,0px));
  height:calc(100dvh - var(--safe-area-inset-top,0px) - var(--safe-area-inset-bottom,0px));box-sizing:border-box;background:var(--bg);color:var(--tx);font:14px/1.4 var(--ha-font-family-body,Roboto,system-ui,sans-serif)}
header{position:relative;display:flex;align-items:center;gap:14px;padding:12px 18px;border-bottom:1px solid var(--ln);overflow:hidden;flex:none;
  background:radial-gradient(600px 160px at 12% -40%,var(--g1),transparent 70%),radial-gradient(500px 160px at 90% 140%,var(--g2),transparent 70%),var(--bar)}
ha-menu-button{margin:-6px 0 -6px -8px;color:var(--tx)}
.logo{position:relative;width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;background:linear-gradient(145deg,#338ced,#0f8f8f);box-shadow:0 6px 20px #338ced55}
.logo svg{width:26px;height:26px}
.logo i{position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;border:3px solid var(--bar);background:#93a1b5}
.on .logo i{background:#1fc43c;animation:p 2s infinite}.bad .logo i{background:#eb6263}
@keyframes p{0%{box-shadow:0 0 0 0 #1fc43c88}100%{box-shadow:0 0 0 11px transparent}}
.who{min-width:0;flex:0 1 auto}
.who b,.who select{display:block;font-family:inherit;font-weight:700;font-size:20px;line-height:1.2;letter-spacing:-.01em;color:inherit;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.who select{background:var(--in);border:1px solid var(--ln);border-radius:10px;padding:3px 8px;font-size:17px}
.who span{display:block;color:var(--mu);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.facts{display:flex;gap:8px;margin-left:auto;overflow-x:auto;scrollbar-width:none}
.f{flex:none;padding:6px 12px;border-radius:12px;background:var(--f);border:1px solid var(--fl);backdrop-filter:blur(8px)}
.f small{display:block;font-size:11px;color:var(--mu)}.f b{font-size:14.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.f.no b{color:var(--bad)}
.act{display:flex;gap:6px;flex:none}
.act a,.act button{width:38px;height:38px;border-radius:12px;border:1px solid var(--fl);background:var(--f);color:var(--tx);display:grid;place-items:center;cursor:pointer;padding:0;transition:.15s}
.act a:hover,.act button:hover{background:#338ced;border-color:#338ced;color:#fff}.act svg{width:19px;height:19px}
a:focus-visible,button:focus-visible,select:focus-visible{outline:2px solid #338ced;outline-offset:2px}
main{flex:1;min-height:0;position:relative}iframe{border:0;position:absolute;inset:0;width:100%;height:100%;background:var(--bg)}
.msg{position:absolute;inset:0;display:grid;place-items:center;padding:30px;text-align:center;color:var(--mu);font-size:15px}
[hidden]{display:none!important}
@media(max-width:900px){header{flex-wrap:wrap;gap:10px;padding:10px 12px}.who{flex:1}.facts{order:9;width:100%;margin:0}}
@media(prefers-reduced-motion:reduce){.on .logo i{animation:none}}`;

const MAST = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><path d="M12 10.5V21M8.5 21h7M8.8 12.2a4.5 4.5 0 1 1 6.4 0M6 15a8.5 8.5 0 1 1 12 0"/><circle cx="12" cy="9" r="1.4" fill="#fff"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const LAMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0c-.6.5-.8 1-.8 1.600h-5.400c0-.6-.2-1.100-.8-1.600z"/></svg>';

class MeshcoreObserverPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${CSS}</style><header><ha-menu-button hidden></ha-menu-button><div class="logo">${MAST}<i></i></div>
      <div class="who"><b></b><select hidden></select><span></span></div><div class="facts"></div>
      <div class="act"><button hidden>${LAMP}</button><a target="_blank" rel="noopener noreferrer" hidden>${GEAR}</a></div></header><main><div class="msg"></div></main>`;
    this.$ = (s) => this.shadowRoot.querySelector(s);
    this.nodes = null;
    this.$("select").addEventListener("change", (e) => { store("node", e.target.value); this.open(e.target.value); this.header(); });
    this.$(".act button").addEventListener("click", () => this.call("set", { entry_id: this.id_, name: "identify" }).catch(() => {}));
  }
  set hass(h) {
    const first = !this._hass, dark = h.themes?.darkMode ?? matchMedia("(prefers-color-scheme:dark)").matches;
    this._hass = h; this.menu();
    if (dark !== this.dark) { this.dark = dark; this.classList.toggle("dark", dark); this.port?.postMessage({ theme: this.theme }); }
    if (first && this.isConnected) this.load();
  }
  get theme() { return this.dark ? "dark" : "light"; }
  get hass() { return this._hass; }
  set narrow(n) { this._narrow = n; this.menu(); }
  set panel(p) { this._panel = p; if (this.waiting) this.load(); }
  connectedCallback() { this.timer = setInterval(() => { if (!document.hidden) this.load(); }, 15000); if (this._hass) this.load(); }
  disconnectedCallback() { clearInterval(this.timer); this.close(); }

  menu() {   // Home Assistant's own button that opens the sidebar on phones
    const b = this.$("ha-menu-button");
    b.hidden = !this._narrow && this._hass?.dockedSidebar !== "always_hidden";
    b.hass = this._hass; b.narrow = this._narrow;
  }
  get lang() { const l = (this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2); return TEXT[l] ? l : "en"; }
  call(what, data) { return this._hass.connection.sendMessagePromise({ type: `meshcore_observer/${what}`, ...data }); }

  async load() {
    if (!this._panel) { this.waiting = true; return; }
    this.waiting = false;
    try { this.nodes = await this.call("nodes"); } catch { this.nodes = (this.nodes || []).map((n) => ({ ...n, online: false })); }
    if (!this.isConnected) return;
    const want = this.id_ || store("node"), node = this.nodes.find((n) => n.entry_id === want) || this.nodes[0];
    if (!node) { this.close(); this.id_ = null; }
    else if (node.entry_id !== this.id_ || (!this.frame && node.state)) this.open(node.entry_id);
    this.header();
  }
  get node() { return (this.nodes || []).find((n) => n.entry_id === this.id_); }

  header() {
    const t = TEXT[this.lang], n = this.node, s = n?.state, x = s?.stats, h = this.$("header");
    h.className = n ? (n.online ? "on" : "bad") : "";
    const sel = this.$("select"), many = (this.nodes || []).length > 1;
    sel.hidden = !many; this.$(".who b").hidden = many;
    this.$(".who b").textContent = s?.name || n?.title || "MeshCore";
    if (many) sel.innerHTML = this.nodes.map((m) => `<option value="${esc(m.entry_id)}"${m.entry_id === this.id_ ? " selected" : ""}>${esc(m.state?.name || m.title)}</option>`).join("");
    this.$(".who span").textContent = n ? [n.online ? t.online : t.offline, s?.board, s?.fw].filter(Boolean).join(" · ") : "";
    const facts = [], add = (k, v, bad) => facts.push(`<div class="f${bad ? " no" : ""}"><small>${esc(k)}</small><b>${esc(v)}</b></div>`);
    if (s) {
      const num = (v, d) => Number(v).toLocaleString(this.lang, { minimumFractionDigits: d, maximumFractionDigits: d });
      if (s.freq) add("LoRa", `${num(s.freq, 3)} MHz · SF${[s.sf, ...(s.extra_sf || [])].join("+")}`);
      add(t.repeat, s.repeat ? t.on : t.off);
      if (x) {
        if (x.uptime_s != null) { const m = Math.floor(x.uptime_s / 60); add(t.up, m >= 1440 ? `${Math.floor(m / 1440)} ${t.d} ${Math.floor(m / 60) % 24} ${t.h}` : m >= 60 ? `${Math.floor(m / 60)} ${t.h} ${m % 60} ${t.m}` : `${m} ${t.m}`); }
        if (x.batt_mv) add(t.battery, `${num(x.batt_mv / 1000, 2)} V`);
        if (x.noise) add(t.noise, `${x.noise} dBm`);
        if (x.wifi_rssi != null) add(t.wifi, `${x.wifi_rssi} dBm`, x.wifi_rssi < -80);
      }
      if (s.cpu_temp != null) add(t.chip, `${num(s.cpu_temp, 0)} °C`);
      const slots = (x?.slots || []).filter((q) => q.state !== "inactive"), good = slots.filter((q) => q.state === "ok").length;
      if (slots.length) add("MQTT", `${good}/${slots.length}`, good < slots.length);
    }
    const html = facts.join(""), box = this.$(".facts");
    if (box._html !== html) { box._html = html; box.innerHTML = html; }
    const link = this.$(".act a"), lamp = this.$(".act button");
    link.hidden = !n; if (n) { link.href = `http://${n.host}/`; link.title = t.portal; link.setAttribute("aria-label", t.portal); }
    lamp.hidden = !(s?.settings?.has_led && this._hass.user?.is_admin); lamp.title = t.identify; lamp.setAttribute("aria-label", t.identify);
    const msg = this.$(".msg"); msg.hidden = !!this.frame; msg.textContent = !this.nodes ? "" : n ? t.wait : this._hass.user?.is_admin ? t.none : t.denied;
  }

  close() { this.port?.close(); this.port = null; this.frame?.remove(); this.frame = null; }

  open(id) {
    this.close(); this.id_ = id;
    const n = this.node;
    if (!n?.state) return;
    const { files, version } = this._panel.config, f = document.createElement("iframe");
    f.title = "MeshCore"; f.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    f.src = `${files}/view.html?v=${encodeURIComponent(version)}#${this.theme}`;
    f.addEventListener("load", () => {
      if (this.frame !== f) return;
      this.port?.close();
      const ch = new MessageChannel(), port = (this.port = ch.port1), c = this._hass.config;
      port.onmessage = async ({ data: m }) => {
        if (m.what === "keep") { store("lang", String(m.arg).slice(0, 2)); return; }
        try { port.postMessage({ id: m.id, result: await this.answer(id, m.what, m.arg || {}) }); } catch (e) { port.postMessage({ id: m.id, error: e?.message || "error" }); }
      };
      const kept = store("lang");
      // The frame is sandboxed and has no origin that could be named here; it gets no secrets.
      f.contentWindow.postMessage({ theme: this.theme, state: n.state, lang: TEXT[kept] ? kept : this.lang, lat: c.latitude, lon: c.longitude, admin: !!this._hass.user?.is_admin }, "*", [ch.port2]);
    });
    this.frame = f; this.$("main").append(f);
  }

  async answer(id, what, arg) {   // everything the frame can ask for
    if (what === "get") return this.call("get", { entry_id: id, part: String(arg.part), since: Number(arg.since) || 0, bands: arg.bands === true });
    if (what === "set") return this.call("set", { entry_id: id, name: String(arg.name), value: String(arg.value) });
    if (what === "state") {
      const n = (await this.call("nodes")).find((x) => x.entry_id === id);
      if (!n?.state) throw new Error("no data");
      return n.state;
    }
    if (what === "lang" && ["de", "sk", "hu"].includes(arg)) {
      const { files, version } = this._panel.config;
      return (await fetch(`${files}/lang/${arg}.json?v=${encodeURIComponent(version)}`)).json();
    }
    throw new Error("unknown request");
  }
}
if (!customElements.get("meshcore-observer-panel")) customElements.define("meshcore-observer-panel", MeshcoreObserverPanel);
