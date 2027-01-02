/* Statistics tab of the web portal (LOCAL ADDITION, not in upstream).
   Loaded by the "Statistics" block in webui/index.html when /api/status reports
   statistics:true. Data: /api/statistics?part=live|nodes|history|flows|setup (see
   src/helpers/NodeStatistics.h), /api/spectrum (src/helpers/Spectrum.h) and the
   existing /api/stats. The Improve and Smart home views change
   settings through /api/cli.
   Uses the page's own helpers: $, esc, api, post, mkReqId, toast, loadConfigSoft, st. Everything else is in here.
   The Home Assistant integration shows this same file in its sidebar page and answers
   those requests itself (homeassistant/custom_components/meshcore_observer/frontend).
   Its /api/status then has host:"ha" and views:[...], the views it has data for.
   The only outside resource is map images; no third-party script runs in this page. */
(function(){
"use strict";

/* ---------- look ---------- */
var CSS=`
body.tab-stx main{max-width:1320px}
#tabs{overflow-x:auto}
@media(max-width:520px){#tabs button{font-size:12px;padding:7px 5px}}
#t-statistics{--ln:var(--sx-line);--tx:var(--sx-text);--mu:var(--sx-mute);--b:#338ced;
  color:var(--tx);background:radial-gradient(1100px 500px at 85% -10%,var(--sx-glow1) 0,transparent 60%),radial-gradient(800px 500px at -10% 110%,var(--sx-glow2) 0,transparent 55%),var(--sx-page);
  border:1px solid var(--ln);border-radius:20px;padding:16px;color-scheme:var(--sx-scheme)}
#t-statistics *{min-width:0}
.sx-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.sx-top h3{font-size:20px;letter-spacing:-.01em;margin:0}
.sx-live{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--mu)}
.sx-live i{width:8px;height:8px;border-radius:50%;background:#0aac23;animation:sxp 1.8s infinite}
.sx-live.off i{background:#eb6263;animation:none}
@keyframes sxp{0%{box-shadow:0 0 0 0 #0aac2388}100%{box-shadow:0 0 0 10px transparent}}
.sx-nav{display:flex;gap:4px;width:100%;margin-bottom:12px;justify-content:space-between;scrollbar-width:none;background:var(--sx-inset);border:1px solid var(--ln);border-radius:99px;padding:4px;overflow-x:auto;max-width:100%}
.sx-nav button,.sx-chip,.sx-btn{border:0;background:none;color:var(--mu);font:600 13px/1 inherit;font-family:inherit;padding:8px 13px;border-radius:99px;cursor:pointer;white-space:nowrap}
.sx-nav button{flex:none}
.sx-nav button.on{background:var(--b);color:#fff}
.sx-nav button:focus-visible,.sx-chip:focus-visible,.sx-btn:focus-visible{outline:2px solid var(--sx-focus);outline-offset:1px}
.sx-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}
.sx-c{grid-column:span 6;background:linear-gradient(180deg,var(--sx-card2) 0,var(--sx-card) 70px);border:1px solid var(--ln);border-radius:16px;padding:14px;position:relative}
.sx-c.w{grid-column:span 12}.sx-c.w8{grid-column:span 8}.sx-c.w4{grid-column:span 4}
.sx-c h4{font-size:14px;font-weight:650;margin:0 78px 2px 0}
#sx-lang{margin-left:auto;width:auto;background:var(--sx-inset);color:var(--tx);border:1px solid var(--ln);border-radius:99px;padding:6px 10px;font:600 12.5px/1.2 inherit;font-family:inherit;cursor:pointer}
.sx-c .sub{font-size:12px;color:var(--mu);margin-bottom:10px}
.sx-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:12px}
.sx-t{background:linear-gradient(160deg,var(--sx-tile),var(--sx-card));border:1px solid var(--ln);border-radius:16px;padding:12px 14px}
.sx-t span{display:block;font-size:12px;color:var(--mu)}
.sx-t b{display:block;font-size:26px;font-weight:680;letter-spacing:-.02em;line-height:1.25}
.sx-t b small{font-size:13px;font-weight:600;color:var(--mu);letter-spacing:0}
.sx-t em{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;font-style:normal;font-size:12px;line-height:1.35;color:var(--mu);overflow:hidden;overflow-wrap:anywhere}
@media(max-width:900px){.sx-c,.sx-c.w8,.sx-c.w4{grid-column:span 12}}
@media(max-width:520px){#t-statistics{padding:10px;border-radius:14px}.sx-tiles{grid-template-columns:1fr 1fr}.sx-t b{font-size:21px}
  .sx-ev.pk{grid-template-columns:58px 1fr 34px 58px;gap:2px 8px}.sx-ev.pk .fr{grid-column:2/5;grid-row:2;color:var(--mu)}}
#t-statistics canvas{height:auto;border-radius:12px;touch-action:none}
.sx-c svg{display:block;width:100%;overflow:visible}
.sx-c svg text{fill:var(--mu);font-size:11px;font-family:inherit}
.sx-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mu);margin-top:8px}
.sx-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.sx-tb{position:absolute;top:10px;right:10px;font-size:11.5px;color:var(--mu);background:none;border:1px solid var(--ln);border-radius:8px;padding:3px 8px;cursor:pointer}
.sx-scroll{max-height:330px;overflow:auto}
.sx-c table{width:100%;border-collapse:collapse;font-size:12.5px}
.sx-c th{position:sticky;top:0;background:var(--sx-head);text-align:left;font-weight:600;color:var(--mu);padding:7px 8px;white-space:nowrap;z-index:1}
.sx-c td{padding:7px 8px;border-top:1px solid var(--sx-rule);white-space:nowrap;font-variant-numeric:tabular-nums}
.sx-c th[data-s]{cursor:pointer}.sx-c tr[data-k]{cursor:pointer}.sx-c tr[data-k]:hover td{background:var(--sx-hover)}
.sx-nm{max-width:240px;overflow:hidden;text-overflow:ellipsis}
.sx-hide{display:none}.sx-expl{font-size:13px;line-height:1.5;color:var(--sx-soft);margin:10px 0 0}.sx-tag{font-size:10.5px;font-weight:650;border:1px solid var(--ln);border-radius:99px;padding:1px 7px;margin-left:6px;color:var(--tx)}
.sx-ev{display:grid;grid-template-columns:62px 122px 44px minmax(0,1fr) 74px;gap:8px;align-items:center;font-size:12.5px;padding:6px 4px;border-top:1px solid var(--sx-rule);font-variant-numeric:tabular-nums}
.sx-ev.new{animation:sxn 1.4s}
@keyframes sxn{0%{background:#338ced55}100%{background:transparent}}
.sx-ev div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sx-ev .m{color:var(--mu)}
.sx-row{display:grid;grid-template-columns:minmax(70px,136px) 1fr 92px;gap:10px;align-items:center;font-size:12.5px;padding:4px 0}
.sx-row u{display:block;height:10px;border-radius:0 4px 4px 0;background:var(--b);min-width:2px;text-decoration:none}
.sx-row div:last-child{text-align:right;font-variant-numeric:tabular-nums}
.sx-row div:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sx-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.sx-chip,.sx-btn{border:1px solid var(--ln);padding:7px 11px;font-size:12.5px;background:var(--sx-inset);display:inline-flex;gap:7px;align-items:center}
.sx-chip.on,.sx-btn:hover{color:var(--tx);border-color:var(--sx-edge)}.sx-chip:not(.on){opacity:.55}
#sx-filter{position:sticky;top:var(--sx-top,8px);z-index:6;width:fit-content;max-width:100%;margin-bottom:12px;gap:8px 12px;flex-wrap:nowrap}#sx-fn{font-size:12.5px;line-height:1.4;color:var(--sx-soft);margin:0 2px 12px}
.sx-sw{display:inline-flex;max-width:100%;overflow-x:auto;scrollbar-width:none;gap:3px;padding:4px;background:var(--sx-inset);border:1px solid var(--ln);border-radius:14px;box-shadow:0 4px 14px var(--sx-shade)}
.sx-sw button{border:0;background:none;color:var(--mu);font:650 14px/1 inherit;font-family:inherit;flex:none;padding:10px 16px;border-radius:10px;cursor:pointer;white-space:nowrap;display:flex;gap:8px;align-items:center;transition:background .15s}
.sx-sw i{width:10px;height:10px;border-radius:3px}.sx-sw small{font-size:11px;font-weight:500;color:var(--mu)}.sx-sw button:hover{color:var(--tx)}.sx-sw button:focus-visible{outline:2px solid var(--sx-focus);outline-offset:-2px}
.sx-sw button.on{color:var(--tx);background:color-mix(in srgb,var(--c) 30%,var(--sx-card));box-shadow:inset 0 0 0 1.5px var(--c)}
@media(max-width:520px){.sx-sw button{padding:10px 12px}}
.sx-map{position:relative}.sx-map canvas{width:100%;cursor:grab;display:block;border:1px solid var(--ln)}
.sx-info{position:absolute;left:12px;bottom:12px;width:270px;max-width:calc(100% - 24px);background:var(--sx-pop);border:1px solid var(--sx-edge);border-radius:14px;padding:12px;font-size:12.5px}
.sx-info b{font-size:14.5px;display:block;overflow:hidden;text-overflow:ellipsis;padding-right:20px}
.sx-info p{display:flex;justify-content:space-between;gap:10px;margin-top:4px;color:var(--mu)}.sx-info p span{color:var(--tx);text-align:right}
.sx-info button{position:absolute;right:8px;top:6px;border:0;background:none;color:var(--mu);font-size:18px;cursor:pointer}
.sx-zoom{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:6px}
.sx-zoom button{width:34px;height:34px;border-radius:10px;border:1px solid var(--ln);background:var(--sx-pop);color:var(--tx);font-size:17px;cursor:pointer}
.sx-att{position:absolute;right:12px;bottom:6px;font-size:10.5px;color:var(--sx-soft);background:var(--sx-pop);border-radius:6px;padding:1px 6px}
.sx-att a{color:inherit}
.sx-tip{position:fixed;z-index:60;pointer-events:none;background:var(--sx-pop);color:var(--sx-text);border:1px solid var(--sx-edge);border-radius:10px;padding:7px 10px;font-size:12px;white-space:pre-line;display:none;max-width:260px}
.sx-c input{width:auto!important;flex:1;max-width:260px;background:var(--sx-inset)!important;color:var(--tx)!important;border-color:var(--ln)!important}
.sx-empty{color:var(--mu);font-size:13px;padding:22px 4px;text-align:center}
.sx-intro{font-size:13.5px;line-height:1.5;color:var(--sx-soft);margin:0 2px 14px;max-width:88ch}
.sx-big{font-size:24px;font-weight:700;letter-spacing:-.02em}
.sx-score{display:flex;gap:18px;align-items:center}.sx-score p{font-size:13.5px;line-height:1.5;color:var(--sx-soft);margin:6px 0 0}
.sx-c svg.sx-gauge{width:150px;flex:none}.sx-arc{transition:stroke-dasharray .9s;animation:sxa 1.1s ease-out}
@keyframes sxa{from{stroke-dasharray:0 340}}
.sx-part,.sx-note,.sx-flow{display:grid;width:100%;text-align:left;border:0;background:none;color:var(--tx);font:inherit;font-size:13px;cursor:pointer;border-radius:10px;padding:8px}
.sx-part:hover,.sx-note:hover,.sx-flow:hover{background:var(--sx-hover)}.sx-part:focus-visible,.sx-note:focus-visible,.sx-flow:focus-visible{outline:2px solid var(--sx-focus)}
.sx-part{grid-template-columns:1fr auto;gap:4px 10px}.sx-part .a{font-weight:650}.sx-part .b{font-size:12px;font-weight:600}.sx-part .b i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.sx-part .m{grid-column:1/3;height:5px;border-radius:9px;background:var(--sx-track);overflow:hidden}.sx-part .m u{display:block;height:100%;border-radius:9px;transition:width .9s}.sx-part .c{grid-column:1/3;font-size:12px;color:var(--mu)}
.sx-note{grid-template-columns:24px 1fr 10px;gap:10px;align-items:center;font-size:13.5px;line-height:1.4;border-top:1px solid var(--sx-rule);border-radius:0;padding:10px 6px}.sx-note:first-child{border-top:0}
.sx-note i{width:22px;height:22px;border-radius:50%;color:#fff;font:700 13px/22px system-ui;text-align:center}.sx-note em{color:var(--mu);font-style:normal;font-size:18px}
.sx-c details summary{cursor:pointer;font-size:14px;font-weight:650}.sx-c dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 24px;margin:8px 0 0}
.sx-note b{font-weight:600}.sx-more{padding:2px 6px 12px 40px;font-size:13px;line-height:1.5;color:var(--sx-soft)}.sx-more p{margin:0 0 8px}.sx-more .care{color:var(--sx-care)}.sx-more code,.sx-undo code{background:var(--sx-inset);border:1px solid var(--ln);border-radius:7px;padding:3px 7px;font-size:12px;color:var(--tx)}
.sx-more .sx-bar{margin:10px 0 0}.sx-btn.go{background:var(--b);color:#fff;border-color:var(--b)}.sx-btn:disabled{opacity:.6;cursor:default}
.sx-ok{margin-top:8px;border-top:1px solid var(--sx-rule);padding:8px 6px 0}.sx-c .sx-ok summary{font-size:12.5px;font-weight:600;color:var(--mu)}.sx-ok p{font-size:12.5px;color:var(--sx-soft);margin:7px 0 0}
.sx-undo{display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px;border-top:1px solid var(--sx-rule);padding-top:9px;margin-top:9px}
#sx-ov-words{display:block;columns:2 300px;column-gap:28px}#sx-ov-words dt{font-weight:650;font-size:13px;margin-top:10px;break-after:avoid}#sx-ov-words dd{margin:2px 0 0;font-size:13px;color:var(--sx-soft);line-height:1.45;break-inside:avoid}
.sx-flow{grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;border-left:3px solid transparent}.sx-flow.on{background:var(--sx-pick);border-left-color:#338ced}.sx-flow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sx-flow em{font-style:normal;color:var(--mu);font-size:12px}.sx-flow small{color:var(--mu);font-size:12px}.sx-flow i{display:flex;gap:4px;justify-content:flex-end;align-items:center}.sx-flow u{width:9px;height:9px;border-radius:3px}
.sx-sel{width:auto;max-width:62%;background:var(--sx-inset);color:var(--tx);border:1px solid var(--ln);border-radius:10px;padding:8px 10px;font-size:13px!important;font-weight:600}
#sx-ha{overflow-wrap:anywhere}@media(max-width:520px){.sx-sel{max-width:100%;width:100%}.sx-ctl:has(.sx-sel){flex-wrap:wrap}.sx-ctl:has(.sx-sel) label{flex-basis:100%!important}}
.sx-ctl{display:flex;gap:10px;align-items:center;margin:10px 0}.sx-c .sx-ctl input{flex:1;max-width:none;padding:0;accent-color:#338ced}
.sx-fun{position:relative;height:38px;margin-bottom:6px;border-radius:9px;background:var(--sx-track2);overflow:hidden;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:13px}
.sx-fun div{position:absolute;left:0;top:0;bottom:0;border-radius:9px;opacity:.75;transition:width .9s}.sx-fun span,.sx-fun b{position:relative;text-shadow:0 1px 3px var(--sx-halo),0 0 2px var(--sx-halo)}
@media(max-width:520px){.sx-score{flex-direction:column;text-align:center;gap:4px}.sx-big{font-size:21px}}
@media(max-width:900px){.sx-c.last{order:2}.sx-c.last .sx-scroll{max-height:300px!important}}
@media(prefers-reduced-motion:reduce){.sx-live i,.sx-ev.new,.sx-arc{animation:none}.sx-part u,.sx-fun div,.sx-arc{transition:none}}
`;

/* ---------- light and dark ----------
   The page around this tab decides: the web portal (which follows the system) or, in Home
   Assistant, its theme. theme() looks at how bright that page's background is and follows
   every change. Each colour that depends on the background has one name here, [dark, light]:
   var(--sx-NAME) in the CSS above, INK.NAME in the drawing code. Colours with a meaning of
   their own (spreading factors, good / fair / bad) are the same in both. */
var PAL={
  scheme:["dark","light"],page:["#090e16","#f4f6f8"],glow1:["#16315a","#dbe8fb"],glow2:["#0c3a3a","#dcf1ee"],
  card:["#0f1722","#ffffff"],card2:["#152031","#ffffff"],tile:["#17243a","#ffffff"],head:["#131d2c","#f4f7fb"],pop:["#0c1421f2","#fffffff5"],inset:["#0b1220","#eaeff5"],
  line:["#22304a","#d8e0ea"],rule:["#1b2639","#e6ebf2"],edge:["#3d5680","#93a8c4"],hover:["#1a2740","#eaf2fd"],pick:["#17325a","#d9e9fd"],track:["#1d2a40","#dfe6ef"],track2:["#121c2b","#e6ecf4"],
  text:["#e8eef7","#1a2330"],soft:["#b9c6d8","#3f4d64"],mute:["#93a1b5","#5a6880"],dimtext:["#7c8ca3","#77869c"],care:["#e3c58b","#7a4f00"],warn:["#f0a35e","#9c4600"],
  focus:["#84b9f3","#1f6bd0"],shade:["#0007","#1a233026"],halo:["#0a111bdd","#fffffff0"],
  canvas:["#0a111b","#f1f5fa"],grid:["#1e2a3e","#dde4ed"],cell:["#121b29","#edf1f6"],none:["#5f7596","#8797ad"],dim:["#33445f","#b7c4d6"],
  glow3:["#16315a88","#cfe2fbcc"],glow4:["#16315a00","#cfe2fb00"],me:["#ffffff","#1a2330"],known:["#6aabf1","#4a97e8"],unknown:["#4a6a95","#3b5579"],sent:["#dfe7f2","#46566f"],
  ring:["#1f3d5c","#bccfe6"],ring2:["#5f8fc455","#3f74b266"],ray:["#16283d","#dbe5f0"],band:["rgba(232,238,247,.09)","rgba(26,35,48,.08)"],mark:["rgba(232,238,247,.55)","rgba(112,134,166,.95)"],
  // more is brighter on dark, darker on light
  blues:[["#1757ac","#2370cd","#338ced","#6aabf1","#9dc8f7","#cce3fd"],["#a5caf6","#7ab1f1","#4a97e8","#2370cd","#1757ac","#0e3d7e"]],
  heat:[["#0e3d7e","#1757ac","#2370cd","#338ced","#6aabf1","#9dc8f7","#cce3fd"],["#dceafc","#b9d5f8","#8ebdf3","#5b9fec","#338ced","#2370cd","#1757ac"]],
  steps:[["#5f7596","#1757ac","#338ced","#9dc8f7"],["#b4c2d5","#8ebdf3","#a5caf6","#c6defa"]]};
var INK={},sheet;
function theme(){
  var c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[0,0,0],i=c[3]!=="0"&&c[0]*.3+c[1]*.59+c[2]*.11>140?1:0,v="";
  if(INK.scheme===PAL.scheme[i])return;
  for(var k in PAL){INK[k]=PAL[k][i];if(typeof INK[k]==="string")v+="--sx-"+k+":"+INK[k]+";"}
  DEV[4].c=INK.sent;sheet.textContent=":root{"+v+"}"+CSS;
  if(on)draw();
}

/* ---------- language ----------
   T("English text {0}", value) is the text in the chosen language. The English text itself
   is the key; webui/lang/de.json, sk.json and hu.json translate it, and what is missing
   there stays English. {0}, {1} are the values. "one packet|{0} packets" has one form per
   plural, chosen by the first value (de like English, sk 1 / 2-4 / 5 and more, hu just one).
   K() only marks a text that is translated later with T(variable). Both need a plain "..."
   literal: scripts/generate_statistics_ui.py checks every language against them.
   Texts are plain or carry <b>; values that come from the mesh go through esc(). */
var LANGS=[["en","English"],["de","Deutsch"],["sk","Slovenčina"],["hu","Magyar"]],LG="en",LOC,TR={},POINT=".",PC="%";
function K(s){return s}
function T(k){
  var a=arguments,n=a[1],own=Object.prototype.hasOwnProperty.call(TR,k),f=(own?TR[k]:k).split("|"),i=n===1?0:own&&LG==="sk"&&n>4||own&&LG==="sk"&&n<1?2:1;
  return f[Math.min(i,f.length-1)].replace(/\{(\d)\}/g,function(_,j){var v=a[+j+1];return typeof v==="number"?num(v):v==null?"—":v});
}
function dec(v,d){return v.toFixed(d).replace(".",POINT)}
function lc(v){return String(v).replace(".",POINT)}
function pc(v,d){return dec(v,d||0)+PC}
function db(v){return dec(v,1)+" dB"}
function typ(i){return T(TYPES[i])}
function pks(n){return T("{0} packet|{0} packets",n)}
function thead(a){return"<tr>"+a.map(function(h){return"<th>"+h+"</th>"}).join("")+"</tr>"}
function browserLang(){var a=navigator.languages||[navigator.language];for(var i=0;i<a.length;i++){var l=String(a[i]).slice(0,2).toLowerCase();if(LANGS.some(function(x){return x[0]===l}))return l}return"en"}
function setLang(l){   // resolves when the texts are there; English is in this file
  return(l==="en"?Promise.resolve({}):api("/statistics.js?lang="+l,{timeout:12000,cache:"no-cache"})).then(function(d){
    TR=d;LG=l;POINT=l==="en"?".":",";PC=l==="de"||l==="sk"?"\u00a0%":"%";
    LOC=(navigator.languages||[]).filter(function(x){return x.slice(0,2)===l})[0]||(l==="en"?"en-GB":l);root.lang=l});
}

/* ---------- constants ---------- */
var TYPES=[K("Request"),K("Response"),K("Text message"),K("Confirmation"),K("Advert"),K("Group text"),K("Group data"),K("Anonymous request"),K("Path"),K("Trace"),K("Multipart"),K("Control"),"Type 12","Type 13","Type 14",K("Custom")];
// Colour AND shape per device type, so neither has to be told apart alone.
var DEV={2:{n:K("Repeater"),p:K("Repeaters"),q:K("{0} repeater|{0} repeaters"),c:"#338ced",s:"diamond"},1:{n:K("Companion"),p:K("Companions"),q:K("{0} companion|{0} companions"),c:"#e76624",s:"circle"},
  3:{n:K("Room server"),p:K("Room servers"),q:K("{0} room server|{0} room servers"),c:"#00a888",s:"square"},4:{n:K("Sensor"),p:K("Sensors"),q:K("{0} sensor|{0} sensors"),c:"#dfe7f2",s:"triangle"},0:{n:K("Other"),p:K("Other"),c:"#93a1b5",s:"circle"}};
// A spreading factor keeps its colour whatever else is shown.
var SFC={0:"#93a1b5",7:"#338ced",8:"#e76624",9:"#00a888",10:"#d28e05",11:"#e24d8b",12:"#0aac23",5:"#9887ef",6:"#eb6263"};
var VIEWS=[["overview",K("Overview")],["improve",K("Improve")],["live",K("Live")],["map",K("Map")],["replay",K("Replay")],["network",K("Network")],["repeater",K("My repeater")],["airtime",K("Airtime")],["traffic",K("Traffic")],["radio",K("Radio")],["spectrum",K("Spectrum")],["nodes",K("Nodes")],["health",K("Device")]];
// One plain sentence or two per view: what is to be seen here.
var INTRO={overview:"",
  improve:K("What you could do to make this repeater safer and more useful, based on its settings and on what it has heard."),
  spectrum:K("The radio waves around your node as they happen. Each line of the picture is one look at all frequencies: the brighter, the stronger. The node looks around only between packets, so it keeps receiving and repeating."),
  live:K("Every packet your node hears, the moment it arrives."),
  map:K("Everyone who announced a position. Tap a symbol for details. While you watch, packets run along the relays they came through."),
  replay:K("In a mesh, one packet travels many ways at once. Choose a packet and watch how it spread until it reached you, slowed down so that you can follow it."),
  network:K("Who passes packets to whom. Your node is in the middle; thicker lines carry more packets. An orange ring marks relays that bring you more than a fifth of the relayed packets. Point at a relay to see its connections."),
  repeater:K("Does your repeater make a difference? This compares every packet you passed on with what the others did."),
  airtime:K("Nodes that hear each other have to take turns sending, so airtime is what a mesh runs out of first. This is where it goes."),
  traffic:K("How much is going on, when, and what kind of packets they are."),
  radio:K("How well your antenna hears, in which direction, and how noisy the surroundings are."),
  nodes:K("Everyone your node has heard announce themselves. Tap a row to see it on the map, tap a heading to sort."),
  health:K("The device itself: power, memory, network and the MQTT servers."),
  smart:K("Connect this repeater to Home Assistant, and choose what its light and its screen do.")};
var WHOLE={spectrum:1,health:1};   // views about the device as a whole: the switch changes nothing there
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- state ---------- */
var on=false,view="overview",timer=0,raf=0,busy=false,offset=0;
var L=null,N=null,H=null,S=null,evs=[],rates=[],due={nodes:0,history:0,stats:0,flows:0,all:0};
var home=null,byKey={},tables={},sortBy="l",sortDir=-1,find="",lastSeq=0;
var root;
var F=0; // the switch at the top: only this spreading factor, 0 = all together

/* ---------- per spreading factor ----------
   One switch, F, for every view. The node counts everything per SF. "All" is always the
   sum over every SF it receives, main and extra; with F set only that SF is used.
   Views never read N.nodes, L.fate, a slot's or an hour's totals directly for a number:
   nodes(), fate(), txAir(), txCount() and hourRep() know about F. What a node with an
   older firmware does not count per SF is null and shown as "—". */
function mainSf(){return st.cfg?st.cfg.radio.sf:0}
function sfName(f){return f?"SF"+f:T("SF unknown")}
function sfAll(){   // set up on this node, plus whatever was received earlier
  var a=[mainSf()].concat((String(st.cfg&&st.cfg.radio.extra_sf||"").match(/\d+/g)||[]).map(Number));
  if(L)L.sfs.forEach(function(x){a.push(x.sf)});
  return a.filter(function(v,i){return a.indexOf(v)===i}).sort(function(x,y){return(x||99)-(y||99)});
}
function sfOn(){return F?[F]:sfAll()}
function hit(f){return!F||f===F}
function per(f){return L.sfs.filter(function(x){return x.sf===f})[0]}
function sum(a){return a.reduce(function(x,y){return x+y},0)}
function tot(k){return sum(L.sfs.filter(function(x){return hit(x.sf)}).map(function(x){return x[k]}))}
function totArr(k,n){var o=[];for(var i=0;i<n;i++)o.push(sum(L.sfs.filter(function(x){return hit(x.sf)}).map(function(x){return x[k][i]})));return o}
// One stacked series per SF, or a single one while filtered.
function sfSeries(get){return sfOn().map(function(f){return{sf:f,name:sfName(f),color:SFC[f],vals:get(f)}}).filter(function(x){return x.vals.some(function(v){return v})})}
function parts(series,i){return series.length>1?series.map(function(x){return"\n"+x.name+": "+x.vals[i]}).join(""):""}
function rowSum(list,i){return sum((list||[]).filter(function(x){return hit(x[0])}).map(function(x){return x[i]}))}   // [[sf,...],...]
function rowSf(list,f,i){var x=(list||[]).filter(function(x){return x[0]===f})[0];return x?x[i]:0}
function heardOn(n){return!F||!!(n.sm&(1<<F))}
// The nodes heard on F, with what is known about them on F. n.s: see nodesJson() in NodeStatistics.h.
var seenBy={};
function nodes(){
  if(!F||!N)return N?N.nodes:[];
  if(seenBy.of!==N||seenBy.f!==F)seenBy={of:N,f:F,list:N.nodes.filter(heardOn).map(function(n){
    if(!n.s)return n;                 // heard on this SF only (or by a node that cannot tell)
    var v=n.s.filter(function(x){return x[0]===F})[0],o={};Object.keys(n).forEach(function(k){o[k]=n[k]});
    ["d","ld","snr","best","rssi","sp"].forEach(function(k){delete o[k]});o.l=0;o.c=0;
    if(v){o.f1=v[1];o.l=v[2];o.c=v[3];o.h=v[4];if(v[5]){o.d=v[5];o.ld=v[6];o.snr=v[7];o.best=v[8];o.rssi=v[9];o.sp=v[10]}}
    return o})};
  return seenBy.list}
// Sent in one 5-minute slot, as [packets, ms on the air].
function sent(s){if(!F)return[s[1],s[4]];return s[9]?[rowSf(s[9],F,1),rowSf(s[9],F,2)]:null}
function txCount(s){var x=sent(s);return x?x[0]:null}
function txAir(s){var x=sent(s);return x?x[1]:null}
// Repeated in one hour, as [repeated, first, carried on].
function hourRep(x){if(!F)return[x[2]||0,x[3]||0,x[4]||0];return x[5]?[rowSf(x[5],F,1),rowSf(x[5],F,2),rowSf(x[5],F,3)]:null}
function bySf(){return F&&(L.by||[]).filter(function(x){return x[0]===F})[0]||null}   // since L.split: [sf,floods,crossed,repeated,first,carried on]
function crossing(){if(!F)return[L.crossed,L.floods];var b=bySf();return b?[b[2],b[1]]:[0,0]}
function onSf(all,one){return F?T(one,"SF"+F):T(all)}
function splitLate(){return!!(L&&L.split&&L.split-L.since>3600)}   // counting per SF began later than the rest
function whole(e){return F?T("whole device, the same for every SF"):e}

/* ---------- small helpers ---------- */
function q(s){return root.querySelector(s)}
function dev(t){return DEV[t]||DEV[0]}
function num(n){return n==null?"—":n>=1e6?T("{0}M",dec(n/1e6,1)):n>=1e4?T("{0}k",dec(n/1e3,1)):lc(n)}
function two(n){return(n<10?"0":"")+n}
function hm(t){var d=new Date(t*1e3);return two(d.getHours())+":"+two(d.getMinutes())}
function hms(t){if(!t)return"—";return hm(t)+":"+two(new Date(t*1e3).getSeconds())}
function day(t){return new Date(t*1e3).toLocaleDateString(LOC,{weekday:"short",day:"numeric",month:"short"})}
function when(t){return t?day(t)+", "+hm(t):"—"}
function nowS(){return Date.now()/1e3+offset}
function ago(t){if(!t)return"—";var s=Math.max(0,nowS()-t);return s<60?T("just now"):s<3600?T("{0} min ago",Math.floor(s/60)):s<86400?T("{0} h ago",Math.floor(s/3600)):T("{0} d ago",Math.floor(s/86400))}
function km(a){if(!home||a.lat==null)return null;
  var r=Math.PI/180,x=Math.sin((a.lat-home.lat)*r/2),y=Math.sin((a.lon-home.lon)*r/2);
  return 12742*Math.asin(Math.min(1,Math.sqrt(x*x+Math.cos(a.lat*r)*Math.cos(home.lat*r)*y*y)))}
function kms(d){return d==null?"—":kmn(d)+" km"}
function kmn(d){return d<10?dec(d,1):String(Math.round(d))}
function nm(n){return n.n||n.k.slice(0,8)}
function icon(t){var d=dev(t),p={diamond:'<path d="M6 0 12 6 6 12 0 6z"',circle:'<circle cx="6" cy="6" r="5.4"',square:'<rect x="1" y="1" width="10" height="10" rx="2"',triangle:'<path d="M6 .5 12 11.5H0z"'}[d.s];
  return'<svg viewBox="0 0 12 12" style="width:12px;height:12px;display:inline-block;flex:none;vertical-align:-1px" aria-hidden="true">'+p+' fill="'+d.c+'"/></svg>'}
function snrCol(s){return INK.blues[Math.max(0,Math.min(5,Math.floor((s+15)/5)))]}
// Paths carry only the first 1-3 bytes of a node's key, so a hash can fit several nodes.
function who(hash){
  if(isMe(hash))return{one:null,label:T("This node")};
  var c=N?N.nodes.filter(function(n){return n.k.indexOf(hash)===0&&(n.t===2||n.t===3)}):[];
  var m=Math.max(c.length,fits[hash]||0);      // relays that never told their name count too
  return{one:c.length===1&&m===1?c[0]:null,label:m>1?T("{1} ({0} possible)",m,hash):c.length?nm(c[0]):hash};
}
function hops(p,size){var a=[];for(var i=0;size&&i<p.length;i+=size*2)a.push(p.substr(i,size*2));return a}
function card(id,title,sub,cls){return'<div class="sx-c '+(cls||"")+'"><h4>'+title+'</h4><div class="sub">'+(sub||"")+'</div><div id="sx-'+id+'"></div></div>'}
function tile(l,v,u,e){return'<div class="sx-t"><span>'+l+'</span><b>'+v+(u?" <small>"+u+"</small>":"")+'</b><em>'+(e||"&nbsp;")+'</em></div>'}
function empty(t){return'<div class="sx-empty">'+t+'</div>'}
function sub(id,t){var e=q("#sx-"+id).closest(".sx-c").querySelector(".sub");if(e.textContent!==t)e.textContent=t}
function put(id,html){var e=q("#sx-"+id);if(e&&e._h!==html){e._h=html;e.innerHTML=html}return e}

/* ---------- charts (SVG) ---------- */
// Every chart can be switched to a table of the same numbers.
function chart(id,html,head,rows){
  var e=q("#sx-"+id);if(!e)return;
  var c=e.closest(".sx-c"),b=c.querySelector(".sx-tb");
  if(!b){b=document.createElement("button");b.className="sx-tb";b.textContent=T("Table");c.appendChild(b);
    b.onclick=function(){tables[id]=!tables[id];b.textContent=tables[id]?T("Chart"):T("Table");draw()}}
  if(tables[id])put(id,'<div class="sx-scroll"><table><tr>'+head.map(function(h){return"<th>"+esc(h)+"</th>"}).join("")+"</tr>"
    +rows.map(function(r){return"<tr>"+r.map(function(v){return"<td>"+esc(v==null?"—":typeof v==="number"?lc(v):v)+"</td>"}).join("")+"</tr>"}).join("")+"</table></div>");
  else put(id,html);
}
function nice(m){if(m<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(m))),f=m/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p}
function axis(m){if(m<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(m))),f=m/p;return[1,1.2,1.6,2,3,4,5,6,8,10].filter(function(x){return f<=x+1e-9})[0]*p}
function width(id){var e=q("#sx-"+id);return e?Math.max(260,e.clientWidth):600}
function legend(items){return'<div class="sx-leg">'+items.map(function(i){return'<span><i style="background:'+i[1]+'"></i>'+esc(i[0])+"</span>"}).join("")+"</div>"}
function yAxis(w,h,l,lo,hi,fmt){var s="";for(var i=0;i<=2;i++){var v=lo+(hi-lo)*i/2,y=h-(h-8)*i/2;
  s+='<line x1="'+l+'" x2="'+w+'" y1="'+y+'" y2="'+y+'" stroke="'+INK.grid+'"/><text x="'+(l-7)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(v)+"</text>"}return s}
// series: [{name,color,vals}], stacked; labels sparse below, tips per column
function bars(id,series,labels,tips,opt){
  opt=opt||{};var w=width(id),h=opt.h||190,l=38,n=labels.length,step=(w-l)/n,bw=Math.max(1,Math.min(26,step-(step>5?2:.6)));
  var tot=labels.map(function(_,i){return series.reduce(function(a,s){return a+(s.vals[i]||0)},0)}),mk=opt.marks||[],top=axis(Math.max.apply(null,tot.concat(1,mk.filter(Number))));
  var s='<svg viewBox="0 0 '+w+" "+(h+20)+'" height="'+(h+20)+'" role="img">'+yAxis(w,h,l,0,top,opt.fmt||function(v){return num(Math.round(v*10)/10)});
  for(var i=0;i<n;i++){var y=h,x=l+i*step+(step-bw)/2,last=-1;
    series.forEach(function(r,j){if(r.vals[i])last=j});
    series.forEach(function(r,j){var v=r.vals[i]||0;if(!v)return;var bh=v/top*(h-8),g=j<last&&bh>4?2:0,rr=j===last?Math.min(4,bw/2,bh):0;
      s+='<path d="M'+x+" "+y+"V"+(y-bh+g+rr)+(rr?"q0 "+-rr+" "+rr+" "+-rr:"")+"H"+(x+bw-rr)+(rr?"q"+rr+" 0 "+rr+" "+rr:"")+"V"+y+'z" fill="'+r.color+'"/>';y-=bh});
    s+='<rect x="'+(l+i*step)+'" y="0" width="'+step+'" height="'+h+'" fill="transparent" data-tip="'+esc(tips[i])+'"/>';
    if(mk[i]!=null){var my=h-mk[i]/top*(h-8);s+='<rect x="'+(l+i*step+1)+'" y="'+(my-1.5)+'" width="'+(step-2)+'" height="3" rx="1.5" fill="'+INK.text+'" stroke="'+INK.card+'" pointer-events="none"/>'}
    if(labels[i])s+='<text x="'+(l+i*step+step/2)+'" y="'+(h+16)+'" text-anchor="middle">'+esc(labels[i])+"</text>";
  }
  return s+"</svg>"+(series.length>1?legend(series.map(function(r){return[r.name,r.color]})):"");
}
// series: [{name,color,vals (null = gap)}] over times
function lines(id,series,times,opt){
  var w=width(id),h=opt.h||170,l=46,all=[],s;
  series.forEach(function(r){r.vals.forEach(function(v){if(v!=null)all.push(v)})});
  if(all.length<2)return empty(T("Not enough data yet. A value is stored every 5 minutes."));
  var lo=opt.zero?0:Math.min.apply(null,all),hi=Math.max.apply(null,all);
  if(opt.zero)hi=axis(hi||1);else{var pad=Math.max(opt.pad||1,(hi-lo)*.12);lo-=pad;hi+=pad}
  var t0=times[0],t1=times[times.length-1],X=function(t){return l+(t-t0)/Math.max(1,t1-t0)*(w-l-6)},Y=function(v){return h-(v-lo)/(hi-lo)*(h-8)};
  s='<svg viewBox="0 0 '+w+" "+(h+20)+'" height="'+(h+20)+'" role="img">'+yAxis(w,h,l,lo,hi,opt.fmt);
  series.forEach(function(r,k){var d="",a="",px=0,open=false,pt=0;
    r.vals.forEach(function(v,i){if(v==null)return;var x=X(times[i]),y=Y(v),gap=!open||times[i]-pt>(opt.gap||1200);
      if(gap&&open)a+="L"+px+" "+h+"z";
      d+=(gap?"M":"L")+x.toFixed(1)+" "+y.toFixed(1);a+=(gap?"M"+x.toFixed(1)+" "+h+"L":"L")+x.toFixed(1)+" "+y.toFixed(1);open=true;px=x.toFixed(1);pt=times[i]});
    if(series.length===1)s+='<path d="'+a+"L"+px+" "+h+'z" fill="'+r.color+'" opacity=".12"/>';
    s+='<path d="'+d+'" fill="none" stroke="'+r.color+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'});
  for(var g=0,by=opt.at&&w<560?4:1;g<=4;g+=by){var t=t0+(t1-t0)*g/4;s+='<text x="'+X(t)+'" y="'+(h+16)+'" text-anchor="'+(g===0?"start":g===4?"end":"middle")+'">'+(opt.at||hm)(t)+"</text>"}
  var cw=(w-l)/times.length;
  times.forEach(function(t,i){s+='<rect class="hv" x="'+(X(t)-cw/2)+'" y="0" width="'+Math.max(cw,3)+'" height="'+h+'" fill="transparent" data-x="'+X(t)+'" data-tip="'
    +esc((opt.at||hm)(t)+series.map(function(r){return r.vals[i]==null?"":"\n"+r.name+": "+opt.fmt(r.vals[i])}).join(""))+'"/>'});
  return s+'<line class="cross" y1="0" y2="'+h+'" stroke="'+INK.none+'" style="display:none"/></svg>'+(series.length>1?legend(series.map(function(r){return[r.name,r.color]})):"");
}
function ranked(rows,max){   // [label, value, text, tip]
  max=max||Math.max.apply(null,rows.map(function(r){return r[1]}).concat(1));
  return rows.map(function(r){return'<div class="sx-row" data-tip="'+esc(r[3]||r[0]+": "+r[2])+'"><div>'+esc(r[0])+'</div><div><span style="display:flex;gap:2px;min-width:8px;width:'+(r[1]/max*100).toFixed(1)+'%">'+(r[4]||[[1,"#338ced"]]).filter(function(x){return x[0]}).map(function(x){return'<u style="flex:'+x[0]+' 0 0;background:'+x[1]+'"></u>'}).join("")+"</span></div><div>"+esc(r[2])+"</div></div>"}).join("");
}
function pct(a,b){return b?pc(a/b*100,a/b<.1?1:0):"—"}

/* ---------- views ---------- */
var LAYOUT={
  overview:function(){return'<div class="sx-grid"><div class="sx-c"><h4>'+T("How is the mesh doing?")+'</h4><div class="sub">'+T("Seen from your node")+'</div><div id="sx-ov-score"></div><div id="sx-ov-parts" style="margin-top:10px"></div></div>'
    +'<div class="sx-c"><h4>'+T("Worth knowing")+'</h4><div class="sub">'+T("Tap a line to see more")+'</div><div id="sx-ov-note"></div></div></div><div class="sx-tiles" id="sx-ov-tiles" style="margin-top:12px"></div><div class="sx-grid"><div class="sx-c"><h4>'+T("Your mesh, live")+'</h4><div class="sub">'+T("You are in the middle; the dots are relays, the sparks are packets")+'</div><canvas id="sx-mini" style="width:100%"></canvas></div>'
    +card("ov-day",T("The last 24 hours"),T("Received packets per hour, compared with the days before"))+'<div class="sx-c w"><details><summary>'+T("New to this? What the words mean")+'</summary><dl id="sx-ov-words"></dl></details></div></div>'},
  replay:function(){return'<div class="sx-grid"><div class="sx-c w4 last"><h4>'+T("Recent packets")+'</h4><div class="sub">'+T("The more copies, the more there is to see")+'</div><div id="sx-rlist" class="sx-scroll" style="max-height:640px"></div></div><div class="sx-c w8"><h4 id="sx-rtitle">'+T("Choose a packet")+'</h4><div class="sub" id="sx-rsub"></div><canvas id="sx-stage" style="width:100%;touch-action:pan-y"></canvas>'
    +'<div class="sx-ctl"><button class="sx-btn" id="sx-rplay" style="min-width:88px;justify-content:center">'+T("Play")+'</button><input type="range" id="sx-rtime" min="0" max="1000" value="0" aria-label="'+T("Time")+'"><button class="sx-btn" id="sx-rmap">'+T("On the map")+'</button></div><div id="sx-rcopies" class="sx-scroll" style="max-height:240px"></div><div class="sub" style="margin:8px 0 0">'+T("The arrival times are measured. How the packet moved in between is estimated from its path.")+'</div></div></div>'},
  network:function(){return'<div class="sx-c w" style="margin-bottom:12px"><canvas id="sx-graph" style="width:100%"></canvas><div class="sx-leg" id="sx-gleg"></div></div><div class="sx-grid">'+card("dep",T("Relays you depend on"),T("Share of the relayed packets that reach you through each of them"))+card("trend",T("Links getting better or worse"),T("Average signal of the latest day compared with the days before"))
    +card("cross",T("Packets crossing between spreading factors"),T("Somebody receives on one and sends on another"),"w")+card("river",T("Who carries the traffic to you"),T("The last two relays of received flood packets. Wider = more packets."),"w")+card("relays",T("Relays you hear directly"),T("Last relay of the received flood packets"),"w")+"</div>"},
  repeater:function(){return'<div class="sx-c w" style="margin-bottom:12px"><h4>'+T("The verdict")+'</h4><div id="sx-verdict"></div></div><div class="sx-tiles" id="sx-rpt"></div><div class="sx-grid">'+card("funnel",T("From hearing to helping"),T("Since the statistics began"))+card("rph",T("Hour by hour"),T("Packets you repeated in the last 24 hours"))+card("rsf",T("By spreading factor"),"","w")+"</div>"},
  airtime:function(){return'<div class="sx-tiles" id="sx-at"></div><div class="sx-grid">'+card("atype",T("What uses the airtime"),T("By packet type, as received here"))+card("arel",T("Who uses the airtime"),T("The relays that sent it to you"))
    +card("adv",T("How often nodes announce themselves"),T("Adverts heard here. A few a day are enough; more only cost airtime."))+card("clk",T("Wrong clocks"),T("More than 5 minutes off. Messages from these nodes carry the wrong time."))+"</div>"},
  live:function(){return'<div class="sx-tiles" id="sx-hero"></div><div class="sx-grid"><div class="sx-c w"><h4>'+T("Packet rain")+'</h4><div class="sub">'+T("Every packet of the last 3 minutes. Higher = better signal, larger = longer packet, colour = spreading factor, pale = heard before.")+'</div><canvas id="sx-rain"></canvas><div id="sx-rainleg"></div></div>'
    +'<div class="sx-c w" id="sx-sfcard" style="display:none"><h4>'+T("Spreading factors compared")+'</h4><div class="sub">'+T("This node receives several spreading factors at once. Each one is a mesh of its own: packets are repeated only on the one they arrived on.")+'</div><div id="sx-sfs"></div></div>'
    +'<div class="sx-c w8"><h4>'+T("Live stream")+'</h4><div class="sub">'+T("Newest first")+'</div><div id="sx-stream" class="sx-scroll" style="max-height:420px"></div></div>'
    +card("records",T("Records"),T("Since the statistics began"),"w4")+"</div>"},
  map:function(){return'<div class="sx-c w"><div class="sx-bar" id="sx-mapbar"></div><div class="sx-map"><canvas id="sx-mapc"></canvas><div class="sx-zoom"><button data-z="1" aria-label="'+T("Zoom in")+'">+</button><button data-z="-1" aria-label="'+T("Zoom out")+'">−</button><button data-z="0" aria-label="'+T("Show all nodes")+'">⤢</button></div><div id="sx-info"></div><div class="sx-att" id="sx-att"></div></div><div class="sub" id="sx-mapnote" style="margin:10px 0 0"></div></div>'},
  traffic:function(){return'<div class="sx-grid">'+card("t24",T("Received packets, last 24 hours"),T("By spreading factor"),"w")+card("heat",T("The last 7 days"),T("Received packets per hour"),"w")+card("week",T("A typical week"),T("When it is usually busy"),"w")
    +card("types",T("Packet types"),T("All received packets"))+card("hops",T("How far packets travelled"),T("Relays passed before reaching this node (flood packets)"))+card("mix",T("Traffic mix"),T("Since the statistics began"),"w")+"</div>"},
  radio:function(){return'<div class="sx-tiles" id="sx-rtiles"></div><div class="sx-grid">'+card("air",T("Airtime"),T("Share of time spent sending and receiving"))+card("noise",T("Noise floor"),T("Lower is better"))
    +card("fail",T("Failed receptions, last 24 hours"),T("Packets whose start was understood, but not the rest"),"w sx-hide")+card("fweek",T("Share of failed receptions, last 7 days"),T("Per hour, of all packets that began"),"w sx-hide")
    +card("scatter",T("Signal of recent packets"),T("RSSI and SNR of each packet"))+card("comp",T("Range by direction"),T("How far you hear without a relay in between"))+card("hist",T("Signal quality"),T("Received packets by SNR"))+card("asnr",T("Average SNR"),T("Last 24 hours"))
    +card("gain",T("Receiver gain"),T("How far the receiver turned itself up for each packet"),"sx-hide")+card("foff",T("Transmitters off frequency"),T("Compared with the middle of all nodes heard directly"),"sx-hide")+"</div>"},
  nodes:function(){return'<div class="sx-c w"><div class="sx-bar"><input type="text" id="sx-find" placeholder="'+T("Search name or key")+'" aria-label="'+T("Search nodes")+'"><span class="sub" id="sx-ncount" style="margin:0"></span></div><div class="sx-scroll" id="sx-ntable" style="max-height:640px"></div></div>'},
  improve:function(){return'<div id="sx-advtop"></div><div class="sx-grid" id="sx-adv"></div><div id="sx-advset"></div>'},
  spectrum:function(){return'<div class="sx-c w" style="margin-bottom:12px"><div class="sx-bar" id="sx-sctl"></div><canvas id="sx-spec" style="width:100%;display:block;touch-action:pan-y;cursor:crosshair"></canvas><div class="sx-leg" id="sx-sleg"></div></div>'
    +'<div class="sx-tiles" id="sx-stiles"></div><div class="sx-grid"><div class="sx-c w"><h4>'+T("Your channel")+'</h4><div class="sub">'+T("From the noise up to the strongest signal, over the last minute")+'</div><canvas id="sx-own" style="width:100%;display:block"></canvas><div class="sx-leg"><span><i style="background:#338ced"></i>'+T("no packet")+'</span><span><i style="background:#0aac23"></i>'+T("receiving a packet")+'</span><span><i style="background:#e76624"></i>'+T("sending")+'</span></div></div>'
    +card("swords",T("What can be seen"),T("In the last minute"))+card("stab",T("How often each frequency was in use"),T("Share of the last minute"))+"</div>"},
  health:function(){return'<div class="sx-tiles" id="sx-ht"></div><div class="sx-grid">'+card("batt",T("Battery voltage"),T("Last 24 hours"))+card("heap",T("Free memory"),T("Last 24 hours"))+card("mqtt",T("MQTT servers"),"","w")+(HOST?"":card("bak",T("Backup of the statistics"),T("Everything this node has collected, as one file"),"w"))+"</div>"},
  smart:function(){return'<div class="sx-grid">'+(HOST?"":card("ha","Home Assistant",T("Directly over your home network, without MQTT and without a cloud"),"w"))+card("led",T("Blue LED"),T("It is either on or off; short flashes look dimmer"))+card("scr",T("Display"),T("The small screen on the device"))+"</div>"}
};
function lastHour(){return H?H.slots.filter(function(s){return s[0]>nowS()-3600}):[]}
function duty(rows){rows=rows.filter(function(s){return txAir(s)!=null});if(!rows.length)return null;var ms=sum(rows.map(txAir));return ms/10/Math.max(300,Math.min(3600,nowS()-rows[0][0]))}

/* ---------- understanding the mesh ---------- */
// The same relay turns up under 1, 2 and 3 bytes of its key, depending on the
// sender. A short ID is merged into the longer one when only one relay fits.
var canon={},fits={};      // fits: how many relays a short ID could be
function buildCanon(){
  var all={},pool={};canon={};fits={};
  N.relays.forEach(function(r){all[r[0]]=1});N.edges.forEach(function(e){all[e[0]]=all[e[1]]=1});(L&&L.cross||[]).forEach(function(c){if(c[1])all[c[1]]=1});
  Object.keys(all).forEach(function(h){pool[h]=1});
  N.nodes.forEach(function(n){if(n.t===2||n.t===3)pool[n.k.slice(0,6)]=1});if(L&&L.self)pool[L.self]=1;
  pool=Object.keys(pool);
  Object.keys(all).forEach(function(h){
    var c=pool.filter(function(p){return p.length>h.length&&p.indexOf(h)===0}).sort(function(a,b){return b.length-a.length});
    fits[h]=c.filter(function(p){return!c.some(function(x){return x.length>p.length&&x.indexOf(p)===0})}).length;
    if(c.length&&c.every(function(p){return c[0].indexOf(p)===0}))canon[h]=c[0]});
}
function can(h){return canon[h]||h}
function isMe(h){return!!(L&&L.self&&h.length>=4&&(L.self.indexOf(h)===0||h.indexOf(L.self)===0))}
// [id, packets, average SNR, best SNR, last heard, airtime ms, {day:[n,sum]}, {sf:packets}, packets with 2 or 3 bytes of its key]
function relays(){var m={};
  N.relays.forEach(function(x){var h=can(x[0]),o=m[h]||(m[h]=[h,0,0,-99,0,0,{},{},0]);
    x[1].forEach(function(y){if(!hit(y[0]))return;o[1]+=y[1];if(x[0].length>=4)o[8]+=y[1];o[2]+=y[1]*y[2];o[5]+=y[3]||0;o[7][y[0]]=(o[7][y[0]]||0)+y[1]});
    // On one SF: its own best, last and days, if the relay was heard on others as well.
    var v=x;if(F){if(!x[1].some(function(y){return y[0]===F}))return;if(x[1].length>1){v=(x[5]||[]).filter(function(y){return y[0]===F})[0];v=v?[0,0,v[1],v[2],v[3]]:[0,0,x[2],x[3],[]]}}
    o[3]=Math.max(o[3],v[2]);o[4]=Math.max(o[4],v[3]);
    (v[4]||[]).forEach(function(d){var a=o[6][d[0]]||(o[6][d[0]]=[0,0]);a[0]+=d[1];a[1]+=d[1]*d[2]})});
  return Object.keys(m).map(function(h){var o=m[h];o[2]=o[1]?o[2]/o[1]:0;return o}).filter(function(o){return o[1]}).sort(function(a,b){return b[1]-a[1]})}
function edges(){var m={};   // [from, to, packets, {sf:packets}]
  N.edges.forEach(function(x){var a=can(x[0]),b=can(x[1]);if(a===b)return;var k=a+">"+b,o=m[k]||(m[k]=[a,b,0,{}]);
    x[2].forEach(function(y){if(hit(y[0])){o[2]+=y[1];o[3][y[0]]=(o[3][y[0]]||0)+y[1]}})});
  return Object.keys(m).map(function(k){return m[k]}).filter(function(o){return o[2]})}
function domSf(o){return+Object.keys(o).sort(function(a,b){return o[b]-o[a]})[0]||0}
// Everybody heard without a relay in between: direct adverts, and relays that handed packets to us.
// One byte of the key, or a single packet, is no proof: relays can share a short ID.
function direct(){var m={};
  nodes().forEach(function(n){if(n.d)m[n.k]={n:n,snr:n.snr,best:n.best}});
  relays().forEach(function(r){var o=r[8]?who(r[0]).one:null;if(!o)return;var x=m[o.k];if(x)x.best=Math.max(x.best,r[3]);else if(r[8]>=3)m[o.k]={n:o,snr:r[2],best:r[3]}});
  return Object.keys(m).map(function(k){return m[k]})}
// Too strong for the distance: the position is wrong. 40 dBm sent, antenna gain of both ends
// included, is more than anybody here uses; less the loss in free space at 869 MHz.
function misplaced(x){var d=km(x.n);return d!=null&&d>10&&Math.max(x.n.d&&x.n.rssi||-999,x.best-120)>-51.2-20*Math.log(d)/Math.LN10}
// The list is full: nodes not heard for hours have made room, so counts are a minimum, and who seems new may only be back.
function listFull(){return N.nodes.length>=N.max}
function day24(n){return listFull()&&!N.nodes.some(function(x){return x.l<nowS()-86400})?n+"+":n}
function farthest(){var a=N&&home?direct().filter(function(x){return x.n.lat!=null&&!misplaced(x)}).sort(function(a,b){return km(b.n)-km(a.n)}):[];return a.length?a[0].n:null}
function bearing(n){var r=Math.PI/180,d=(n.lon-home.lon)*r,a=home.lat*r,b=n.lat*r;
  return(Math.atan2(Math.sin(d)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d))/r+360)%360}
var DIRS=[K("north"),K("north-east"),K("east"),K("south-east"),K("south"),K("south-west"),K("west"),K("north-west")];
function dirName(b){return T(DIRS[Math.round(b/45)%8])}
// The last 60 minutes against the same time of day on the days before. f: one SF, 0 = all.
function usual(f){
  if(!H)return null;
  function v(x){return x?f?rowSf(x[1],f,1):sum(x[1].map(function(y){return y[1]})):null}
  var by={},t=nowS(),h0=Math.floor(t/3600)*3600,fr=(t-h0)/3600,a=[];H.hours.forEach(function(x){by[x[0]]=x});
  for(var d=1;d<7;d++){var x=v(by[h0-d*86400]),y=v(by[h0-3600-d*86400]);if(x!=null&&y!=null)a.push(x*fr+y*(1-fr))}
  var now=sum(lastHour().map(function(s){return f?rowSf(s[8],f,1):sum(s[8].map(function(y){return y[1]}))}));
  return{now:now,usual:a.length?sum(a)/a.length:null,days:a.length};
}
function trend(r){   // average SNR of the latest day (at most yesterday) against the days before
  var d=Object.keys(r[6]).map(Number).sort(function(a,b){return a-b}).filter(function(k){return r[6][k][0]>=5});if(d.length<2||d[d.length-1]<Math.floor(nowS()/86400)-1)return null;
  var l=d.pop(),o=d.reduce(function(a,k){a[0]+=r[6][k][0];a[1]+=r[6][k][1];return a},[0,0]);
  return{by:r[6][l][1]/r[6][l][0]-o[1]/o[0],vals:d.concat(l).map(function(k){return r[6][k][1]/r[6][k][0]}),n:r[6][l][0]};
}
function back(x){return Math.min(x[5],x[6])}      // older firmware counted some that were not ours
function reps(){var o=[0,0,0,0,0,0];(L.rep||[]).filter(function(x){return hit(x[0])}).forEach(function(x){o[3]+=x[4]*x[1];[1,2,3].forEach(function(i){o[i-1]+=x[i]});o[4]+=x[5];o[5]+=back(x)});
  return{total:o[0],first:o[1],picked:o[2],wait:o[0]?o[3]/o[0]:0,own:o[4],heard:o[5]}}
// A failed reception filled the channel as well. Its length is not known, so it counts with the
// average airtime of the readable packets on its SF: in these slots, else since the restart.
function meanAir(f,rows){var n=0,a=0;rows.forEach(function(s){(s[8]||[]).forEach(function(x){if(x[0]===f){n+=x[1];a+=x[2]}})});if(n>=5)return a/n;var p=L&&per(f);return p&&p.rx?p.air/p.rx:n?a/n:0}
function failAir(rows,t){var m={};return sum(((H&&H.fail)||[]).filter(function(x){return t==null?rows.length&&x[0]>=rows[0][0]:x[0]===t}).map(function(x){return sum((x[1]||[]).filter(function(y){return hit(y[0])}).map(function(y){if(m[y[0]]==null)m[y[0]]=meanAir(y[0],rows);return sum(y.slice(1))*m[y[0]]}))}))}
function busyAir(){var h=lastHour();if(!h.length)return null;return Math.min(100,(sum(h.map(function(s){return(txAir(s)||0)+rowSum(s[8],2)}))+failAir(h))/10/Math.max(300,Math.min(3600,nowS()-h[0][0])))}
function advRate(n){var f=n.f1||n.f;return n.c>=3&&n.l-f>=21600?(n.c-1)/((n.l-f)/86400):null}
function badClocks(){return nodes().filter(function(n){return n.ck!=null&&Math.abs(n.ck)>300&&nowS()-n.l<172800})}
function ownClock(){var a=N.nodes.filter(function(n){return n.ck!=null&&nowS()-n.l<172800}).map(function(n){return n.ck}).sort(function(x,y){return x-y});return a.length>=5&&Math.abs(a[a.length>>1])>300}
function offBy(s){s=Math.abs(s);return s<5400?T("{0} min",Math.round(s/60)):s<172800?T("{0} h",Math.round(s/3600)):T("{0} day|{0} days",Math.round(s/86400))}
// Who carries packets between SFs: [kind, relay, from, to, packets, last, evidence], strongest first.
function carriers(){var m={};(L.cross||[]).forEach(function(c){if(!c[0]||F&&c[2]!==F&&c[3]!==F||isMe(c[1]))return;var k=c[0]+can(c[1]),o=m[k]||(m[k]=[c[0],can(c[1]),{},0,0,0]);
  o[2]["SF"+c[2]+" → SF"+c[3]]=1;o[3]+=c[4];o[4]=Math.max(o[4],c[5]);o[5]+=c[6]});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b[5]-a[5]})}
function crossWho(x){return x[0]===2?T("the senders themselves"):who(x[1]).label}
// Named only when it stands out: often seen at the crossing, and clearly ahead of the next one.
function carrier(){var c=carriers();return c.length&&c[0][3]>=5&&(F||c[0][3]>=L.crossed*.3)&&(!c[1]||c[0][5]>=c[1][5]*1.25)?c[0]:null}

function clamp(v){return Math.max(0,Math.min(100,v))}
function grade(s){return s>=80?[T("Very good"),"#0aac23"]:s>=60?[T("Good"),"#0aac23"]:s>=40?[T("Fair"),"#d28e05"]:[T("Needs attention"),"#eb6263"]}
// With one SF chosen only what belongs to it: damaged packets and MQTT are about the device.
// Each part: what is measured, a score of 0-100 (null = not enough data yet), one sentence.
function health(){
  var a=[],h=lastHour(),n=0,m=0;
  h.forEach(function(s){s[8].forEach(function(y){if(!hit(y[0]))return;n+=y[1];m+=y[1]*(y[3]-(y[0]?-7.5-2.5*(y[0]-7):-7.5))})});
  if(n>9){m/=n;var ab=dec(m,0);a.push([T("Signal"),clamp((m-1)/9*100),m>=9?T("Packets arrive clearly, on average {0} dB above the limit.",ab):m>=5?T("Packets arrive well enough, on average {0} dB above the limit.",ab):T("Many packets arrive only just readable, on average {0} dB above the limit.",ab),"radio"])}
  else a.push([T("Signal"),null,T("Fewer than 10 packets in the last hour."),"radio"]);
  var b=busyAir(),bt=b==null?"":dec(b,b<10?1:0);a.push([T("Room on the channel"),b==null?null:clamp(100-(b-15)*2.2),b==null?T("No data yet."):b<25?T("Packets filled {0}% of the last hour. Plenty of room.",bt):b<42?T("Packets filled {0}% of the last hour. It is getting full.",bt):T("Packets filled {0}% of the last hour. That is a lot: many will collide.",bt),"airtime"]);
  if(!F&&S&&S.rx_err!=null&&S.recv+S.rx_err>50){var e=S.rx_err/(S.recv+S.rx_err)*100,et=dec(e,0);a.push([T("Clean reception"),clamp(100-(e-10)*1.6),e<20?T("{0}% of the packets since the last restart arrived damaged. That is normal.",et):e<45?T("{0}% of the packets since the last restart arrived damaged, by weak signals, collisions or interference.",et):T("{0}% of the packets since the last restart arrived damaged. Look for interference near the antenna.",et),"radio"])}
  var u=usual(F);a.push(u&&u.usual!=null&&u.usual>=5?[T("Activity"),clamp(u.now/u.usual*125),T("{0} packet in the last hour, usually {1} at this time.|{0} packets in the last hour, usually {1} at this time.",u.now,Math.round(u.usual)),"traffic"]:[T("Activity"),null,T("Comparing with earlier days starts after one full day."),"traffic"]);
  var r=reps();a.push(r.own>=3?[T("Your reach"),clamp(r.heard/r.own*140),T("{0} of your {1} own packets were heard coming back from another node.",r.heard,r.own),"repeater"]:[T("Your reach"),null,T("Known after your node has sent a few adverts."),"repeater"]);
  var q=!F&&S&&S.slots||[];if(q.length){var ok=q.filter(function(x){return x.state==="ok"}).length;a.push([T("MQTT servers"),ok/q.length*100,ok===q.length?T("Connected.|All {0} servers are connected.",ok):T("{0} of {1} servers connected.",ok,q.length),"health"])}
  return a;
}
function overall(a){var v=a.map(function(x){return x[1]}).filter(function(x){return x!=null});if(v.length<2)return null;return Math.round(Math.min(sum(v)/v.length,Math.min.apply(null,v)+45))}
// Sentences about what stands out: [kind, text, view]
function names(a){return a.length>3?T("{0} and others",a.slice(0,3).map(nm).join(", ")):a.map(nm).join(", ")}
function notable(){
  var o=[],t=nowS(),old=L.since&&t-L.since>86400,rel=relays(),all=sum(rel.map(function(r){return r[1]})),many=sfAll().length>1;
  var ad=advice(),ac=advCount(ad);if(ac)o.push([ad.list[0].l==="warn"?"warn":"info",T("{0} suggestion to make your repeater safer or more useful.|{0} suggestions to make your repeater safer or more useful.",ac),"improve"]);
  (S&&S.slots||[]).forEach(function(x){if(x.state!=="ok")o.push(["warn",T("MQTT server {0} ({1}) is not connected.",String(x.n),x.name),"health"])});
  if(S&&S.batt_mv>2500&&S.batt_mv<3450)o.push(["warn",T("The battery is low: {0} V.",dec(S.batt_mv/1e3,2)),"health"]);
  if(L.tx_fail>5&&L.tx_fail>L.tx*.02)o.push(["warn",T("{0} packet could not be sent by the radio.|{0} packets could not be sent by the radio.",L.tx_fail),"repeater"]);
  var wp=home?direct().filter(misplaced).map(function(x){return x.n}):[];
  if(wp.length)o.push(["info",T("{0} node gives a position that cannot be right, it is too strong for that distance: {1}.|{0} nodes give a position that cannot be right, they are too strong for that distance: {1}.",wp.length,names(wp)),"nodes"]);
  rel.filter(function(r){var d=Object.keys(r[6]),p=d.length?sum(d.map(function(k){return r[6][k][0]}))/d.length:0,q=t-r[4];return p>=24&&q>Math.max(10800,8*86400/p)&&q<4*86400}).slice(0,3)
    .forEach(function(r){o.push(["warn",T("{0} has gone quiet. You used to hear it often; the last time was {1}.",who(r[0]).label,ago(r[4])),"network"])});
  rel.map(function(r){return[r,trend(r)]}).filter(function(x){return x[1]&&x[1].n>=15&&Math.abs(x[1].by)>=4}).sort(function(a,b){return a[1].by-b[1].by}).slice(0,2)
    .forEach(function(x){var w=who(x[0][0]).label,d=dec(Math.abs(x[1].by),0);o.push(x[1].by<0?["warn",T("The signal of {0} is {1} dB weaker than on the days before.",w,d),"network"]:["good",T("The signal of {0} is {1} dB stronger than on the days before.",w,d),"network"])});
  (F?[F]:many?sfAll().filter(Boolean):[0]).forEach(function(f){var u=usual(f);if(!u||u.usual==null)return;var n=f?"SF"+f:T("The mesh"),r=u.now/Math.max(1,u.usual);
    if(u.now>=30&&r>=1.8)o.push(["info",r<2.3?T("{0} is about twice as busy as usual at this time.",n):T("{0} is about {1} times as busy as usual at this time.",n,dec(r,1)),"traffic"]);
    else if(u.usual>=30&&u.now<u.usual*.5)o.push(["info",T("{1} is much quieter than usual: {0} packet in the last hour instead of about {2}.|{1} is much quieter than usual: {0} packets in the last hour instead of about {2}.",u.now,n,Math.round(u.usual)),"traffic"])});
  if(old&&!listFull()){var w=nodes().filter(function(n){return n.f>L.since+3600&&t-n.f<86400});if(w.length)o.push(["good",T("{0} new node in the last 24 hours: {1}.|{0} new nodes in the last 24 hours: {1}.",w.length,names(w)),"nodes"])}
  if(all>100&&rel[0][1]>all*.3)o.push(["info",T("{0} of the relayed packets reach you through {1}. Without it you would miss some of them.",pct(rel[0][1],all),who(rel[0][0]).label),"network"]);
  var cr=crossing();if(many&&cr[0]&&cr[1]>=(F?20:1)){var c=carrier(),cp=pct(cr[0],cr[1]);
    o.push(["info",F?T("{0} of the packets on {1} also appear on another spreading factor.",cp,"SF"+F)+(c?" "+T("Probably carried across by: {0}.",crossWho(c)):""):c?T("{0} of the packets appear on more than one spreading factor. Probably carried across by: {1}.",cp,crossWho(c)):T("{0} of the packets appear on more than one spreading factor. Another node carries them across.",cp),"network"])}
  var r=reps();if(r.total>=30)o.push([r.picked/r.total>=.25?"good":"info",T("At least {0} of the packets you repeated were carried on by others.",pct(r.picked,r.total)),"repeater"]);
  if(ownClock())o.push(["warn",T("This node's own clock seems to be wrong: most other nodes disagree with it."),"airtime"]);
  else{var b=badClocks();if(b.length)o.push(["info",T("{0} node has a wrong clock: {1}.|{0} nodes have a wrong clock: {1}.",b.length,names(b)),"airtime"])}
  var ch=nodes().filter(function(n){return advRate(n)>24});if(ch.length)o.push(["info",T("{0} node announces itself more than once an hour, which costs airtime.|{0} nodes announce themselves more than once an hour, which costs airtime.",ch.length),"airtime"]);
  var k={warn:0,info:1,good:2};return o.map(function(x,i){return[x,i]}).sort(function(a,b){return k[a[0][0]]-k[b[0][0]]||a[1]-b[1]}).map(function(x){return x[0]}).slice(0,8);
}

/* ---------- overview ---------- */
var MARK={warn:["#eb6263","!",K("Check")],info:["#338ced","i",K("Info")],good:["#0aac23","✓",K("Good")]};
var WORDS=[[K("Node"),K("Any MeshCore device: a repeater, a phone companion, a room server or a sensor.")],[K("Relay / repeater"),K("A node that sends packets on, so that they get further than one radio can reach.")],
  [K("Advert"),K("A short announcement with a node's name and often its position. This is how nodes get to know each other.")],[K("Flood packet"),K("A packet that repeaters pass on in all directions, until it has gone too far or a repeater has already had it. A direct packet follows one known route instead.")],
  [K("Spreading factor (SF)"),K("The “speed” of the radio. A higher number reaches further but takes longer to send. Nodes on different SFs cannot hear each other.")],[K("SNR"),K("How far a signal stands out from the noise, in dB. Higher is better. LoRa can still read signals below the noise: down to about −7.5 dB with SF7 and −20 dB with SF12.")],
  [K("Airtime"),K("How long the radio channel is occupied. Nodes that hear each other have to take turns, so less is better.")],[K("Copy"),K("The same packet heard again over another relay. Normal in a mesh.")]];
function gauge(v){
  var g=v==null?[T("Collecting data"),INK.none]:grade(v),c=2*Math.PI*54,k=.75;
  return'<svg viewBox="0 0 140 128" class="sx-gauge" role="img" aria-label="'+T("Mesh status: {0}",g[0])+'"><g transform="rotate(135 70 70)" fill="none" stroke-width="12" stroke-linecap="round"><circle cx="70" cy="70" r="54" stroke="'+INK.track+'" stroke-dasharray="'+c*k+" "+c+'"/>'
    +(v==null?"":'<circle class="sx-arc" cx="70" cy="70" r="54" stroke="'+g[1]+'" stroke-dasharray="'+Math.max(1,c*k*v/100)+" "+c+'"/>')+'</g><text x="70" y="78" text-anchor="middle" style="font-size:34px;font-weight:700;fill:'+INK.text+'">'+(v==null?"…":v)+'</text><text x="70" y="98" text-anchor="middle">'+T("of 100")+'</text></svg>';
}
function drawOverview(){
  if(!L||!N||!H||!S){put("ov-score",empty(T("Collecting the first values…")));return}
  var h=health(),v=overall(h),g=v==null?[T("Collecting data")]:grade(v),bad=h.filter(function(x){return x[1]!=null&&x[1]<60}).sort(function(a,b){return a[1]-b[1]})[0];
  put("ov-score",'<div class="sx-score">'+gauge(v)+'<div><div class="sx-big">'+g[0]+"</div><p>"+(v==null?T("The first assessment appears after a few minutes of listening."):bad?T("Weakest point: {0}.","<b>"+bad[0]+"</b>")+" "+esc(bad[2]):T("Everything your node can measure looks healthy."))+"</p></div></div>");
  put("ov-parts",h.map(function(x){var c=x[1]==null?[T("Not yet"),INK.none]:grade(x[1]);return'<button class="sx-part" data-v="'+x[3]+'"><span class="a">'+x[0]+'</span><span class="b" style="color:'+(x[1]==null?"var(--mu)":"var(--tx)")+'"><i style="background:'+c[1]+'"></i>'+c[0]+'</span><span class="m"><u style="width:'+(x[1]||0)+"%;background:"+c[1]+'"></u></span><span class="c">'+esc(x[2])+"</span></button>"}).join(""));
  var o=notable();
  put("ov-note",o.length?o.map(function(x){var k=MARK[x[0]];return'<button class="sx-note" data-v="'+x[2]+'"><i style="background:'+k[0]+'" role="img" aria-label="'+T(k[2])+'">'+k[1]+"</i><span>"+esc(x[1])+'</span><em aria-hidden="true">›</em></button>'}).join(""):empty(T("Nothing unusual. Everything runs as expected.")));
  var u=usual(F),act=nodes().filter(function(n){return n.l>nowS()-86400}),far=farthest(),d=H.hours.filter(function(x){return x[0]>nowS()-86400}).map(hourRep).filter(Boolean),rp=d.length?sum(d.map(function(x){return x[0]})):null,pk=sum(d.map(function(x){return x[2]}));
  var kinds=[2,1,3,4].map(function(t){var c=act.filter(function(n){return n.t===t}).length;return c?T(DEV[t].q,c):""}).filter(Boolean).join(", ");
  put("ov-tiles",tile(T("Packets in the last hour"),num(u.now),"",u.usual==null?T("no comparison yet"):T("usually about {0}",Math.round(u.usual)))+tile(T("Nodes heard in 24 hours"),day24(act.length),"",kinds||T("no adverts yet"))
    +tile(T("Repeated in 24 hours"),num(rp),"",rp==null?T("not counted per SF yet"):F&&splitLate()&&nowS()-L.split<86400?T("Counted since {0}.",when(L.split)):rp?T("at least {0} carried on by others",pk):st.cfg&&st.cfg.radio.repeat===false?T("repeating is switched off"):T("nothing yet"))+tile(T("Farthest direct contact"),far?kmn(km(far)):"—",far?"km":"",far?esc(nm(far))+", "+dirName(bearing(far)):home?T("no positions yet"):T("set this node's position")));
  var by={},t0=Math.floor(nowS()/3600)*3600,ts=[];H.hours.forEach(function(x){by[x[0]]=x});for(var i=23;i>=0;i--)ts.push(t0-i*3600);
  var ser=sfSeries(function(f){return ts.map(function(t){return by[t]?rowSf(by[t][1],f,1):0})});
  var us=ts.map(function(t){var a=[];for(var k=1;k<7;k++)if(by[t-k*86400])a.push(rowSum(by[t-k*86400][1],1));return a.length?sum(a)/a.length:null});
  chart("ov-day",bars("ov-day",ser,ts.map(function(t,i){return i%4===1?hm(t):""}),ts.map(function(t,i){return hm(t)+" – "+hm(t+3600)+"\n"+pks(sum(ser.map(function(s){return s.vals[i]})))+parts(ser,i)+(us[i]==null?"":"\n"+T("usually about {0}",Math.round(us[i])))}),{h:170,marks:us})
    +(us.some(function(x){return x!=null})?'<div class="sx-leg"><span><i style="height:3px;width:14px;vertical-align:3px;background:'+INK.text+'"></i>'+T("usual at this hour")+'</span></div>':""),[T("Hour"),T("Packets"),T("Usually")],ts.map(function(t,i){return[when(t),sum(ser.map(function(s){return s.vals[i]})),us[i]==null?null:Math.round(us[i])]}).reverse());
  put("ov-words",WORDS.map(function(w){return"<dt>"+T(w[0])+"</dt><dd>"+T(w[1])+"</dd>"}).join(""));
}

/* ---------- network graph ---------- */
var G={n:{},list:[],e:[],of:null,f:-1,cv:"",pulses:[],hits:[],hot:null,sel:null,drag:null,k:1,heat:0};
function buildGraph(max){
  var old=G.n,rel=relays(),E=edges(),w={},all=sum(rel.map(function(r){return r[1]}))||1;
  rel.forEach(function(r){w[r[0]]=(w[r[0]]||0)+r[1]});E.forEach(function(e){w[e[0]]=(w[e[0]]||0)+e[2];w[e[1]]=w[e[1]]||0});
  var ids=Object.keys(w).filter(function(h){return!isMe(h)}).sort(function(a,b){return w[b]-w[a]}).slice(0,max);
  G.n={me:{id:"me",x:0,y:0,vx:0,vy:0,r:11,label:T("You"),me:1}};
  ids.forEach(function(h,i){var o=old[h],a=i*2.4,d=60+i*5;G.n[h]={id:h,x:o?o.x:Math.cos(a)*d,y:o?o.y:Math.sin(a)*d,vx:0,vy:0,w:w[h],r:4+Math.min(8,Math.sqrt(w[h]/all)*14),label:who(h).label.replace(/ \(.*/,""),known:!!who(h).one,rank:i}});
  G.e=[];rel.forEach(function(r){var n=G.n[r[0]];if(!n)return;n.share=r[1]/all;n.snr=r[2];n.last=r[4];G.e.push({a:n,b:G.n.me,w:r[1],c:SFC[domSf(r[7])]})});
  E.forEach(function(e){var a=G.n[e[0]],b=G.n[e[1]];if(a&&b)G.e.push({a:a,b:b,w:e[2],c:SFC[domSf(e[3])]})});
  var mx=Math.max.apply(null,G.e.map(function(e){return e.w}).concat(1));G.e.forEach(function(e){e.s=Math.log(1+e.w)/Math.log(1+mx)});
  G.list=Object.keys(G.n).map(function(k){return G.n[k]});G.heat=Object.keys(old).length?Math.max(G.heat,.25):1;G.of=N;G.f=F;
}
function stepGraph(){
  var a=G.list,i,j,h=G.heat;if(h<.02)return;G.heat*=.985;
  for(i=0;i<a.length;i++)for(j=i+1;j<a.length;j++){var x=a[i].x-a[j].x,y=a[i].y-a[j].y,d=x*x+y*y+30,f=2600/d*h,q2=Math.sqrt(d);x=x/q2*f;y=y/q2*f;a[i].vx+=x;a[i].vy+=y;a[j].vx-=x;a[j].vy-=y}
  G.e.forEach(function(e){var x=e.b.x-e.a.x,y=e.b.y-e.a.y,d=Math.sqrt(x*x+y*y)||1,f=(d-70)*.03*(.3+e.s)*h;x=x/d*f;y=y/d*f;e.a.vx+=x;e.a.vy+=y;e.b.vx-=x;e.b.vy-=y});
  a.forEach(function(n){if(n.me||n===G.drag){n.vx=n.vy=0;return}n.vx-=n.x*.004*h;n.vy-=n.y*.013*h;n.x+=Math.max(-12,Math.min(12,n.vx));n.y+=Math.max(-12,Math.min(12,n.vy));n.vx*=.78;n.vy*=.78});
}
function drawGraph(id,h,max){
  var c=q("#sx-"+id);if(!c)return;var g=fit(c,h),w=c.clientWidth;
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);
  if(!N||!L){return}
  if(G.of!==N||G.f!==F||G.cv!==id){if(G.cv!==id){G.sel=G.hot=null}buildGraph(max);G.cv=id;if(calm)for(var z=0;z<250;z++)stepGraph()}
  if(G.list.length<2){g.fillStyle=INK.mute;g.font="13px system-ui";g.textAlign="center";g.fillText(T("The network appears as soon as relayed packets arrive."),w/2,h/2);return}
  for(var s=0;s<(G.heat>.5?3:1);s++)stepGraph();
  var X=1,Y=1;G.list.forEach(function(n){X=Math.max(X,Math.abs(n.x));Y=Math.max(Y,Math.abs(n.y))});
  var k=Math.min((w/2-60)/X,(h/2-24)/Y,2.8);G.k=G.drag?G.k:G.k+(k-G.k)*.12;k=G.k;
  function px(n){return[w/2+n.x*k,h/2+n.y*k]}
  var t=performance.now()/1e3,hot=G.hot||G.sel,near={};if(hot&&G.list.indexOf(hot)<0)hot=G.hot=G.sel=null;
  if(hot){near[hot.id]=1;G.e.forEach(function(e){if(e.a===hot)near[e.b.id]=1;if(e.b===hot)near[e.a.id]=1})}
  var glow=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.min(w,h)*.55);glow.addColorStop(0,INK.glow3);glow.addColorStop(1,INK.glow4);g.fillStyle=glow;g.fillRect(0,0,w,h);
  G.e.forEach(function(e){var a=px(e.a),b=px(e.b),on2=!hot||e.a===hot||e.b===hot;g.strokeStyle=e.c||"#338ced";g.globalAlpha=(on2?.14+.5*e.s:.05);g.lineWidth=.8+e.s*4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()});g.globalAlpha=1;
  G.pulses=G.pulses.filter(function(u){return t-u.t<u.p.length*.4+.5});
  G.pulses.forEach(function(u){var i=(t-u.t)/.4,j=Math.floor(i);if(i<0)return;var p=u.p.map(function(x){return G.n[x]}).filter(Boolean).map(px);if(j<p.length-1){var A=p[j],B=p[j+1],f=i-j;g.fillStyle=INK.me;g.shadowColor=u.c;g.shadowBlur=14;g.beginPath();g.arc(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,3.5,0,7);g.fill();g.shadowBlur=0}else{var r=i-p.length+1;if(r<1.2){g.strokeStyle=u.c;g.globalAlpha=Math.max(0,1-r/1.2);g.lineWidth=2;g.beginPath();g.arc(w/2,h/2,12+r*18,0,7);g.stroke();g.globalAlpha=1}}});
  G.hits=[];
  G.list.forEach(function(n){var p=px(n);G.hits.push([p[0],p[1],n]);g.globalAlpha=hot&&!near[n.id]?.25:1;
    if(n.share>.2){g.strokeStyle="#d28e05";g.lineWidth=2;g.beginPath();g.arc(p[0],p[1],n.r+4,0,7);g.stroke()}
    g.fillStyle=n.me?INK.me:n.known?INK.known:INK.unknown;g.strokeStyle=INK.canvas;g.lineWidth=2;g.beginPath();g.arc(p[0],p[1],n.r,0,7);g.fill();g.stroke();
    if(n.me){g.fillStyle=INK.canvas;g.beginPath();g.arc(p[0],p[1],4,0,7);g.fill()}});g.globalAlpha=1;
  var boxes=[],small=w<520||h<330;g.font="600 11px system-ui";g.textAlign="left";
  G.hits.slice().sort(function(a,b){return(b[2]===hot)-(a[2]===hot)||(a[2].me?-1:b[2].me?1:a[2].rank-b[2].rank)}).forEach(function(a){var n=a[2];if(hot?!near[n.id]:!n.me&&n.rank>(small?7:22))return;
    var x=n.label.length>20?n.label.slice(0,19)+"…":n.label,tw=g.measureText(x).width,b=[a[0]+n.r+5,a[1]-8,tw,16];if(b[0]+tw>w)b[0]=a[0]-n.r-5-tw;
    if(boxes.some(function(o){return b[0]<o[0]+o[2]+4&&o[0]<b[0]+b[2]+4&&b[1]<o[1]+o[3]&&o[1]<b[1]+b[3]}))return;boxes.push(b);
    g.lineWidth=3;g.strokeStyle=INK.halo;g.strokeText(x,b[0],a[1]+4);g.fillStyle=n.me?INK.me:INK.text;g.fillText(x,b[0],a[1]+4)});
}
function graphPulse(e){if(calm||e[2]||!e[4])return;var p=hops(e[13],e[12]).map(can).filter(function(h){return G.n[h]});if(p.length)G.pulses.push({t:performance.now()/1e3+G.pulses.length*.1,p:p.concat("me"),c:SFC[e[6]]||"#338ced"});if(G.pulses.length>25)G.pulses.shift()}
function graphEvents(id){
  var c=q("#sx-"+id),moved=0;
  function at(e){var b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
  function near(p){var best=null,bd=20*20;G.hits.forEach(function(a){var d=(a[0]-p[0])*(a[0]-p[0])+(a[1]-p[1])*(a[1]-p[1]);if(d<bd){bd=d;best=a[2]}});return best}
  c.style.touchAction="pan-y";
  c.addEventListener("pointerdown",function(e){moved=0;var n=near(at(e));if(n&&!n.me&&e.pointerType==="mouse"){G.drag=n;c.setPointerCapture(e.pointerId)}});
  c.addEventListener("pointermove",function(e){var p=at(e);moved+=Math.abs(e.movementX)+Math.abs(e.movementY);
    if(G.drag){G.drag.x=(p[0]-c.clientWidth/2)/G.k;G.drag.y=(p[1]-c.clientHeight/2)/G.k;G.heat=Math.max(G.heat,.3);tip("");return}
    var n=near(p);G.hot=n;c.style.cursor=n?"pointer":"";
    tip(n?n.me?T("This node"):n.label+"\n"+T("at least {0} packet passed through it|at least {0} packets passed through it",n.w)+(n.share?"\n"+T("{0} of the relayed packets reach you from here",pc(n.share*100))+"\n"+T("average SNR {0}",db(n.snr))+", "+ago(n.last):"\n"+T("You don't hear it directly")):"",e)});
  c.addEventListener("pointerup",function(e){if(!G.drag||moved<5){var n=near(at(e));G.sel=n&&!n.me&&n!==G.sel?n:null}G.drag=null});
  c.addEventListener("pointercancel",function(){G.drag=null});c.addEventListener("pointerleave",function(){G.hot=null;tip("")});
}
function drawNetwork(){
  if(!N||!L)return;
  var rel=relays(),all=sum(rel.map(function(r){return r[1]})),top=rel.slice(0,8);
  put("dep",top.length?ranked(top.map(function(r){return[who(r[0]).label,r[1],pct(r[1],all),who(r[0]).label+"\n"+T("{0} of {1} relayed packets",r[1],all)+"\n"+T("average SNR {0}",db(r[2])),[[1,r[1]>all*.2?"#d28e05":"#338ced"]]]}),all)
    +'<div class="sub" style="margin:10px 0 0">'+(rel[0][1]>all*.3?T("Much depends on {0}. If it fails, up to {1} of these packets would have to find another way.","<b>"+esc(who(rel[0][0]).label)+"</b>",pct(rel[0][1],all)):T("Well spread: no single relay carries most of your traffic."))+"</div>":empty(T("No relayed packets yet.")));
  var tr=rel.map(function(r){return[r,trend(r)]}).filter(function(x){return x[1]}).sort(function(a,b){return Math.abs(b[1].by)-Math.abs(a[1].by)}).slice(0,8);
  put("trend",tr.length?'<div class="sx-scroll"><table>'+thead([T("Relay"),T("Last days"),T("Latest")])+tr.map(function(x){var b=x[1].by;return'<tr><td><div class="sx-nm">'+esc(who(x[0][0]).label)+"</div></td><td>"+spark(x[1].vals)+"</td><td>"+(Math.abs(b)<1.5?"– "+T("steady"):b>0?"▲ "+T("stronger, {0}","+"+db(b)):"▼ "+T("weaker, {0}","−"+db(-b)))+"</td></tr>"}).join("")+"</table></div>":empty(T("Needs packets from at least two days. Come back tomorrow.")));
  var card2=q("#sx-cross").closest(".sx-c"),x=carriers(),c1=carrier();
  card2.style.display=sfAll().length>1?"":"none";var cr=crossing();
  put("cross",(F&&cr[1]?'<p style="font-size:13px;margin-bottom:10px">'+T("{0} of {1} different packets on {2} were also heard on another spreading factor.","<b>"+pct(cr[0],cr[1])+"</b>",cr[1],"SF"+F)+(splitLate()?" "+T("Counted since {0}.",when(L.split)):"")+(c1?" "+T("Most likely: {0}.","<b>"+esc(crossWho(c1))+"</b>"):"")+"</p>":!F&&L.crossed?'<p style="font-size:13px;margin-bottom:10px">'+T("{0} of {1} different packets were heard on more than one spreading factor. This node does not mix them, so somebody else does.","<b>"+pct(L.crossed,L.floods)+"</b>",L.floods)+" "+(c1?T("Most likely: {0}.","<b>"+esc(crossWho(c1))+"</b>"):T("Nobody stands out clearly yet; that needs more packets."))+"</p>":"")
    +(x.length?'<div class="sx-scroll"><table>'+thead([T("Suspect"),T("Direction"),T("At the crossing point in"),T("Last")])+x.slice(0,6).map(function(c){return'<tr><td><div class="sx-nm">'+esc(crossWho(c))+(c===c1||c1&&c[1]===c1[1]&&c[0]===c1[0]?'<span class="sx-tag">'+T("most likely")+'</span>':"")+"</div></td><td>"+Object.keys(c[2]).join(", ")+"</td><td>"+(F?pks(c[3]):T("{0} of {1} packets",c[3],L.crossed))+"</td><td>"+ago(c[4])+"</td></tr>"}).join("")+'</table></div><div class="sub" style="margin:8px 0 0">'+T("Worked out from the paths: which relay sits where a packet changes from one spreading factor to the other. A good guess, not proof.")+'</div>'
    :empty(L.crossed?T("The paths do not show who does it."):T("No packet has been heard on two spreading factors. They are cleanly separated."))));
  drawPaths();
}

/* ---------- packet replay ---------- */
var R={list:null,f:null,g:null,t:0,play:true,at:0,rows:""};
function flowFrom(f){if(f[4])return T("This node");var n=f[5]&&N?N.nodes.filter(function(n){return n.k.indexOf(f[5])===0})[0]:null;return n?nm(n):""}
function pickFlow(f,again){
  var same=R.f&&f&&R.f[0]===f[0];if(same&&!again&&R.f[9].length===f[9].length&&R.f[8].length===f[8].length)return;
  R.f=f;R.g=f?buildReplay(f):null;if(!same||again){R.t=0;R.play=true}R.rows="";
}
function buildReplay(f){
  var ns={},max=0,es={},P2=f[9].map(function(c){return hops(c[3],f[6])});
  function node(id,l){var n=ns[id];if(!n)n=ns[id]={id:id,l:l,y:0,label:""};n.l=Math.max(n.l,l);return n}
  node("src",0).label=f[4]?T("You"):flowFrom(f)||T("Sender");
  P2.forEach(function(p){p.forEach(function(h,i){node(h,i+1);max=Math.max(max,i+1)})});
  node("you",max+1).label=f[4]?T("Back at you"):T("You");
  var paths=P2.map(function(p,i){var a=["src"].concat(p,"you");for(var k=1;k<a.length;k++)es[a[k-1]+">"+a[k]]=[ns[a[k-1]],ns[a[k]]];return{p:a.map(function(x){return ns[x]}),ms:f[9][i][0],sf:f[9][i][1],snr:f[9][i][2]}});
  Object.keys(ns).forEach(function(h){var n=ns[h];if(!n.label){n.self=isMe(can(h))||isMe(h);n.label=n.self?T("You, repeating"):who(can(h)).label.replace(/ \(.*/,"")}});
  var L2=[];Object.keys(ns).forEach(function(h){var n=ns[h];(L2[n.l]=L2[n.l]||[]).push(n)});
  L2=L2.filter(Boolean);L2.forEach(function(a,i){a.forEach(function(n,j){n.l=i;n.y=(j+.5)/a.length})});
  var el=Object.keys(es).map(function(k){return es[k]});
  for(var r=0;r<6;r++)L2.forEach(function(a){a.forEach(function(n){var v=[];el.forEach(function(e){if(e[0]===n)v.push(e[1].y);if(e[1]===n)v.push(e[0].y)});n.o=v.length?sum(v)/v.length:n.y});a.sort(function(x,y){return x.o-y.o}).forEach(function(n,j){n.y=(j+.5)/a.length})});
  var end=Math.max.apply(null,paths.map(function(p){return p.ms}).concat(f[8].map(function(x){return x[1]}),0)),lead=Math.max(500,end*.3);
  return{ns:Object.keys(ns).map(function(k){return ns[k]}),e:el,paths:paths,cols:L2.length,lead:lead,end:lead+end+Math.max(400,end*.12),dur:Math.max(4,Math.min(10,3+paths.length*.7))};
}
// A packet as it was on F: only those copies, timed from the first of them.
function flowOn(f){
  if(!F)return f;
  var c=f[9].filter(function(x){return x[1]===F}),p=f[8].filter(function(x){return x[0]===F}),o=f.slice(),t0=f[4]?0:c.length?c[0][0]:0;
  o[7]=c.length;o[8]=p.map(function(x){return[x[0],Math.max(0,x[1]-t0),x[2]]});o[9]=c.map(function(x){return[x[0]-t0].concat(x.slice(1))});return o;
}
function flowList(){return(R.list||[]).map(flowOn).filter(function(f){return!F||f[9].length||f[4]&&f[8].length})}
function drawReplay(){   // list and texts; the picture is replayFrame()
  if(!R.list){put("rlist",empty(T("Loading…")));return}
  if(!R.list.length){put("rlist",empty(T("Listening. Packets appear here as they arrive.")));return}
  var a=flowList();
  if(R.on!==F){var was=R.f;R.on=F;pickFlow(was&&a.filter(function(f){return f[0]===was[0]})[0]||null,1)}
  if(!R.f&&a.length)pickFlow(a.slice().sort(function(x,y){return y[9].length-x[9].length||y[0]-x[0]})[0]);
  put("rlist",a.map(function(f){var s={};f[9].forEach(function(c){s[c[1]]=1});var from=flowFrom(f);
    return'<button class="sx-flow'+(R.f&&R.f[0]===f[0]?" on":"")+'" data-flow="'+f[0]+'"><span><b>'+typ(f[2])+"</b>"+(from?" · "+esc(from):"")+'</span><em>'+hms(f[1])+'</em><small>'+(f[7]?f[4]?T("came back once|came back {0} times",f[7]):T("heard once|heard {0} times",f[7]):T("not heard back yet"))+(f[8].length&&!f[4]?" · "+T("you repeated it"):"")+"</small><i>"+Object.keys(s).map(function(k){return'<u style="background:'+SFC[k]+'"></u>'}).join("")+"</i></button>"}).join("")||empty(T("No packet on {0} at the moment.","SF"+F)));
  if(R.f){var f=R.f,n=f[9],sp=n.length?n[n.length-1][0]:0,fr=flowFrom(f),hp=n.length?hops(n[0][3],f[6]).length:0;
    put("rtitle",esc(fr?T("{0} from {1}",typ(f[2]),fr):T("{0}, sender not visible",typ(f[2])))+", "+hms(f[1]));
    put("rsub",f[4]?(n.length?T("Your own packet came back once: another node heard and repeated it.|Your own packet came back {0} times: other nodes heard and repeated it.",f[7]):T("Sent by you. No other node has been heard repeating it yet.")):
      f[7]===1?hp?T("You heard it once, after {0} relay.|You heard it once, after {0} relays.",hp):T("You heard it once, directly from the sender."):T("It reached you {0} times within {1} seconds.",f[7],dec(sp/1e3,1))+(f[7]>n.length?" "+T("The first {0} are shown.",n.length):""));
    q("#sx-rmap").style.display=home&&N&&N.nodes.some(function(x){return x.lat!=null})?"":"none"}
  else{put("rtitle",T("Choose a packet"));put("rsub","");put("rcopies","")}
}
function replayFrame(){
  var c=q("#sx-stage");if(!c)return;var h=Math.max(300,Math.min(460,innerHeight-330)),g=fit(c,h),w=c.clientWidth,o=R.g,f=R.f,now=performance.now()/1e3,dt=Math.min(.1,now-R.at);R.at=now;
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);if(!o)return;
  if(R.play){R.t+=dt/o.dur*o.end;if(R.t>=o.end){R.t=o.end;R.play=false}}
  var sl=q("#sx-rtime");if(sl&&document.activeElement!==sl||R.play)sl.value=R.t/o.end*1000;
  var b=q("#sx-rplay"),tx=R.play?T("Pause"):R.t>=o.end?T("Play again"):T("Play");if(b.textContent!==tx)b.textContent=tx;
  var pad=w<520?34:70,X=function(n){return pad+n.l/Math.max(1,o.cols-1)*(w-pad*2)},Y=function(n){return 24+n.y*(h-66)},t=R.t;
  g.strokeStyle=INK.line;g.lineWidth=1.5;o.e.forEach(function(e){g.beginPath();g.moveTo(X(e[0]),Y(e[0]));g.lineTo(X(e[1]),Y(e[1]));g.stroke()});
  var lit={},got=0;
  o.paths.forEach(function(p){var at=o.lead+p.ms,i=Math.min(1,t/at)*(p.p.length-1),j=Math.floor(i),col=SFC[p.sf]||"#338ced",done=t>=at,age=(t-at)/o.end*o.dur;
    g.strokeStyle=col;g.lineWidth=2.5;g.globalAlpha=done?Math.max(.35,1-age*.5):.9;g.beginPath();g.moveTo(X(p.p[0]),Y(p.p[0]));lit[p.p[0].id]=col;
    for(var k=1;k<=j;k++){g.lineTo(X(p.p[k]),Y(p.p[k]));lit[p.p[k].id]=col}
    if(j<p.p.length-1){var A=p.p[j],B=p.p[j+1],u=i-j,x=X(A)+(X(B)-X(A))*u,y=Y(A)+(Y(B)-Y(A))*u;g.lineTo(x,y);g.stroke();g.globalAlpha=1;g.fillStyle=INK.me;g.shadowColor=col;g.shadowBlur=16;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.shadowBlur=0}
    else{g.stroke();g.globalAlpha=1;got++;if(age<.9&&age>=0){var e=p.p[p.p.length-1];g.strokeStyle=col;g.globalAlpha=1-age/.9;g.lineWidth=2;g.beginPath();g.arc(X(e),Y(e),10+age*26,0,7);g.stroke();g.globalAlpha=1}}});
  var boxes=[];g.font="600 11px system-ui";g.textAlign="center";
  o.ns.forEach(function(n){var end=n.id==="src"||n.id==="you",x=X(n),y=Y(n);g.fillStyle=n.id==="you"||n.self?INK.me:lit[n.id]||INK.dim;g.strokeStyle=INK.canvas;g.lineWidth=2;g.beginPath();g.arc(x,y,end?9:n.self?8:6,0,7);g.fill();g.stroke()});
  o.ns.slice().sort(function(a,b){return(b.id==="you"||b.id==="src"||!!b.self)-(a.id==="you"||a.id==="src"||!!a.self)}).forEach(function(n){var s=n.label.length>16?n.label.slice(0,15)+"…":n.label,tw=g.measureText(s).width,x=Math.max(tw/2+4,Math.min(w-tw/2-4,X(n))),y=Y(n)+23,b2=[x-tw/2,y-11,tw,14];
    if(boxes.some(function(q2){return b2[0]<q2[0]+q2[2]+5&&q2[0]<b2[0]+b2[2]+5&&b2[1]<q2[1]+q2[3]&&q2[1]<b2[1]+b2[3]}))return;boxes.push(b2);g.fillStyle=lit[n.id]?INK.text:INK.dimtext;g.fillText(s,x,y)});
  g.fillStyle=INK.mute;g.textAlign="right";g.font="12px system-ui";g.fillText(got?T("{0} of {1} copies arrived, {2} s after the first",got,o.paths.length,dec(Math.max(0,(t-o.lead)/1e3),1)):T("on its way…"),w-10,h-10);
  var key=got+":"+f[0]+":"+o.paths.length;if(key!==R.rows){R.rows=key;
    put("rcopies","<table>"+thead([T("Copy"),T("After"),T("Way"),"SF","SNR"])+o.paths.map(function(p,i){return'<tr style="opacity:'+(i<got?1:.4)+'"><td>'+(i+1)+"</td><td>"+(i?"+"+dec(p.ms/1e3,1)+" s":T("first"))+'</td><td style="white-space:normal">'+(p.p.length>2?p.p.slice(1,-1).map(function(n){return esc(n.label)}).join(" → "):T("direct"))+"</td><td>"+sfName(p.sf)+"</td><td>"+db(p.snr)+"</td></tr>"}).join("")+"</table>")}
}
function replayOnMap(){
  var f=R.f,o=R.g;if(!f)return;go("map");M.pulses=[];var t=performance.now()/1e3+.8,from=f[5]?N.nodes.filter(function(n){return n.k.indexOf(f[5])===0&&n.lat!=null})[0]:null,me={lat:home.lat,lon:home.lon},known=0;
  f[9].forEach(function(c){var a=f[4]?[me]:from?[from]:[];hops(c[3],f[6]).forEach(function(h){var x=who(can(h)).one;if(x&&x.lat!=null&&a[a.length-1]!==x)a.push(x)});known=Math.max(known,a.length);a.push(me);
    M.pulses.push({t:t+c[0]/Math.max(1,o.end)*o.dur,p:a,c:SFC[c[1]]||"#338ced"})});
  if(!known)toast(T("None of this packet's relays has a known position yet"));
}

/* ---------- my repeater ---------- */
function drawRepeater(){
  if(!L)return;var r=reps(),fp=r.total?r.first/r.total:0,pp=r.total?r.picked/r.total:0,few=r.total<50,off=!!st.cfg&&st.cfg.radio.repeat===false;
  put("rpt",tile(T("Packets repeated"),num(r.total),"",F?T("on {0}","SF"+F):T("since the statistics began"))+tile(T("You were first"),r.total?Math.round(fp*100):"—",r.total?"%":"",T("no other copy was heard before yours"))
    +tile(T("Carried on by others"),r.total?Math.round(pp*100):"—",r.total?"%":"",T("at least, as far as you can hear"))+tile(T("Time to pass on"),r.total?dec(r.wait/1e3,1):"—",r.total?"s":"",T("average from hearing to having sent it"))
    +tile(T("Own packets coming back"),r.own?Math.round(r.heard/r.own*100):"—",r.own?"%":"",r.own?T("{0} of {1}",r.heard,r.own):T("none sent yet")));
  var v=off?[T("Your node only listens"),T("Repeating is switched off, so packets of others are not passed on. The Improve page says when switching it on makes sense."),""]:few?[T("Still learning"),T("After about 50 repeated packets this tells you how much your repeater helps."),""]:
    pp>=.3&&fp>=.5?[T("An important link"),T("You are often the first to pass packets on, and others build on it. Keep it running."),""]:
    pp>=.3?[T("Useful, but often late"),T("Others regularly continue from your node, although somebody else usually sends first. The Improve page shows whether something slows it down."),""]:
    fp>=.5?[T("A good listener at the edge"),T("You are often first, but few nodes were heard continuing from you. You mainly serve the nodes near you; a higher antenna could extend that."),""]:
    [T("Mostly a backup"),T("Others are usually faster and rarely continue from your node. It steps in when one of them fails. The Improve page shows whether something slows it down."),""];
  put("verdict",'<div class="sx-big">'+v[0]+'</div><p style="font-size:14px;margin:6px 0 0;line-height:1.5">'+v[1]+(v[2]?' <span style="color:var(--mu)">'+v[2]+"</span>":"")+"</p>");
  // Different packets are counted per SF only since L.split: then all four bars start there.
  var bs=bySf(),fu=F?bs?[bs[1],bs[3],bs[4],bs[5]]:[null,r.total,r.first,r.picked]:[L.floods,r.total,r.first,r.picked],mx=Math.max(1,fu[0]||0,fu[1]);
  sub("funnel",F&&bs&&splitLate()?T("Counted since {0}.",when(L.split)):T("Since the statistics began"));
  put("funnel",(fu[0]==null?[]:[[T("Different packets heard"),fu[0],INK.steps[0]]]).concat([[T("Repeated by you"),fu[1],INK.steps[1]],[T("You were first"),fu[2],INK.steps[2]],[T("Carried on by others"),fu[3],INK.steps[3]]]).map(function(x){return'<div class="sx-fun"><div style="width:'+Math.max(1,Math.min(100,x[1]/mx*100))+"%;background:"+x[2]+'"></div><span>'+x[0]+"</span><b>"+num(x[1])+"</b></div>"}).join("")+'<div class="sub" style="margin:8px 0 0">'+(off?T("Repeating is switched off on this node."):T("Not everything is repeated: packets stay here if they have travelled too far, belong to a region you do not serve, or are meant for this node."))+'</div>');
  if(H){var by={},t0=Math.floor(nowS()/3600)*3600,ts=[];H.hours.forEach(function(x){by[x[0]]=x});for(var i=23;i>=0;i--)ts.push(t0-i*3600);
    var hr=ts.map(function(t){return by[t]&&hourRep(by[t])||[0,0,0]}),a=hr.map(function(x){return x[1]}),b=hr.map(function(x){return x[0]-x[1]}),p=hr.map(function(x){return x[2]});
    sub("rph",F&&splitLate()&&L.split>ts[0]?T("Counted since {0}.",when(L.split)):T("Packets you repeated in the last 24 hours"));
    if(F&&!L.split)put("rph",empty(T("not counted per SF yet")));else chart("rph",bars("rph",[{name:T("You were first"),color:"#338ced",vals:a},{name:T("Others were faster"),color:"#e76624",vals:b}],ts.map(function(t,i){return i%4===1?hm(t):""}),ts.map(function(t,i){return hm(t)+" – "+hm(t+3600)+"\n"+T("Repeated: {0}",a[i]+b[i])+"\n"+T("You were first: {0}",a[i])+"\n"+T("Carried on: {0}",p[i])}),{h:180}),[T("Hour"),T("Repeated"),T("First"),T("Carried on")],ts.map(function(t,i){return[when(t),a[i]+b[i],a[i],p[i]]}).reverse())}
  var list=(L.rep||[]).filter(function(x){return hit(x[0])});q("#sx-rsf").closest(".sx-c").style.display=sfAll().length>1?"":"none";
  put("rsf",list.length?'<div class="sx-scroll"><table>'+thead([T("Spreading factor"),T("Repeated"),T("First"),T("Carried on"),T("Time to pass on"),T("Own sent"),T("Came back")])+list.map(function(x){return"<tr><td>"+sfName(x[0])+"</td><td>"+num(x[1])+"</td><td>"+pct(x[2],x[1])+"</td><td>"+pct(x[3],x[1])+"</td><td>"+(x[1]?dec(x[4]/1e3,1)+" s":"—")+"</td><td>"+num(x[5])+"</td><td>"+pct(back(x),x[5])+"</td></tr>"}).join("")+"</table></div>":empty(T("Nothing sent yet.")));
}

/* ---------- airtime ---------- */
function crShares(){   // L.cr, since the restart: [sf, packets with 4/5, 4/6, 4/7, 4/8, unclear]
  var a=(L.cr||[]).filter(function(x){return hit(x[0])}).map(function(x){var v=x.slice(1,5),all=sum(v);
    return all<20?"":"SF"+x[0]+": "+v.map(function(n,i){return[n,"4/"+(i+5)]}).filter(function(y){return y[0]/all>=.01}).sort(function(p,q){return q[0]-p[0]}).map(function(y){return y[1]+" "+pct(y[0],all)}).join(", ")}).filter(Boolean);
  return a.length?T("Each packet counts with the coding rate it was sent with, measured from its length on the air. Since the restart: {0}.",a.join("; ")):""}
function drawAirtime(){
  if(!L||!N)return;
  var b=busyAir(),d=duty(lastHour()),ta=totArr("tair",16),all=sum(ta),ser=sfSeries(function(f){var x=per(f);return x?x.tair:ta.map(function(){return 0})});
  var ty=ta.map(function(v,i){return[typ(i),v,pct(v,all),typ(i)+": "+T("{0} of {1}",fmtDur(v),fmtDur(all)),ser.map(function(x){return[x.vals[i],x.color]})]}).filter(function(x){return x[1]}).sort(function(a,b){return b[1]-a[1]});
  put("at",tile(T("Channel busy"),b==null?"—":dec(b,0),b==null?"":"%",onSf(K("last hour: sent, received and failed packets, all SFs"),K("last hour: sent, received and failed packets on {0}")))+tile(T("Your node sending"),d==null?"—":dec(d,1),d==null?"":"%",d==null&&F?T("not counted per SF yet"):T("of the time, last hour"))+tile(T("Biggest user"),ty.length?ty[0][0]:"—","",ty.length?T("{0} of the received airtime",ty[0][2]):"")+tile(T("Adverts"),all?dec(ta[4]/all*100,ta[4]/all<.1?1:0):"—",all?"%":"",T("of the received airtime")));
  sub("atype",T("By packet type, as received here")+". "+(crShares()||T("Calculated with this node's own radio settings. Packets sent with another coding rate take longer or shorter.")+(st.cfg&&st.cfg.radio.cr?" "+T("Coding rate here: {0}.","4/"+st.cfg.radio.cr):"")));
  chart("atype",ty.length?ranked(ty)+(ser.length>1?legend(ser.map(function(x){return[x.name,x.color]})):""):empty(T("No packets yet.")),[T("Type"),T("Airtime"),T("Share")],ty.map(function(x){return[x[0],fmtDur(x[1]),x[2]]}));
  var rel=relays().filter(function(r){return r[5]}).sort(function(a,b){return b[5]-a[5]}),top=rel.slice(0,10).map(function(r){return[who(r[0]).label,r[5],pct(r[5],all),who(r[0]).label+"\n"+T("{0} on the air",fmtDur(r[5]))+"\n"+pks(r[1]),Object.keys(r[7]).map(function(k){return[r[7][k],SFC[k]]})]});
  chart("arel",top.length?ranked(top):empty(T("No relayed packets yet.")),[T("Relay"),T("Airtime"),T("Share"),T("Packets")],rel.map(function(r){return[who(r[0]).label,fmtDur(r[5]),pct(r[5],all),r[1]]}));
  var ad=nodes().map(function(n){return[n,advRate(n)]}).filter(function(x){return x[1]!=null}).sort(function(a,b){return b[1]-a[1]}).slice(0,10);
  put("adv",ad.length?'<div class="sx-scroll"><table>'+thead([T("Node"),T("Per day"),""])+ad.map(function(x){return'<tr data-k="'+x[0].k+'"><td><div class="sx-nm">'+icon(x[0].t)+" "+esc(nm(x[0]))+"</div></td><td>"+(x[1]<10?dec(x[1],1):Math.round(x[1]))+"</td><td>"+(x[1]>24?'<span class="sx-tag" style="border-color:#d28e05">! '+T("very often")+'</span>':T("fine"))+"</td></tr>"}).join("")+"</table></div>":empty(T("Known after nodes have been heard for some hours.")));
  var bc=badClocks().sort(function(a,b){return Math.abs(b.ck)-Math.abs(a.ck)});
  put("clk",(ownClock()?'<p style="font-size:13px;margin-bottom:8px"><b>! '+T("Most nodes disagree with this node's clock.")+"</b> "+T("It is probably this node that is wrong; check its time with {0} on the CLI tab.","<b>clock</b>")+'</p>':"")
    +(bc.length?'<div class="sx-scroll"><table>'+thead([T("Node"),T("Its clock is")])+bc.map(function(n){return'<tr data-k="'+n.k+'"><td><div class="sx-nm">'+icon(n.t)+" "+esc(nm(n))+"</div></td><td>"+(n.ck>0?T("{0} fast",offBy(n.ck)):T("{0} slow",offBy(n.ck)))+"</td></tr>"}).join("")+"</table></div>":empty(nodes().some(function(n){return n.ck!=null})?T("All clocks heard in the last two days are right."):T("Known after the first adverts."))));
}

/* ---------- compass and typical week ---------- */
function drawCompass(){
  if(!N)return;
  var a=home?direct().filter(function(x){return x.n.lat!=null&&km(x.n)>.05&&!misplaced(x)}):[];
  if(!a.length){put("comp",empty(home?T("No direct contact with a known position yet. It fills up as nodes announce themselves."):T("Set this node's position on the Radio tab first.")));return}
  var sec=[];a.forEach(function(x){x.d=km(x.n);x.b=bearing(x.n);var i=Math.round(x.b/22.5)%16,s=sec[i]||(sec[i]={d:0,snr:-99,n:0});s.d=Math.max(s.d,x.d);s.snr=Math.max(s.snr,x.best);s.n++});
  var mx=axis(Math.max.apply(null,a.map(function(x){return x.d}))),C=130,R0=104,s='<svg viewBox="0 0 260 260" style="max-width:340px;margin:auto" role="img" aria-label="'+T("Range by direction")+'">';
  function pt(deg,r){var t=deg*Math.PI/180;return(C+Math.sin(t)*r).toFixed(1)+" "+(C-Math.cos(t)*r).toFixed(1)}
  [1/3,2/3,1].forEach(function(k){s+='<circle cx="130" cy="130" r="'+R0*k+'" fill="none" stroke="'+INK.line+'"/><text x="134" y="'+(C-R0*k+12)+'" style="font-size:9px">'+kms(mx*k)+"</text>"});
  for(var i=0;i<16;i++){var x=sec[i];if(!x)continue;var r=Math.max(5,x.d/mx*R0),m=i*22.5;s+='<path d="M130 130L'+pt(m-10,r)+"A"+r+" "+r+" 0 0 1 "+pt(m+10,r)+'z" fill="'+snrCol(x.snr)+'" opacity=".8" data-tip="'+esc(T("Towards the {0}",dirName(m))+"\n"+T("up to {0}",kms(x.d))+"\n"+T("{0} node, best SNR {1}|{0} nodes, best SNR {1}",x.n,db(x.snr)))+'"/>'}
  a.forEach(function(x){s+='<circle cx="'+pt(x.b,x.d/mx*R0).replace(" ",'" cy="')+'" r="3.5" fill="'+INK.me+'" stroke="'+INK.card+'" stroke-width="1.5" data-tip="'+esc(nm(x.n)+"\n"+kms(x.d)+", "+dirName(x.b)+"\n"+T("best SNR {0}",db(x.best)))+'"/>'});
  [[T("N"),0],[T("E"),90],[T("S"),180],[T("W"),270]].forEach(function(k){var p=pt(k[1],R0+13).split(" ");s+='<text x="'+p[0]+'" y="'+(+p[1]+4)+'" text-anchor="middle" style="fill:'+INK.text+';font-weight:700">'+k[0]+"</text>"});
  var oct=DIRS.map(function(){return 0});a.forEach(function(x){var k=Math.round(x.b/45)%8;oct[k]=Math.max(oct[k],x.d)});
  var best=oct.indexOf(Math.max.apply(null,oct)),none=DIRS.filter(function(_,k){return!oct[k]});
  chart("comp",s+'</svg><div class="sub" style="margin:8px 0 0">'+T("You hear furthest towards the {0} ({1}).","<b>"+T(DIRS[best])+"</b>",kms(oct[best]))+(none.length&&none.length<6?" "+T("Nothing heard directly in these directions: {0}. Hills or buildings, or simply no nodes there.",none.map(function(d){return T(d)}).join(", ")):"")+" "+T("Lighter = better signal.")+"</div>",[T("Node"),T("Direction"),T("Distance"),T("Best SNR")],a.sort(function(x,y){return y.d-x.d}).map(function(x){return[nm(x.n),dirName(x.b),kms(x.d),db(x.best)]}));
}
function drawWeek(){
  var wk=H&&H.week||[];if(!wk.length){put("week",empty(T("No data yet.")));return}
  var off=-new Date().getTimezoneOffset()/60,v={},mx=1,rows=[],weeks=0;   // the node counts in UTC
  wk.forEach(function(x){var i=((x[0]+Math.round(off))%168+168)%168;v[i]=rowSum(x[2],1)/x[1];mx=Math.max(mx,v[i]);weeks=Math.max(weeks,x[1])});
  var w=width("week"),l=40,cw=(w-l)/24,ch=24,s='<svg viewBox="0 0 '+w+" "+(7*ch+20)+'" height="'+(7*ch+20)+'" role="img">',D=[];
  for(var r=0;r<7;r++)D.push(new Date(2024,0,1+r).toLocaleDateString(LOC,{weekday:"short"}));   // 2024-01-01 was a Monday
  for(r=0;r<7;r++){s+='<text x="0" y="'+(r*ch+16)+'">'+D[r]+"</text>";for(var h=0;h<24;h++){var y=v[r*24+h];if(y!=null)rows.push([D[r]+" "+two(h)+":00",Math.round(y)]);
    s+='<rect x="'+(l+h*cw+1)+'" y="'+(r*ch+1)+'" width="'+(cw-2)+'" height="'+(ch-2)+'" rx="4" fill="'+(y==null?INK.cell:INK.heat[Math.min(6,Math.floor(y/mx*6.99))])+'" data-tip="'+D[r]+", "+two(h)+":00\n"+(y==null?T("no data yet"):T("on average {0} packet|on average {0} packets",Math.round(y)))+'"/>'}}
  for(h=0;h<24;h+=3)s+='<text x="'+(l+h*cw+cw/2)+'" y="'+(7*ch+16)+'" text-anchor="middle">'+two(h)+"</text>";
  chart("week",s+"</svg>"+heatLegend(Math.round(mx))+'<div class="sub" style="margin:6px 0 0">'+T("Still from a single week; it becomes more reliable with every week.|Averaged over up to {0} weeks.",weeks)+"</div>",[T("Hour"),T("Packets on average")],rows);
}
function heatLegend(mx){return legend([[T("quiet"),INK.heat[0]],["",INK.heat[3]],[T("busiest: {0} per hour",mx),INK.heat[6]]])}


function drawLive(){
  if(!L)return;
  var r=rates.length>1&&rates[rates.length-1][0]-rates[0][0]>20?[rates[0],rates[rates.length-1]]:null,rx=tot("rx");
  function cnt(o){return sum(Object.keys(o).filter(function(k){return hit(+k)}).map(function(k){return o[k]}))}
  var ppm=r?(cnt(r[1][1])-cnt(r[0][1]))/(r[1][0]-r[0][0])*60:evs.filter(function(e){return!e[2]&&hit(e[6])&&e[1]>nowS()-60}).length;
  var all=N?nodes():null,act=all?all.filter(function(n){return n.l>nowS()-86400}).length:null;
  var far=farthest();
  var d=duty(lastHour()),nf=S&&S.noise,list=sfAll(),many=list.length>1,dup=rx?tot("dup")/rx*100:0;
  put("hero",tile(T("Packets per minute"),Math.round(ppm),"",many?F?T("{0} received on {1}",num(rx),"SF"+F):T("{0} received on {1} SFs",num(rx),list.length):T("{0} received in total",num(rx)))
    +tile(T("Nodes heard in 24 hours"),act==null?"—":day24(act),"",all?T("{0} known",num(all.length)):"")
    +tile(T("Farthest direct contact"),far?kmn(km(far)):"—",far?"km":"",far?esc(nm(far)):home?T("none with a position yet"):T("set this node's position"))
    +tile(T("Your node sending"),d==null?"—":dec(d,2),d==null?"":"%",F?d==null?T("not counted per SF yet"):T("of the last hour, on {0}","SF"+F):many?T("of the last hour, all SFs"):T("of the last hour"))
    +tile(T("Copies"),rx?dec(dup,dup<10?1:0):"—",rx?"%":"",T("of the packets had been heard before"))
    +tile(T("Noise floor"),nf==null?"—":nf,"dBm",whole(S&&S.rx_err!=null?T("{0} damaged packet|{0} damaged packets",S.rx_err):"")));
  q("#sx-sfcard").style.display=many&&!F?"":"none";
  if(many&&!F){
    var TT=sum(L.sfs.map(function(x){return x.rx})),hr=lastHour();
    var row=function(f,c,name){var x=c||{rx:0};return'<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px;background:'+(f<0?INK.text:SFC[f])+'"></i>'+name+"</td><td>"+num(x.rx)+"</td><td>"+num(x.tx||0)+"</td><td>"+(TT?pct(x.rx,TT):"—")+"</td><td>"
      +num(sum(hr.map(function(s){return f<0?sum(s[8].map(function(y){return y[1]})):rowSf(s[8],f,1)})))+"</td><td>"+(N?N.nodes.filter(function(n){return f<0||n.sm&(1<<f)}).length:"—")+"</td><td>"+(x.rx?db(x.snr):"—")+"</td><td>"+(x.rx?lc(x.weak)+" dB":"—")+"</td><td>"+(x.rx?fmtDur(x.air):"—")+"</td><td>"+ago(x.last)+"</td></tr>"};
    var a={rx:TT,tx:sum(L.sfs.map(function(x){return x.tx||0})),air:sum(L.sfs.map(function(x){return x.air})),snr:TT?sum(L.sfs.map(function(x){return x.snr*x.rx}))/TT:0,weak:Math.min.apply(null,L.sfs.filter(function(x){return x.rx}).map(function(x){return x.weak})),last:Math.max.apply(null,L.sfs.map(function(x){return x.last}).concat(0))};
    put("sfs",'<div class="sx-scroll"><table>'+thead([T("Spreading factor"),T("Received"),T("Sent"),T("Share"),T("Last hour"),T("Nodes"),T("Average SNR"),T("Weakest"),T("Time on air"),T("Last packet")])
      +list.map(function(f){return row(f,per(f),sfName(f)+(f===mainSf()?'<span class="sx-tag">'+T("main")+'</span>':""))}).join("")+row(-1,a,"<b>"+T("All together")+"</b>")+"</table></div>");
  }
  var html=evs.filter(seen).slice(-60).reverse().map(function(e){
    var from=e[11]&&N?N.nodes.filter(function(n){return n.k.indexOf(e[11])===0})[0]:null,p=hops(e[13],e[12]);
    var txt=e[2]?T("sent by this node"):from?(e[5]&&p.length?T("{0} via {1}",nm(from),who(p[p.length-1]).label):T("{0}, direct",nm(from))):p.length?T("via {0}",p.slice(-3).map(function(h){return who(h).label}).join(" → ")):e[4]?T("direct"):T("direct route");
    return'<div class="sx-ev pk'+(e[0]>lastSeq&&lastSeq?" new":"")+'" data-tip="'+esc((e[2]?T("Sent {0}",hms(e[1])):T("Received {0}",hms(e[1])))+"\n"+typ(e[3])+", "+T("{0} byte|{0} bytes",e[9])+(e[2]?"":"\nSNR "+lc(e[7])+" dB, RSSI "+e[8]+" dBm\n"+(e[4]?e[5]?T("{0} relay|{0} relays",e[5]):T("Heard directly"):T("direct route"))+(e[10]===2?"\n"+T("sent by this node, repeated by others"):e[10]?"\n"+T("heard before"):"")))
      +'"><div class="m">'+hms(e[1])+"</div><div>"+typ(e[3])+'</div><div class="m">'+(e[6]?"SF"+e[6]:"")+'</div><div class="fr">'+esc(txt)+(e[10]===2?'<span class="sx-tag">'+T("yours, repeated")+'</span>':e[10]?'<span class="sx-tag">'+T("copy")+'</span>':"")+'</div><div style="text-align:right">'+(e[2]?T("sent"):db(e[7]))+"</div></div>"}).join("");
  put("stream",html||empty(T("Listening. Packets appear here as they arrive.")));
  lastSeq=L.seq;
  var got=L.sfs.filter(function(x){return hit(x.sf)&&x.rx}),many2=sfAll().length>1;
  function best(k,low){return got.slice().sort(function(a,b){return low?a[k]-b[k]:b[k]-a[k]})[0]}
  function on2(x){return many2&&x?" · "+sfName(x.sf):""}
  var mh=best("mh"),wk=best("weak",1),sg=best("strong"),bh=[L.hour,L.hour_rx];
  if(F){bh=[0,0];if(H)H.hours.forEach(function(x){var v=rowSum(x[1],1);if(v>bh[1])bh=[x[0],v]})}
  function rec(a,b,t){return'<div class="sx-ev" style="grid-template-columns:1fr auto"><div class="m">'+a+"</div><div>"+b+'</div><div class="m" style="grid-column:1/3;font-size:11.5px;margin-top:-6px">'+(t||"&nbsp;")+"</div></div>"}
  put("records",rec(T("Farthest direct contact"),far?kms(km(far)):"—",far?esc(nm(far)):"")
    +rec(T("Most relays in one path"),mh&&mh.mh||"—",mh&&mh.mh?when(mh.mh_at)+on2(mh):"")
    +rec(F?T("Busiest hour in 7 days"):T("Busiest hour"),bh[1]?pks(bh[1]):"—",bh[0]?when(bh[0]):"")
    +rec(T("Weakest packet still readable"),wk?"SNR "+lc(wk.weak)+" dB":"—",wk?when(wk.weak_at)+on2(wk):"")
    +rec(T("Clearest packet"),sg?"SNR "+lc(sg.strong)+" dB":"—",sg?when(sg.strong_at)+on2(sg):"")
    +rec(T("Collecting since"),L.since?day(L.since):"—",L.since?dur(Math.max(0,nowS()-L.since)):T("clock not set yet")));
  put("rainleg",legend(sfOn().map(function(s){return[sfName(s),SFC[s]]}).concat([[T("Sent by this node"),INK.sent]])));
}
function fmtDur(ms){var t=ms/1e3;return t<60?dec(t,t<10?1:0)+" s":dur(t)}
function dur(s){var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?T("{0} d {1} h",d,h):h?T("{0} h {1} min",h,m):T("{0} min",m)}
function seen(e){return hit(e[6])}
function rain(){
  var c=q("#sx-rain");if(!c)return;
  var g=fit(c,Math.min(260,Math.max(170,c.clientWidth*.3))),w=c.clientWidth,h=c.clientHeight,t=nowS(),span=180;
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);
  g.font="11px system-ui";g.textAlign="left";
  var Y=function(s){return h-22-(Math.max(-20,Math.min(15,s))+20)/35*(h-40)};
  [-20,-10,0,10].forEach(function(s){g.fillStyle=INK.grid;g.fillRect(38,Y(s),w,1);g.fillStyle=INK.mute;g.fillText(s+" dB",4,Y(s)+4)});
  [3,2,1].forEach(function(m){g.fillStyle=INK.mute;g.textAlign="center";g.fillText(T("−{0} min",m),Math.max(62,w-(w-40)*m*60/span),h-5)});
  evs.filter(seen).forEach(function(e){
    var a=Math.max(0,t-e[1]);if(!e[1]||a>span)return;
    var x=w-8-Math.max(0,a)/span*(w-48),y=e[2]?h-24:Y(e[7]),r=3.5+Math.min(6,e[9]/30),col=e[2]?INK.sent:SFC[e[6]]||INK.mute;
    if(a<4&&!calm){g.globalAlpha=(1-a/4)*.7;g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.arc(x,y,r+a*9,0,7);g.stroke()}
    g.globalAlpha=e[10]?.45:1;g.fillStyle=col;g.strokeStyle=INK.canvas;g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.globalAlpha=1;
  });
}

function drawTraffic(){
  if(H&&H.slots.length){
    var per5=width("t24")<600?6:3,t1=Math.floor(nowS()/300)*300,groups=[],n=288/per5;
    for(var i=0;i<n;i++)groups.push({t:t1-(n-1-i)*per5*300-(per5-1)*300,sf:{},tx:F?null:0});
    H.slots.forEach(function(s){var k=n-1-Math.floor((t1-s[0])/300/per5);if(k<0||k>=n)return;s[8].forEach(function(v){groups[k].sf[v[0]]=(groups[k].sf[v[0]]||0)+v[1]});var c=txCount(s);if(c!=null)groups[k].tx=(groups[k].tx||0)+c});
    var ser=sfSeries(function(f){return groups.map(function(x){return x.sf[f]||0})}),every=Math.ceil(n/8);
    function gsum(i){return sum(ser.map(function(x){return x.vals[i]}))}
    chart("t24",bars("t24",ser,groups.map(function(x,i){return i%every===Math.floor(every/2)?hm(x.t):""}),
      groups.map(function(x,i){return hm(x.t)+" – "+hm(x.t+per5*300)+"\n"+T("Received: {0}",gsum(i))+parts(ser,i)+"\n"+T("Sent: {0}",x.tx==null?"—":x.tx)}),{h:210}),
      [T("From"),T("Received")].concat(ser.length>1?ser.map(function(x){return x.name}):[],T("Sent")),groups.map(function(x,i){return[when(x.t),gsum(i)].concat(ser.length>1?ser.map(function(y){return y.vals[i]}):[],x.tx)}).reverse());
    var map={},by={},mx=1;H.hours.forEach(function(x){var v=rowSum(x[1],1);map[x[0]]=v;by[x[0]]=x[1];mx=Math.max(mx,v)});
    var w=width("heat"),l=74,cw=(w-l)/24,ch=24,s='<svg viewBox="0 0 '+w+" "+(7*ch+20)+'" height="'+(7*ch+20)+'" role="img">',rows=[],d0=new Date(nowS()*1e3);d0.setHours(0,0,0,0);
    for(var r=0;r<7;r++){var d=new Date(d0);d.setDate(d.getDate()-6+r);s+='<text x="0" y="'+(r*ch+16)+'">'+esc(d.toLocaleDateString(LOC,{weekday:"short",day:"numeric"}))+"</text>";
      for(var hh=0;hh<24;hh++){var at=new Date(d);at.setHours(hh);var ts=Math.floor(at/36e5)*3600,v=map[ts],f=v==null?INK.cell:INK.heat[Math.min(6,Math.floor(v/mx*6.99))];
        if(v!=null)rows.push([when(ts),v]);
        s+='<rect x="'+(l+hh*cw+1)+'" y="'+(r*ch+1)+'" width="'+(cw-2)+'" height="'+(ch-2)+'" rx="4" fill="'+f+'" data-tip="'+esc(day(ts)+", "+two(hh)+":00\n"+(v==null?T("no data"):pks(v)+(!F&&by[ts].length>1?by[ts].map(function(y){return"\n"+sfName(y[0])+": "+y[1]}).join(""):"")))+'"/>'}}
    for(hh=0;hh<24;hh+=3)s+='<text x="'+(l+hh*cw+cw/2)+'" y="'+(7*ch+16)+'" text-anchor="middle">'+two(hh)+"</text>";
    chart("heat",s+"</svg>"+heatLegend(mx),[T("Hour"),T("Packets")],rows.reverse());
  }else{put("t24",empty(T("The first values arrive within 5 minutes of the clock being set.")));put("heat",empty(T("No data yet.")))}
  if(!L)return;
  var rx=tot("rx"),nt=totArr("types",16),tser=sfSeries(function(f){var x=per(f);return x?x.types:nt.map(function(){return 0})});
  var ty=nt.map(function(v,i){return[typ(i),v,num(v)+" · "+pct(v,rx),typ(i)+": "+v+parts(tser,i),tser.map(function(x){return[x.vals[i],x.color]})]}).filter(function(x){return x[1]}).sort(function(a,b){return b[1]-a[1]});
  chart("types",ty.length?ranked(ty)+(tser.length>1?legend(tser.map(function(x){return[x.name,x.color]})):""):empty(T("No packets yet.")),[T("Type"),T("Packets")],ty.map(function(x){return[x[0],x[1]]}));
  var hv=totArr("hops",17),hi=0;hv.forEach(function(v,i){if(v)hi=i});hi=Math.max(hi,5);hv=hv.slice(0,hi+1);
  var lab=hv.map(function(_,i){return i===16?"16+":String(i)}),hser=sfSeries(function(f){var x=per(f);return x?x.hops.slice(0,hi+1):hv.map(function(){return 0})});
  chart("hops",bars("hops",hser,lab,hv.map(function(v,i){return(i===16?T("16 or more relays"):i?T("{0} relay|{0} relays",i):T("Heard directly"))+"\n"+pks(v)+", "+pct(v,tot("flood"))+parts(hser,i)})),[T("Relays"),T("Packets")].concat(hser.length>1?hser.map(function(x){return x.name}):[]),hv.map(function(v,i){return[lab[i],v].concat(hser.length>1?hser.map(function(x){return x.vals[i]}):[])}));
  function split(t,a,la,b,lb){var p=a+b?a/(a+b)*100:0;return'<div style="margin:0 0 16px"><div style="font-size:12.5px;margin-bottom:6px">'+t+'</div><div style="display:flex;gap:2px;height:12px"><div data-tip="'+la+": "+a+'" style="width:'+p+'%;background:#338ced;border-radius:4px 0 0 4px"></div><div data-tip="'+lb+": "+b+'" style="flex:1;background:#e76624;border-radius:0 4px 4px 0"></div></div>'+legend([[la+" "+pct(a,a+b)+" ("+num(a)+")","#338ced"],[lb+" "+pct(b,a+b)+" ("+num(b)+")","#e76624"]])+"</div>"}
  put("mix",split(T("Routing"),tot("flood"),T("Flood"),rx-tot("flood"),T("Direct route"))+split(T("Copies"),rx-tot("dup"),T("New packets"),tot("dup"),T("Heard before"))+split(T("Direction"),rx,T("Received"),F?tot("tx"):L.tx,T("Sent")));
}

function drawRadio(){
  var sl=H?H.slots:[],TM=sl.map(function(s){return s[0]});
  function col(i,f){return sl.map(function(s){return s[i]==null?null:f?f(s[i]):s[i]})}
  function ln(id,series,opt){chart(id,sl.length>1?lines(id,series,TM,opt):empty(T("Not enough data yet. A value is stored every 5 minutes.")),[T("Time")].concat(series.map(function(s){return s.name})),TM.map(function(t,i){return[when(t)].concat(series.map(function(s){return s.vals[i]==null?null:opt.fmt(s.vals[i])}))}).reverse())}
  var air=function(ms){return ms/3000},all=sfOn(),many=sfAll().length>1;
  ln("air",[{name:many?T("Receiving, {0}",F?"SF"+F:T("all SFs")):T("Receiving"),color:F?SFC[F]:"#338ced",vals:col(8,function(x){return air(rowSum(x,2))})}].concat(H&&H.fail&&H.fail.length?[{name:T("Failed receptions (estimated)"),color:"#9887ef",vals:sl.map(function(s){return air(failAir(sl,s[0]))})}]:[]).concat([{name:T("Sending"),color:F?INK.sent:"#e76624",vals:sl.map(function(s){var v=txAir(s);return v==null?null:air(v)})}]),{zero:1,fmt:function(v){return pc(v,v<10?1:0)}});
  // The noise of this moment, per band the radio has. The 2.4 GHz one is measured only while this view is open.
  var nn=L&&L.noise_now,nb=L&&L.noise_band2,nf=S&&S.noise;
  put("rtiles",tile(nn&&nn[1]?T("Noise now, {0} MHz",dec(nn[1]/1000,3)):T("Noise now"),nn?nn[0]:nf==null?"—":nf,nn||nf!=null?"dBm":"",nf==null?"":T("{0} dBm steadied over 5 minutes",nf))
    +(nb?tile(T("Noise now, 2.4 GHz"),nb[0],"dBm",T("strongest signal there just now: {0} dBm",nb[1])):""));
  sub("noise",whole(T("Lower is better")));
  ln("noise",[{name:T("Noise floor"),color:"#338ced",vals:col(5,function(v){return v||null})}],{pad:3,fmt:function(v){return Math.round(v)+" dBm"}});
  var sn=all.map(function(f){return{name:many?sfName(f):T("Average SNR"),color:many?SFC[f]:"#338ced",vals:col(8,function(x){return x.some(function(y){return y[0]===f})?rowSf(x,f,3):null})}}).filter(function(x){return x.vals.some(function(v){return v!=null})});
  ln("asnr",sn.length?sn:[{name:T("Average SNR"),color:"#338ced",vals:col(8,function(){return null})}],{pad:2,fmt:db});
  var p=evs.filter(function(e){return!e[2]&&hit(e[6])}),w=width("scatter"),h=200,l=46;
  if(p.length){
    var X=function(r){return l+(Math.max(-130,Math.min(-30,r))+130)/100*(w-l-8)},Y=function(s){return h-(Math.max(-20,Math.min(15,s))+20)/35*(h-8)},s='<svg viewBox="0 0 '+w+" "+(h+34)+'" height="'+(h+34)+'" role="img">';
    [-20,-10,0,10].forEach(function(v){s+='<line x1="'+l+'" x2="'+w+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="'+INK.grid+'"/><text x="'+(l-7)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+" dB</text>"});
    [-120,-100,-80,-60,-40].forEach(function(v){s+='<text x="'+X(v)+'" y="'+(h+16)+'" text-anchor="middle">'+v+"</text>"});
    s+='<text x="'+(l+(w-l)/2)+'" y="'+(h+31)+'" text-anchor="middle">'+T("RSSI in dBm")+'</text>';
    p.forEach(function(e){s+='<circle cx="'+X(e[8])+'" cy="'+Y(e[7])+'" r="4.5" fill="'+(SFC[e[6]]||INK.mute)+'" stroke="'+INK.card+'" stroke-width="1.5" data-tip="'+esc(typ(e[3])+", "+sfName(e[6])+"\nSNR "+lc(e[7])+" dB\nRSSI "+e[8]+" dBm\n"+hms(e[1]))+'"/>'});
    var used={};p.forEach(function(e){used[e[6]]=1});
    chart("scatter",s+"</svg>"+legend(Object.keys(used).map(function(k){return[sfName(+k),SFC[k]||INK.mute]})),[T("Time"),T("Type"),"SF","SNR dB","RSSI dBm"],p.slice().reverse().map(function(e){return[hms(e[1]),typ(e[3]),e[6],e[7],e[8]]}));
  }else put("scatter",empty(T("No packets yet.")));
  if(L){var hh=totArr("hist",20),ser=sfSeries(function(f){var x=per(f);return x?x.hist:hh.map(function(){return 0})});
    chart("hist",bars("hist",ser,hh.map(function(_,i){return i%5===0?String(-20+i*2):""}),hh.map(function(v,i){return T("{0} to {1} dB",-20+i*2,-18+i*2)+"\n"+pks(v)+parts(ser,i)}),{h:200}),[T("SNR from (dB)"),T("Packets")].concat(ser.length>1?ser.map(function(x){return x.name}):[]),hh.map(function(v,i){return[-20+i*2,v].concat(ser.length>1?ser.map(function(x){return x.vals[i]}):[])}))}
  drawFail();drawGain();drawOff();
}
function show(id,on){q("#sx-"+id).closest(".sx-c").classList.toggle("sx-hide",!on)}
// Only some radios report the next two (LR2021); without data the cards stay hidden.
// H.fail, H.fail_hours: [time,[[sf,too weak,disturbed,broken off,rejected],...]], one entry for every period
// in which failures were counted. The first one is left out: counting began somewhere within it.
function drawFail(){
  var a=((H&&H.fail)||[]).slice(1),wk=((H&&H.fail_hours)||[]).slice(1);show("fail",a.length);show("fweek",wk.length>1);
  if(a.length){
    var why=[[T("Too weak"),"#9887ef"],[T("Disturbed"),"#d28e05"],[T("Broken off"),"#00a888"],[T("Rejected"),"#c65bd6"]],at={};
    H.slots.forEach(function(s){at[s[0]]=rowSum(s[8],1)});
    var per5=width("fail")<600?12:6,n=288/per5,t1=Math.floor(nowS()/300)*300,g=[],every=Math.ceil(n/8),i;
    for(i=0;i<n;i++)g.push({t:t1-(n-1-i)*per5*300-(per5-1)*300,ok:0,c:[0,0,0,0],on:0});
    a.forEach(function(x){var o=g[n-1-Math.floor((t1-x[0])/300/per5)];if(!o)return;o.on=1;o.ok+=at[x[0]]||0;why.forEach(function(_,j){o.c[j]+=rowSum(x[1],j+1)})});
    var ser=why.map(function(y,j){return{name:y[0],color:y[1],vals:g.map(function(o){return o.c[j]})}}).filter(function(s){return sum(s.vals)}),all=sum(ser.map(function(s){return sum(s.vals)})),ok=sum(g.map(function(o){return o.ok}));
    function share(o){return pct(sum(o.c),sum(o.c)+o.ok)}
    chart("fail",(all?bars("fail",ser,g.map(function(o,k){return k%every===Math.floor(every/2)?hm(o.t):""}),g.map(function(o){return hm(o.t)+" – "+hm(o.t+per5*300)+"\n"+(o.on?T("Failed: {0} ({1})",sum(o.c),share(o))+ser.map(function(s){return"\n"+s.name+": "+s.vals[g.indexOf(o)]}).join("")+"\n"+T("Received: {0}",o.ok):T("not counted"))}),{h:190}):empty(T("None failed.")))
      +'<p class="sx-expl"><b>'+T("{0} of the receptions failed since {1}.",pct(all,all+ok),when(a[0][0]))+"</b> "
      +[T("Too weak: the signal was below what this spreading factor needs."),T("Disturbed: strong enough, but damaged, for example because two nodes sent at the same time."),T("Broken off: the radio chip stopped after the start of the packet."),
        T("Rejected: the radio chip reported no damage, but the software could not be sure of it and dropped the packet.")].filter(function(_,j){return sum(g.map(function(o){return o.c[j]}))}).join(" ")
      +" "+T("Often another copy of the same packet arrives undamaged.")+"</p>"+unreadNote()+rejectNote(),
      [T("From"),T("Received"),T("Share")].concat(ser.map(function(s){return s.name})),g.map(function(o,k){return o.on?[when(o.t),o.ok,share(o)].concat(ser.map(function(s){return s.vals[k]})):null}).filter(Boolean).reverse())}
  if(wk.length>1){
    var by={},TM=wk.map(function(x){return x[0]}),many=sfAll().length>1;H.hours.forEach(function(x){by[x[0]]=x[1]});
    var ls=sfOn().map(function(f){return{name:sfName(f),color:SFC[f],vals:wk.map(function(x){var b=sum(((x[1]||[]).filter(function(y){return y[0]===f})[0]||[0]).slice(1)),r=rowSf(by[x[0]],f,1);return b+r>=10?b/(b+r)*100:null})}}).filter(function(s){return s.vals.some(function(v){return v!=null})});
    chart("fweek",ls.length?lines("fweek",ls,TM,{zero:1,gap:5400,at:when,fmt:function(v){return pc(v,0)}}):empty(T("No data yet.")),[T("Time")].concat(ls.map(function(s){return s.name})),TM.map(function(t,k){return[when(t)].concat(ls.map(function(s){return s.vals[k]==null?"—":pc(s.vals[k],0)}))}).reverse())}
}
// H.unread: [time,count] per 5 minutes: packet starts the radio could not read. Not per SF, and a lower bound.
function unreadNote(){
  var u=((H&&H.unread)||[]).slice(1);if(!u.length)return'<p class="sx-expl">'+T("Packets that are lost before their start is understood go unnoticed.")+"</p>";
  var n=sum(u.map(function(x){return x[1]}));
  return'<p class="sx-expl"><b>'+T("Not in the chart: at least {0} packet start could not be read since {1}.|Not in the chart: at least {0} packet starts could not be read since {1}.",n,when(u[0][0]))+"</b> "
    +T("The radio noticed that something began, but not what: a packet that was too weak or disturbed, one of another LoRa network, or noise. It does not know the spreading factor either, so this number is the same for every SF.")+"</p>"}
// L.rejected: packets the radio delivered without an error, but which are no packet this firmware can read; by reason, since the restart.
function rejectNote(){
  var r=L&&L.rejected;if(!r)return"";
  var n=sum(r),why=[T("no free packet buffer"),T("newer packet format"),T("reserved path format"),T("path longer than the packet"),T("content too long")];
  if(!n)return'<p class="sx-expl">'+T("Since the last restart, every packet that arrived without an error was one this firmware could read.")+"</p>";
  return'<p class="sx-expl"><b>'+T("Also not in the chart: {0} packet arrived without an error since the last restart, but could not be used.|Also not in the chart: {0} packets arrived without an error since the last restart, but could not be used.",n)+"</b> "
    +r.map(function(x,i){return x?why[i]+": "+num(x):""}).filter(Boolean).join(", ")+". "
    +T("Apart from a missing buffer, such a packet comes from another LoRa network on the same settings, from a newer firmware, or it was damaged and its checksum fitted by chance.")+"</p>"}
function drawGain(){
  var g=((L&&L.gain)||[]).filter(function(x){return hit(x[0])});show("gain",g.length);if(!g.length)return;
  var one=[];for(var i=1;i<14;i++)one.push(i);
  var ser=sfSeries(function(f){var x=g.filter(function(y){return y[0]===f})[0];return x?x.slice(1):one.map(function(){return 0})});
  var tot=one.map(function(i){return sum(g.map(function(x){return x[i]}))}),all=sum(tot),low=sum(tot.slice(0,6));
  chart("gain",bars("gain",ser,one.map(String),one.map(function(i){return T("Step {0} of 13",i)+"\n"+pks(tot[i-1])+parts(ser,i-1)}),{h:170})
    +'<p class="sx-expl">'+T("Step 13 is the highest gain and hears the weakest signals. For a strong signal the receiver turns itself down, and weak nodes are not heard at that moment.")+" "
    +T("{0} of the packets since {1} came in at step 6 or lower.",pct(low,all),when(L.gain_since))+"</p>",
    [T("Step"),T("Packets")].concat(ser.length>1?ser.map(function(x){return x.name}):[]),one.map(function(i){return[i,tot[i-1]].concat(ser.length>1?ser.map(function(x){return x.vals[i-1]}):[])}))}
// Nodes by their own adverts, relays by every packet they handed to us; [name, node, packets, Hz].
function offList(){
  var m={};if(!N)return[];
  function put1(k,node,label,f){var o=m[k]||(m[k]=[label,node,0,0]);o[3]=(o[3]*o[2]+f[1]*f[0])/(o[2]+f[0]);o[2]+=f[0]}
  N.nodes.forEach(function(n){if(n.fo&&n.fo[0]&&heardOn(n))put1(n.k,n,nm(n),n.fo)});
  N.relays.forEach(function(x){if(!x[6]||!x[6][0]||!x[1].some(function(y){return hit(y[0])}))return;var h=can(x[0]),o=who(h);put1(o.one?o.one.k:h,o.one,o.label,x[6])});
  return Object.keys(m).map(function(k){return m[k]}).filter(function(o){return o[2]>=3})}
function drawOff(){
  var a=offList();show("foff",a.length>2);if(a.length<3)return;
  var mid=median(a.map(function(o){return o[3]})),bw=st.cfg&&st.cfg.radio&&st.cfg.radio.bw;
  function khz(v){return(v<0?"−":"+")+dec(Math.abs(v)/1e3,1)+" kHz"}
  a.forEach(function(o){o[4]=o[3]-mid;o[5]=bw?Math.abs(o[4])/bw/10:null});
  a.sort(function(x,y){return Math.abs(y[4])-Math.abs(x[4])});
  var bad=a.filter(function(o){return o[5]>10}).length;
  put("foff",'<p class="sx-expl" style="margin:0 0 8px">'+(bw?(bad?T("{0} transmitter is noticeably off.|{0} transmitters are noticeably off.",bad):T("All transmitters are close together."))+" "
      +T("LoRa copes with about a quarter of the bandwidth, here {0} kHz. The further off a node is, the sooner its weak packets are lost.",dec(bw/4,1))+" ":"")
      +T("The middle of all is {0} from the frequency of this node.",khz(mid))+(L&&L.own_freq?" "+T("This node itself is {0} Hz off its set frequency, give or take {1} Hz (measured against network time over {2} hours).",(L.own_freq[0]<0?"−":"+")+num(Math.abs(L.own_freq[0])),num(L.own_freq[1]),num(L.own_freq[2])):"")+'</p><div class="sx-scroll" style="max-height:340px"><table>'
    +thead([T("Node"),T("Off by"),T("Share of the bandwidth"),T("Packets")])+a.slice(0,30).map(function(o){
      return"<tr"+(o[1]?' data-k="'+o[1].k+'"':"")+'><td><div class="sx-nm">'+(o[1]?icon(o[1].t)+" ":"")+esc(o[0])+"</div></td><td>"+khz(o[4])+"</td><td>"+(o[5]==null?"—":pc(o[5])+" "+(o[5]>20?"▲ "+T("far off"):o[5]>10?"△ "+T("noticeable"):"✓ "+T("fine")))+"</td><td>"+num(o[2])+"</td></tr>"}).join("")+"</table></div>")}

function spark(a){if(!a||a.length<2)return"";var lo=Math.min.apply(null,a),hi=Math.max.apply(null,a),r=Math.max(4,hi-lo);
  return'<svg viewBox="0 0 60 18" style="width:60px;height:18px;display:inline-block;vertical-align:middle"><polyline fill="none" stroke="#338ced" stroke-width="2" stroke-linejoin="round" points="'+a.map(function(v,i){return(2+i*56/(a.length-1)).toFixed(1)+","+(15-(v-lo)/r*12).toFixed(1)}).join(" ")+'"/></svg>'}
function sfList(n){var a=[];for(var i=5;i<13;i++)if(n.sm&(1<<i))a.push("SF"+i);return a.join(", ")||"—"}
function drawNodes(){
  if(!N){put("ntable",empty(T("Loading…")));return}
  var f=find.toLowerCase(),t=nowS();
  var all=nodes(),rows=all.filter(function(n){return(!f||n.n.toLowerCase().indexOf(f)>=0||n.k.indexOf(f)===0)});
  var get={n:function(n){return nm(n).toLowerCase()},t:function(n){return T(dev(n.t).n)},l:function(n){return n.l},km:function(n){var d=km(n);return d==null?-1:d},h:function(n){return n.h},snr:function(n){return n.snr==null?-99:n.snr},sm:function(n){return n.sm},c:function(n){return n.c}}[sortBy];
  rows.sort(function(a,b){var x=get(a),y=get(b);return(x<y?-1:x>y?1:0)*sortDir});
  q("#sx-ncount").textContent=T("{0} of {1} nodes",rows.length,all.length)+(N.nodes.length>=N.max?" "+T("(list full; a new node replaces the one not heard for the longest time)"):"");
  var th=[["n",T("Node")],["t",T("Type")],["l",T("Last heard")],["km",T("Distance")],["h",T("Relays")],["snr",T("Direct signal")],["sm",T("Heard on")],["c",T("Adverts")]];
  put("ntable",rows.length?"<table><tr>"+th.map(function(h){return'<th data-s="'+h[0]+'">'+h[1]+(sortBy===h[0]?(sortDir<0?" ↓":" ↑"):"")+"</th>"}).join("")+"</tr>"+rows.map(function(n){
    var tag=!listFull()&&n.f&&L&&L.since&&n.f-L.since>86400&&t-n.f<86400?'<span class="sx-tag">'+T("new")+'</span>':n.l&&t-n.l>172800&&n.c>2?'<span class="sx-tag">'+T("silent")+'</span>':"";
    return'<tr data-k="'+n.k+'"><td><div class="sx-nm">'+icon(n.t)+" "+esc(nm(n))+tag+"</div></td><td>"+T(dev(n.t).n)+"</td><td>"+ago(n.l)+"</td><td>"+kms(km(n))+"</td><td>"+(n.h?n.h:T("direct"))+"</td><td>"+(n.d?db(n.snr)+" "+spark(n.sp):"—")+"</td><td>"+sfList(n)+"</td><td>"+num(n.c)+"</td></tr>"}).join("")+"</table>"
    :empty(f?T("No node matches your search."):T("No adverts received yet. Nodes appear when they announce themselves.")));
}

function drawPaths(){
  if(!N)return;
  var rel=relays(),E=edges();
  if(!rel.length){put("river",empty(T("No relayed packets yet.")));put("relays",empty(T("Nothing yet.")));return}
  var top=rel.slice(0,8),w=width("river"),pad=10,h=0,sum=top.reduce(function(a,r){return a+r[1]},0),H0=Math.max(260,top.length*44),colW=w<600?96:170;
  var src={},links=[];
  top.forEach(function(r){E.filter(function(e){return e[1]===r[0]}).sort(function(a,b){return b[2]-a[2]}).slice(0,4).forEach(function(e){links.push([e[0],r[0],e[2]]);src[e[0]]=(src[e[0]]||0)+e[2]})});
  var srcs=Object.keys(src).sort(function(a,b){return src[b]-src[a]}).slice(0,12);links=links.filter(function(l){return srcs.indexOf(l[0])>=0});
  var k=Math.max(0.0001,(H0-pad*top.length)/sum),ks=Math.min(k,(H0-pad*srcs.length)/Math.max(1,srcs.reduce(function(a,s){return a+src[s]},0)));
  var x1=colW,x2=colW+(w-colW*2)*.55,x3=w-46,yS={},yR={},y=0,s="";
  var ps=Math.max(pad,(H0-srcs.reduce(function(a,q){return a+Math.max(3,src[q]*ks)},0))/Math.max(1,srcs.length));
  srcs.forEach(function(a){yS[a]={y:y,o:0,h:Math.max(3,src[a]*ks)};y+=yS[a].h+ps});h=y;y=0;
  top.forEach(function(r){yR[r[0]]={y:y,i:0,h:Math.max(3,r[1]*k)};y+=yR[r[0]].h+pad});h=Math.max(h,y);
  function rib(xa,ya,xb,yb,ta,tb,c,o,tip){var m=(xa+xb)/2;return'<path d="M'+xa+" "+ya+"C"+m+" "+ya+" "+m+" "+yb+" "+xb+" "+yb+"V"+(yb+tb)+"C"+m+" "+(yb+tb)+" "+m+" "+(ya+ta)+" "+xa+" "+(ya+ta)+'z" fill="'+c+'" opacity="'+o+'" data-tip="'+esc(tip)+'"/>'}
  links.sort(function(a,b){return yR[a[1]].y-yR[b[1]].y}).forEach(function(l){var a=yS[l[0]],b=yR[l[1]],ta=l[2]*ks,tb=Math.min(l[2]*k,b.h-b.i);s+=rib(x1+8,a.y+a.o,x2,b.y+b.i,ta,Math.max(1,tb),"#338ced",.28,who(l[0]).label+" → "+who(l[1]).label+"\n"+pks(l[2]));a.o+=ta;b.i+=Math.max(0,tb)});
  var yy=(h-pad-sum*k)/2,y0=yy;
  top.forEach(function(r){var b=yR[r[0]];s+=rib(x2+8,b.y,x3,yy,b.h,b.h,"#338ced",.5,who(r[0]).label+" → "+T("You")+"\n"+pks(r[1])+", "+T("average SNR {0}",db(r[2])));yy+=b.h});
  function cut(t){var m=w<600?13:24;return esc(t.length>m?t.slice(0,m-1)+"…":t)}
  srcs.forEach(function(a){var b=yS[a];s+='<rect x="'+x1+'" y="'+b.y+'" width="8" height="'+b.h+'" rx="3" fill="'+INK.known+'"/><text x="'+(x1-6)+'" y="'+(b.y+b.h/2+4)+'" text-anchor="end">'+cut(who(a).label)+"</text>"});
  top.forEach(function(r){var b=yR[r[0]];s+='<rect x="'+x2+'" y="'+b.y+'" width="8" height="'+b.h+'" rx="3" fill="'+INK.known+'"/><text x="'+(x2+14)+'" y="'+(b.y+b.h/2+4)+'" style="fill:'+INK.text+'">'+cut(who(r[0]).label)+"</text>"});
  s+='<rect x="'+x3+'" y="'+y0+'" width="10" height="'+Math.max(3,yy-y0)+'" rx="4" fill="'+INK.text+'"/><text x="'+(x3+16)+'" y="'+((y0+yy)/2+4)+'" style="fill:'+INK.text+';font-weight:600">'+T("You")+'</text>';
  chart("river",'<svg viewBox="0 0 '+w+" "+h+'" height="'+h+'" role="img">'+s+"</svg>",[T("From"),T("To"),T("Packets")],top.map(function(r){return[who(r[0]).label,T("You"),r[1]]}).concat(links.map(function(l){return[who(l[0]).label,who(l[1]).label,l[2]]})));
  put("relays",'<div class="sx-scroll"><table>'+thead([T("Relay"),T("Packets"),T("Share"),T("Average SNR"),T("Best SNR"),T("Distance"),T("Last heard")])+rel.map(function(r){var o=who(r[0]);
    return"<tr"+(o.one?' data-k="'+o.one.k+'"':"")+'><td><div class="sx-nm">'+esc(o.label)+"</div></td><td>"+num(r[1])+"</td><td>"+pct(r[1],rel.reduce(function(a,x){return a+x[1]},0))+"</td><td>"+db(r[2])+"</td><td>"+db(r[3])+"</td><td>"+(o.one?kms(km(o.one)):"—")+"</td><td>"+ago(r[4])+"</td></tr>"}).join("")
    +'</table></div><div class="sub" style="margin:10px 0 0">'+T("Packets name their relays only by the first bytes of the key. “2 possible” means that several known nodes match; numbers and letters alone mean that the relay has not announced its name yet.")+'</div>');
}

// H.batt_runs: [start,end,mV at the start,lowest mV,how it ended: 0 still running, 1 charger, 2 went off], oldest first.
// The end of a run that stopped with the node is the last value saved, up to 15 minutes early.
function battRuns(){return(H&&H.batt_runs)||[]}
function battOpen(){var a=battRuns(),r=a[a.length-1];return r&&r[4]===0?r:null}
function battLeft(o){   // from the latest run that went on until the node went off and began at a similar voltage
  var p=battRuns().filter(function(r){return r[4]===2&&Math.abs(r[2]-o[2])<=120}).pop();if(!p)return null;
  return{was:p[1]-p[0],left:p[1]-p[0]-(o[1]-o[0])}}
function battNote(){
  if(!H||!H.batt_runs||!S||!S.batt_mv)return"";
  var a=battRuns(),o=battOpen(),v=function(mv){return dec(mv/1e3,2)},x=o&&battLeft(o),how=[T("still running"),T("charger came back"),T("the node went off")];
  return'<p class="sx-expl"><b>'+(o?T("On battery for {0}: from {1} V down to {2} V.",dur(o[1]-o[0]),v(o[2]),v(o[3])):T("Not running on battery."))+"</b> "
    +(o?x?x.left>0?T("The last run from such a charge lasted at least {0} until the node went off. By that, about {1} is left.",dur(x.was),dur(x.left)):T("It has already run longer than the last time ({0}).",dur(x.was))
        :T("How long it lasts is known after one run until the battery is empty: the voltage alone says little about it.")
      :a.length?"":T("Each run on battery is noted here, so you can see how long a charge really lasts on this node."))+"</p>"
    +(a.length?'<div class="sx-scroll"><table>'+thead([T("Unplugged"),T("Lasted"),T("Voltage"),T("Ended")])+a.slice().reverse().map(function(r){return"<tr><td>"+when(r[0])+"</td><td>"+(r[4]===2?T("at least {0}",dur(r[1]-r[0])):dur(r[1]-r[0]))+"</td><td>"+v(r[2])+" → "+v(r[3])+" V</td><td>"+how[r[4]]+"</td></tr>"}).join("")+"</table></div>":"")}
/* backup and restore of the statistics file (portal only) */
var BK={busy:"",file:null,msg:"",bad:false};
function drawBackup(){
  if(HOST)return;
  put("bak",'<p class="sx-expl">'+T("A firmware update keeps the statistics by itself. Save the file before you erase the node completely or move to another board of the same kind.")+"</p>"
    +(BK.file&&!BK.busy?'<p class="sx-expl" style="color:'+INK.warn+'"><b>'+T("This replaces everything the node has collected so far with the content of {0}.",esc(BK.file.name))+'</b></p><div class="sx-bar"><button class="sx-btn go" data-bak="yes">'+T("Yes, replace")+'</button><button class="sx-btn" data-bak="no">'+T("Cancel")+"</button></div>"
      :'<div class="sx-bar"><button class="sx-btn" data-bak="save"'+(BK.busy?" disabled":"")+">"+T("Save to a file")+'</button><button class="sx-btn" data-bak="pick"'+(BK.busy?" disabled":"")+">"+T("Restore from a file")+'</button><span class="sub" style="margin:0'+(BK.bad?";color:"+INK.warn:"")+'">'+esc(BK.msg)+"</span></div>")
    +'<input type="file" id="sx-bakf" accept=".bin" hidden>');
}
function bakEnd(msg,bad){BK.busy="";BK.file=null;BK.msg=msg;BK.bad=!!bad;drawBackup()}
function bakWait(what,done,n){   // asks every second until done(answer) is true
  return part(what).then(function(r){if(done(r))return r;if(n>40)throw new Error(T("no answer from the node"));return new Promise(function(f){setTimeout(f,1000)}).then(function(){return bakWait(what,done,(n||0)+1)})})}
function bak(what){
  if(what==="no"){BK.file=null;drawBackup();return}
  if(BK.busy)return;
  if(what==="pick"){var i=q("#sx-bakf");if(i){i.value="";i.click()}return}
  if(what==="save"){
    BK.busy="save";BK.msg=T("Preparing the file…");BK.bad=false;drawBackup();
    bakWait("ready",function(r){return r.ready}).then(function(){return fetch("/api/statistics?part=file",{cache:"no-store"})}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.blob()}).then(function(blob){
      var a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download="meshcore-statistics-"+new Date().toISOString().slice(0,10)+".bin";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},10000);bakEnd("")
    }).catch(function(e){bakEnd(T("The file could not be prepared:")+" "+e.message,1)});
    return}
  if(what==="yes"&&BK.file){
    var f=BK.file;BK.busy="load";BK.msg=T("Sending the file…");BK.bad=false;drawBackup();
    fetch("/api/statistics",{method:"POST",headers:{"Content-Type":"application/octet-stream"},body:f}).then(function(r){
      if(r.status===202)return bakWait("restore",function(x){return x.state>1});
      return r.json().catch(function(){return{}}).then(function(j){throw new Error(j.error||("HTTP "+r.status))})
    }).then(function(x){
      if(x.state!==2)throw new Error(T("this is not a statistics file of this kind of node"));
      bakEnd(T("The statistics were restored."));toast(T("The statistics were restored."));setTimeout(function(){location.reload()},1500)
    }).catch(function(e){bakEnd(T("Not restored:")+" "+e.message,1)})}
}
function drawHealth(){
  drawBackup();
  if(S&&S.uptime_s!=null)put("ht",tile(T("Uptime"),dur(S.uptime_s),"",T("since the last restart"))+(S.batt_mv?tile(T("Battery"),dec(S.batt_mv/1e3,2),"V",H&&H.batt_runs?battOpen()?T("on battery for {0}",dur(battOpen()[1]-battOpen()[0])):T("not running on battery"):""):tile(T("Battery"),"—","",T("none connected")))+tile(T("Free memory"),Math.round(S.heap_free/1024),"KB",T("lowest since the restart: {0} KB",Math.round(S.heap_min/1024)))
    +tile(T("WiFi signal"),S.wifi_rssi==null?"—":S.wifi_rssi,S.wifi_rssi==null?"":"dBm",S.wifi_rssi==null?esc(S.network_medium||""):S.wifi_rssi>-60?T("strong"):S.wifi_rssi>-75?T("good"):T("weak"))
    +tile(T("Send queue"),S.tx_queue,"",T("waiting for the radio"))+(L&&L.forced!=null?tile(T("Sent on a busy channel"),num(L.forced),"",T("no gap within 4 seconds, since the last restart")):"")+tile(T("MQTT queue"),S.mqtt_queue,"",T("waiting for the network"))
    +(L&&L.chip_temp?tile(T("Radio chip"),dec(L.chip_temp[0],1),"°C",T("{0} to {1} °C since the last restart",dec(L.chip_temp[1],1),dec(L.chip_temp[2],1))):""));
  var sl=H?H.slots:[],TM=sl.map(function(s){return s[0]});
  [["batt",6,T("Battery"),function(v){return dec(v/1e3,2)+" V"},40],["heap",7,T("Free memory"),function(v){return Math.round(v)+" KB"},8]].forEach(function(c){
    var v=sl.map(function(s){return s[c[1]]||null});
    chart(c[0],(sl.length>1?lines(c[0],[{name:c[2],color:"#338ced",vals:v}],TM,{fmt:c[3],pad:c[4]}):empty(T("Not enough data yet. A value is stored every 5 minutes.")))+(c[0]==="batt"?battNote():""),[T("Time"),c[2]],TM.map(function(t,i){return[when(t),v[i]==null?null:c[3](v[i])]}).reverse())});
  if(!S)return;
  var a=S.slots||[],sn={ok:T("connected"),wait:T("waiting"),fail:T("failed"),disc:T("not connected")};
  put("mqtt",a.length?'<div class="sx-scroll"><table>'+thead([T("Server"),T("State"),T("Delivered"),T("Failed"),T("Success")])+a.map(function(x){return"<tr><td>"+x.n+" · "+esc(x.name)+'</td><td><span class="pill '+esc(x.state)+'">'+esc(sn[x.state]||x.state)+"</span></td><td>"+num(x.ok)+"</td><td>"+num(x.err)+"</td><td>"+pct(x.ok,x.ok+x.err)+"</td></tr>"}).join("")+"</table></div>":empty(T("No MQTT server is set up.")));
}

/* ---------- map ---------- */
var M={cx:0,cy:0,z:9,ready:false,radar:false,failed:false,loaded:0,tiles:{},order:[],hide:{},links:true,sel:null,pulses:[],hits:[]};
function merc(lat,lon){var s=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return[(lon+180)/360,.5-Math.log((1+s)/(1-s))/(4*Math.PI)]}
function fit(c,h){var r=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r);c.style.height=h+"px"}var g=c.getContext("2d");g.setTransform(r,0,0,r,0,0);return g}
function mapH(){return Math.max(340,Math.min(700,window.innerHeight-250))}
function scale(){return 256*Math.pow(2,M.z)}
function placed(){return N?nodes().filter(function(n){return n.lat!=null}):[]}
function shown(){return placed().filter(function(n){return!M.hide[DEV[n.t]?n.t:0]})}
function mapFit(){
  var a=placed();if(home&&a.length){a=a.slice().sort(function(x,y){return km(x)-km(y)});a=a.slice(0,Math.max(1,Math.ceil(a.length*.9)))}   // a stray position must not zoom out to the world
  var p=a.map(function(n){return merc(n.lat,n.lon)});if(home)p.push(merc(home.lat,home.lon));if(!p.length)return;
  var X=p.map(function(v){return v[0]}),Y=p.map(function(v){return v[1]}),x0=Math.min.apply(0,X),x1=Math.max.apply(0,X),y0=Math.min.apply(0,Y),y1=Math.max.apply(0,Y),c=q("#sx-mapc");
  M.cx=(x0+x1)/2;M.cy=(y0+y1)/2;
  M.z=Math.max(2,Math.min(13,Math.log2(Math.min((c.clientWidth-90)/Math.max(1e-6,x1-x0),(mapH()-90)/Math.max(1e-6,y1-y0))/256)));M.ready=true;
}
function P(lat,lon,w,h){var m=merc(lat,lon),s=scale();return[(m[0]-M.cx)*s+w/2,(m[1]-M.cy)*s+h/2]}
function tileImg(z,x,y){
  var k=z+"/"+x+"/"+y,t=M.tiles[k];if(t)return t;
  t=M.tiles[k]=new Image();
  t.onload=function(){t.ok=1;M.loaded++;M.failed=false};
  t.onerror=function(){if(!M.loaded&&!M.failed){M.failed=true;mapBar()}};
  t.src="https://tile.openstreetmap.org/"+k+".png";
  M.order.push(k);if(M.order.length>240)delete M.tiles[M.order.shift()];
  return t;
}
function shape(g,s,x,y,r){g.beginPath();if(s==="diamond"){g.moveTo(x,y-r*1.25);g.lineTo(x+r*1.25,y);g.lineTo(x,y+r*1.25);g.lineTo(x-r*1.25,y);g.closePath()}else if(s==="square")g.rect(x-r,y-r,r*2,r*2);else if(s==="triangle"){g.moveTo(x,y-r*1.25);g.lineTo(x+r*1.2,y+r);g.lineTo(x-r*1.2,y+r);g.closePath()}else g.arc(x,y,r,0,7)}
function drawMap(){
  var c=q("#sx-mapc");if(!c)return;
  var h=mapH(),g=fit(c,h),w=c.clientWidth,radar=M.radar||M.failed,t=performance.now()/1e3;
  if(!M.ready&&N)mapFit();
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);
  if(!M.ready){g.fillStyle=INK.mute;g.font="13px system-ui";g.textAlign="center";g.fillText(N?T("No positions yet. Set this node's position on the Radio tab, or wait for adverts."):T("Loading…"),w/2,h/2);return}
  var s=scale(),hp=home?P(home.lat,home.lon,w,h):null;
  if(!radar){
    var z=Math.max(1,Math.min(18,Math.round(M.z))),n=Math.pow(2,z),ts=s/n,x0=Math.floor(M.cx*n-w/2/ts),x1=Math.floor(M.cx*n+w/2/ts),y0=Math.max(0,Math.floor(M.cy*n-h/2/ts)),y1=Math.min(n-1,Math.floor(M.cy*n+h/2/ts));
    for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var im=tileImg(z,((x%n)+n)%n,y);if(im.ok)g.drawImage(im,(x/n-M.cx)*s+w/2,(y/n-M.cy)*s+h/2,ts+.5,ts+.5)}
    // Bright map to dark: invert, keep only the brightness in navy, then dim. On light it only gets paler.
    (INK.scheme==="light"?[["source-over","#f1f5fa66"]]:[["difference","#fff"],["color","#24476f"],["multiply","#9fb4d2"]]).forEach(function(o){g.globalCompositeOperation=o[0];g.fillStyle=o[1];g.fillRect(0,0,w,h)});
    g.globalCompositeOperation="source-over";
  }
  if(hp){   // distance rings; the mercator scale is taken at the node's latitude
    var pk=s/(40075*Math.cos(home.lat*Math.PI/180)),step=nice(Math.min(w,h)/5/pk);
    g.font="11px system-ui";g.textAlign="center";
    for(var i=1;i<=(radar?12:4);i++){g.strokeStyle=radar?INK.ring:INK.ring2;g.lineWidth=1;g.beginPath();g.arc(hp[0],hp[1],i*step*pk,0,7);g.stroke();g.fillStyle=INK.mute;g.fillText(lc(+(i*step).toFixed(2))+" km",hp[0],hp[1]-i*step*pk-4)}
    if(radar){
      g.strokeStyle=INK.ray;[0,45,90,135].forEach(function(a){var r=a*Math.PI/180,R=w+h;g.beginPath();g.moveTo(hp[0]-Math.sin(r)*R,hp[1]+Math.cos(r)*R);g.lineTo(hp[0]+Math.sin(r)*R,hp[1]-Math.cos(r)*R);g.stroke()});
      if(!calm&&g.createConicGradient){var a0=t*.9%(Math.PI*2),cg=g.createConicGradient(a0,hp[0],hp[1]);cg.addColorStop(0,"rgba(51,140,237,0)");cg.addColorStop(.82,"rgba(51,140,237,0)");cg.addColorStop(1,"rgba(51,140,237,.28)");g.fillStyle=cg;g.beginPath();g.arc(hp[0],hp[1],Math.max(w,h),0,7);g.fill()}
    }
  }
  var vis=shown();
  if(M.links&&hp)vis.forEach(function(n){if(!n.d)return;var p=P(n.lat,n.lon,w,h);g.strokeStyle=snrCol(n.snr);g.globalAlpha=.75;g.lineWidth=1+Math.max(0,Math.min(3,(n.snr+15)/9));g.beginPath();g.moveTo(hp[0],hp[1]);g.lineTo(p[0],p[1]);g.stroke();g.globalAlpha=1});
  M.pulses=M.pulses.filter(function(u){return t-u.t<u.p.length*.45+.8});
  M.pulses.forEach(function(u){
    var pts=u.p.map(function(a){return P(a.lat,a.lon,w,h)}),k=(t-u.t)/.45,i=Math.floor(k);
    if(i<0)return;   // staggered start
    if(i<pts.length-1){var f=k-i,A=pts[i],B=pts[i+1],X=A[0]+(B[0]-A[0])*f,Y=A[1]+(B[1]-A[1])*f;
      g.strokeStyle=u.c;g.lineWidth=2;g.globalAlpha=.6;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var j=1;j<=i;j++)g.lineTo(pts[j][0],pts[j][1]);g.lineTo(X,Y);g.stroke();g.globalAlpha=1;
      g.fillStyle=INK.me;g.shadowColor=u.c;g.shadowBlur=16;g.beginPath();g.arc(X,Y,4.5,0,7);g.fill();g.shadowBlur=0}
    else{var e=pts[pts.length-1],r=k-(pts.length-1);if(r<1.8){g.globalAlpha=1-r/1.8;g.strokeStyle=u.c;g.lineWidth=2;g.beginPath();g.arc(e[0],e[1],10+r*22,0,7);g.stroke();g.globalAlpha=1}}
  });
  M.hits=[];var boxes=[],now=nowS();
  vis.slice().sort(function(a,b){return(a.d||0)-(b.d||0)}).forEach(function(n){
    var p=P(n.lat,n.lon,w,h);if(p[0]<-20||p[1]<-20||p[0]>w+20||p[1]>h+20)return;
    var d=dev(n.t),sel=M.sel===n.k,r=sel?9:6.5;
    g.globalAlpha=now-n.l>172800?.4:1;g.fillStyle=d.c;g.strokeStyle=sel?INK.me:INK.canvas;g.lineWidth=2;shape(g,d.s,p[0],p[1],r);g.fill();g.stroke();g.globalAlpha=1;
    M.hits.push([p[0],p[1],n]);
  });
  g.font="600 11px system-ui";g.textAlign="left";
  M.hits.slice().reverse().forEach(function(a){   // labels where they fit, best heard first
    if(M.hits.length>14&&M.z<9.5&&M.sel!==a[2].k&&!a[2].d)return;
    var tx=nm(a[2]);if(tx.length>20)tx=tx.slice(0,19)+"…";var b=[a[0]+11,a[1]-8,g.measureText(tx).width,16];
    if(boxes.some(function(o){return b[0]<o[0]+o[2]+4&&o[0]<b[0]+b[2]+4&&b[1]<o[1]+o[3]&&o[1]<b[1]+b[3]}))return;boxes.push(b);
    g.lineWidth=3;g.strokeStyle=INK.halo;g.strokeText(tx,b[0],a[1]+4);g.fillStyle=INK.text;g.fillText(tx,b[0],a[1]+4)});
  if(hp){g.strokeStyle=INK.me;g.lineWidth=2.5;g.fillStyle=INK.canvas;g.beginPath();g.arc(hp[0],hp[1],9,0,7);g.fill();g.stroke();g.fillStyle=INK.me;g.beginPath();g.arc(hp[0],hp[1],3.5,0,7);g.fill()}
}
function pulse(e){   // a packet runs along the relays whose positions are known
  if(calm||!home||!N)return;
  var a=[],me={lat:home.lat,lon:home.lon};
  if(e[2]){M.pulses.push({t:performance.now()/1e3,p:[me],c:INK.sent});return}
  var from=e[11]?N.nodes.filter(function(n){return n.k.indexOf(e[11])===0&&n.lat!=null})[0]:null;if(from)a.push(from);
  hops(e[13],e[12]).forEach(function(x){var o=who(can(x)).one;if(o&&o.lat!=null&&a[a.length-1]!==o)a.push(o)});
  a.push(me);M.pulses.push({t:performance.now()/1e3+M.pulses.length*.12,p:a,c:SFC[e[6]]||"#338ced"});if(M.pulses.length>30)M.pulses.shift();
}
function mapBar(){
  var b=q("#sx-mapbar");if(!b)return;
  var cnt={};placed().forEach(function(n){var t=DEV[n.t]?n.t:0;cnt[t]=(cnt[t]||0)+1});
  put("mapbar",[2,1,3,4,0].filter(function(t){return t||cnt[0]}).map(function(t){return'<button class="sx-chip'+(M.hide[t]?"":" on")+'" data-t="'+t+'" aria-pressed="'+!M.hide[t]+'">'+icon(t)+T(DEV[t].p)+" "+(cnt[t]||0)+"</button>"}).join("")
    +'<button class="sx-chip'+(M.links?" on":"")+'" data-links="1" aria-pressed="'+M.links+'">'+T("Direct links")+'</button><button class="sx-btn" data-radar="1" style="margin-left:auto">'+(M.radar||M.failed?T("Show street map"):T("Show radar"))+"</button>");
  var no=N?nodes().length-placed().length:0;
  put("mapnote",(M.failed?T("No internet connection to the map server, showing the radar instead.")+" ":"")+(no?T("{0} known node does not send a position and can't be shown here; see the Nodes page.|{0} known nodes do not send a position and can't be shown here; see the Nodes page.",no)+" ":"")+T("Lighter, thicker links = better signal. Faded = not heard for 2 days.")+(home?"":" "+T("Set this node's position on the Radio tab to see distances and links.")));
  put("att",M.radar||M.failed?"":'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>');
}
function mapInfo(){
  var n=M.sel&&(nodes().filter(function(x){return x.k===M.sel})[0]||byKey[M.sel]);
  if(!n){put("info","");return}
  function r(a,b){return"<p>"+a+"<span>"+b+"</span></p>"}
  put("info",'<div class="sx-info"><button aria-label="'+T("Close")+'" data-close="1">×</button><b>'+icon(n.t)+" "+esc(nm(n))+"</b>"+r(T("Type"),T(dev(n.t).n))+r(T("Last heard"),ago(n.l))+r(T("Distance"),kms(km(n)))+r(T("Path"),n.h?T("over {0} relay|over {0} relays",n.h):T("direct"))
    +(n.d?r(T("Direct signal"),lc(n.snr)+" dB, "+n.rssi+" dBm")+r(T("Best SNR"),lc(n.best)+" dB "+spark(n.sp)):"")+(n.sm?r(T("Heard on"),sfList(n)):"")+r(T("Adverts"),n.c)+r(T("First heard"),n.f?day(n.f):"—")+r(T("Key"),n.k.slice(0,12)+"…")+"</div>");
}
function mapEvents(){
  var c=q("#sx-mapc"),pt={},moved=0,pinch=0;
  function zoom(d,x,y){var w=c.clientWidth,h=c.clientHeight,s=scale(),mx=M.cx+(x-w/2)/s,my=M.cy+(y-h/2)/s;M.z=Math.max(2,Math.min(17.5,M.z+d));s=scale();M.cx=mx-(x-w/2)/s;M.cy=my-(y-h/2)/s}
  function at(e){var b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
  function near(p){var best=null,bd=18*18;M.hits.forEach(function(a){var d=(a[0]-p[0])*(a[0]-p[0])+(a[1]-p[1])*(a[1]-p[1]);if(d<bd){bd=d;best=a[2]}});return best}
  c.addEventListener("wheel",function(e){e.preventDefault();var p=at(e);zoom(-Math.max(-60,Math.min(60,e.deltaY))/160,p[0],p[1])},{passive:false});
  c.addEventListener("pointerdown",function(e){c.setPointerCapture(e.pointerId);pt[e.pointerId]=at(e);moved=0;pinch=0});
  c.addEventListener("pointermove",function(e){var p=at(e),o=pt[e.pointerId],ids=Object.keys(pt);
    if(!o){var n=near(p);tip(n?nm(n)+"\n"+T(dev(n.t).n)+", "+kms(km(n))+"\n"+ago(n.l):"",e);c.style.cursor=n?"pointer":"grab";return}
    pt[e.pointerId]=p;
    if(ids.length===2){var a=pt[ids[0]],b=pt[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(Math.log2(d/pinch),(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;moved=99;return}
    moved+=Math.abs(p[0]-o[0])+Math.abs(p[1]-o[1]);M.cx-=(p[0]-o[0])/scale();M.cy-=(p[1]-o[1])/scale()});
  function up(e){if(!pt[e.pointerId])return;var p=pt[e.pointerId];delete pt[e.pointerId];pinch=0;if(e.type==="pointerup"&&moved<6){var n=near(p);M.sel=n?n.k:null;mapInfo()}}
  c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);c.addEventListener("pointerleave",function(){tip("")});
  q(".sx-zoom").onclick=function(e){var z=e.target.dataset.z;if(z==null)return;if(z==="0")mapFit();else zoom(+z*.8,c.clientWidth/2,c.clientHeight/2)};
}

/* ---------- improve ----------
   Compares the settings with what the node has counted. Every suggestion says what it
   is based on, what would change, and what speaks against it. */
var U=null,A={open:"",ask:"",busy:"",err:"",undo:[]};   // U = /api/statistics?part=setup
try{A.undo=JSON.parse(sessionStorage.getItem("sx-undo"))||[]}catch(e){}
MARK.tip=["#d28e05","↑",K("Suggestion")];
var AREAS=[["safe",K("Security"),K("Who can get in and change something")],["mesh",K("Passing packets on"),K("How well your repeater serves the mesh")],["air",K("Radio"),K("Receiving well, sending within the rules")],["run",K("Running smoothly"),K("Clock, power, network and servers")]];
function isPrivate(h){h=String(h).replace(/^\w+:\/\//,"").replace(/[:\/].*/,"");return/^(10\.|192\.168\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)||/\.(local|lan|home|internal|fritz\.box)$/.test(h)||h.indexOf(".")<0}
function median(a){a=a.filter(function(x){return x!=null}).sort(function(x,y){return x-y});return a.length?a[a.length>>1]:null}
function neighbours(){   // relays heard directly in the last 24 hours, on the SF with the most of them: each SF is a mesh of its own
  var t=nowS()-86400,n={};N.relays.forEach(function(r){if(r[3]>t&&r[0].length>=4&&!isMe(r[0]))r[1].forEach(function(y){if(hit(y[0])&&y[1]>=10)n[y[0]]=(n[y[0]]||0)+1})});
  return Math.max.apply(null,[0].concat(Object.keys(n).map(function(f){return n[f]})))}
/* ---- timing, judged by what the node measured ----
   L.changes, newest first: [time,setting,was,is,[[sf,repeated,first,carried on,wait ms in all] before it ...]].
   Settings as in NodeStatistics::Setting; 6 = frequency, bandwidth or SF, which makes it another mesh. */
var SET=["txdelay","rxdelay","cad","int.thresh","tx","radio.rxgain"];
function setVal(k,v){return k<2?String(v/100):k===2||k===5?v?"on":"off":String(v)}
function counts(a){var o={};a.forEach(function(x){if(hit(x[0]))o[x[0]]=x.slice(1,5)});return o}
function countsNow(){return counts((L.rep||[]).map(function(x){return[x[0],x[1],x[2],x[3],x[4]*x[1]]}))}
function less(a,b){var o={};Object.keys(a).forEach(function(f){var y=b[f]||[0,0,0,0];o[f]=a[f].map(function(v,i){return Math.max(0,v-y[i])})});return o}
// Per SF since the last change: n repeated, first, carried on, held = ms from hearing a packet to
// starting to send it, most = the longest time the settings themselves can take for that.
function timing(){
  var c=st.cfg.radio,x=(L.changes||[])[0],m=x?less(countsNow(),counts(x[4])):countsNow();
  return Object.keys(m).map(Number).filter(function(f){return f&&m[f][0]>=50&&per(f)}).map(function(f){
    var v=m[f],p=per(f),air=p.air/Math.max(1,p.rx),most=air*(5*c.txdelay+(c.rxdelay>1?Math.pow(c.rxdelay,.85)-1:0));
    return{sf:f,n:v[0],first:v[1],on:v[2],held:Math.max(0,v[3]/v[0]-air),most:most}});
}
// How many standard errors the share of column i differs between a and b, SF by SF (Mantel-Haenszel).
function shift(a,b,i){var d=0,q=0;Object.keys(a).forEach(function(f){if(!b[f])return;var n=a[f][0],k=b[f][0],N=n+k,m=a[f][i]+b[f][i];if(!n||!k||N<2)return;d+=a[f][i]-n*m/N;q+=n*k*m*(N-m)/(N*N*(N-1))});return q?d/Math.sqrt(q):0}
function effects(){   // what became of the last changes
  var g=[],out=[];(L.changes||[]).forEach(function(x){var l=g[g.length-1];if(l&&l.t-x[0]<180){l.x.push(x);l.b=counts(x[4])}else g.push({t:x[0],x:[x],b:counts(x[4])})});
  // One card per setting: an older change of a setting that was changed again since is history,
  // and a row of cards about the same setting reads like a fault that keeps coming back.
  var seen={};
  g.forEach(function(e,i){
    var again=e.x.every(function(x){return seen[x[1]]});e.x.forEach(function(x){seen[x[1]]=1});
    if(again||out.length>2||e.x.some(function(x){return x[1]>5}))return;
    var next=g[i-1],prev=g[i+1],a=less(next?next.b:countsNow(),e.b),b=less(e.b,prev?prev.b:{}),n=0,wa=0,wb=0,sfs=Object.keys(a).filter(function(f){return a[f][0]>=20&&b[f]&&b[f][0]>=20});
    Object.keys(a).forEach(function(f){n+=a[f][0]});sfs.forEach(function(f){wa+=a[f][3];wb+=b[f][3]/b[f][0]*a[f][0]});
    out.push({t:e.t,x:e.x,i:i,n:n,a:a,b:b,sfs:sfs,secs:(next?next.t:nowS())-e.t,wait:wb?wa/wb:1,on:shift(a,b,2),first:shift(a,b,1)});
  });
  return out;
}
function drawEffects(){
  return effects().map(function(e){
    var ready=e.sfs.length&&e.n>=50,day=e.secs>=86400,k=!ready?0:e.on<=-2?-1:e.on>=2?1:e.wait>1.25||e.first<=-2?-1:e.wait<.8||e.first>=2?1:0,
      say=!ready?e.i?T("Too few packets were repeated until the next change."):T("Still measuring: a comparison needs about 50 repeated packets."):
        e.on>=2?T("Better: others carry on more of your packets."):e.on<=-2?T("Worse: others carry on fewer of your packets."):
        k>0?T("Better: your repeater is faster now. Whether others carry on more of your packets is not certain yet."):k<0?T("Worse: your repeater is slower now, or later than others more often."):T("No clear difference.");
    return'<div class="sx-c w" style="margin-bottom:12px"><h4>'+T("Did it help?")+" "+e.x.map(function(x){return"<code>"+SET[x[1]]+" "+lc(setVal(x[1],x[2]))+" → "+lc(setVal(x[1],x[3]))+"</code>"}).join(" ")+'</h4><div class="sub">'+T("Changed {0}",ago(e.t))+" · "+T("{0} packet repeated since|{0} packets repeated since",e.n,num(e.n))+'</div><p style="font-size:15px;margin:4px 0 8px;font-weight:600">'+(k>0?"✓ ":k<0?"! ":"")+say+"</p>"
      +(e.sfs.length?'<div class="sx-scroll"><table>'+thead([T("Spreading factor"),T("Time to pass on"),T("You were first"),T("Carried on by others")])+e.sfs.map(function(f){var a=e.a[f],b=e.b[f];return"<tr><td>SF"+f+"</td><td>"+dec(b[3]/b[0]/1e3,1)+" → "+dec(a[3]/a[0]/1e3,1)+" s</td><td>"+pct(b[1],b[0])+" → "+pct(a[1],a[0])+"</td><td>"+pct(b[2],b[0])+" → "+pct(a[2],a[0])+"</td></tr>"}).join("")+"</table></div>":"")
      +(ready&&!day&&!e.i?'<p class="sub" style="margin:8px 0 0">'+T("This is a first impression. Traffic differs between day and night, so wait a full day before you decide.")+"</p>":"")
      +(k<0&&!e.i&&e.x.length===1?'<div class="sx-bar"><button class="sx-btn" data-back="1"'+(A.busy?" disabled":"")+">"+T("Undo")+"</button></div>":"")+"</div>"}).join("");
}
function fate(){var a=F?(L.fates||[]).filter(function(x){return x[1]===F}).map(function(x){return x.slice(1)}):L.fate||[],o={all:0,ok:0,why:[0,0,0,0,0,0,0,0],days:a.length};a.forEach(function(d){for(var i=0;i<8;i++){o.why[i]+=d[i+1];o.all+=d[i+1]}});o.ok=o.why[0];return o}
function advice(){
  if(!L||!N||!H||!S||!U||!st.cfg)return null;
  var o=[],good=[],c=st.cfg.radio,m=st.cfg.mqtt,rep=c.repeat,r=reps(),fa=fate(),t=nowS(),old=L.since&&t-L.since>86400;
  // level, area, id, title, evidence, {plus: what it brings, care: what speaks against it, set, undo, go: view, tab}
  function add(l,a,id,ti,why,x){x=x||{};x.l=l;x.a=a;x.id=id;x.t=ti;x.why=why;o.push(x)}
  function ok(a,x){good.push([a,x])}
  function of(n){return T("{1} of {2} packets today.|{1} of {2} packets in the last {0} days.",fa.days,num(n),num(fa.all))}
  var cliTab=T("Open the CLI tab"),mqttTab=T("Open the MQTT tab"),devPage=T("Device page");

  /* security */
  if(U.password<2)add("warn","safe","pw",U.password?T("The admin password is easy to guess"):T("The admin password is a factory default"),U.password?T("It is shorter than 8 characters, or made of digits or letters only."):T("Everybody who knows MeshCore knows it."),
    {plus:T("This password opens this page and allows remote control over the radio, from anywhere in the mesh. Use 12 to 15 characters with letters and digits."),care:T("Everybody who manages this node needs the new password."),tab:"radio",label:T("Change it on the Radio tab")});
  else ok("safe",T("The admin password is not a simple one"));
  if(U.guest<0)add("info","safe","guest",T("Anybody can log in as a guest"),T("No guest password is set."),{plus:T("Guests can read status values, such as battery and neighbours, but change nothing. Many operators leave this open on purpose. To close it, set a password on the CLI tab: {0}","set guest.password …"),tab:"cli",label:cliTab});
  else ok("safe",T("Guests need a password"));
  if(m.snmp&&/^(public|private|)$/.test(m.snmp_community))add("tip","safe","snmp",T("SNMP answers to a well-known name"),T("The community is “{0}”, which every scanner tries first.",m.snmp_community||"public"),{plus:T("Choose another community name, or switch SNMP off when nothing reads it."),set:"set snmp off",undo:"set snmp on",label:T("Switch SNMP off")});
  else ok("safe",m.snmp?T("SNMP uses its own community name"):T("SNMP is off"));
  (m.slots||[]).forEach(function(s,i){if(s.preset==="custom"&&s.server&&s.password&&!isPrivate(s.server)&&!/^(mqtts|wss):/.test(s.server)&&(/^(mqtt|ws):/.test(s.server)||[443,8883].indexOf(+s.port)<0))
    add("warn","safe","tls"+i,T("MQTT server {0} gets its password unencrypted",String(i+1)),T("Its address looks like one on the internet, and port {0} is used without TLS.",String(s.port)),{plus:T("Use an encrypted port of the same server, usually 8883."),tab:"mqtt",label:mqttTab})});
  add("info","safe","http",T("Keep this page inside your own network"),T("It is served without encryption, like on most small devices."),{plus:T("Do not forward its port on your router. Use a VPN to reach it from outside.")});

  /* passing packets on */
  var nb=neighbours(),tm=rep?timing():[],tn=sum(tm.map(function(x){return x.n})),t1=sum(tm.map(function(x){return x.first})),t2=sum(tm.map(function(x){return x.on})),late=tm.filter(function(x){return x.held>x.most+300}).sort(function(a,b){return b.held-a.held});
  if(!rep)add("info","mesh","rep",T("This node listens, but does not repeat"),T("Repeating is switched off.")+(fa.why[1]?" "+T("{1} flood packets were not passed on today.|{1} flood packets were not passed on in the last {0} days.",fa.days,num(fa.why[1])):""),
    {plus:T("Switching it on is useful if others hear you well from this place."),care:T("Where many repeaters already hear each other, one more only adds traffic. For pure observing, off is right."),set:"set repeat on",undo:"set repeat off",label:T("Switch repeating on")});
  else{
    if(fa.all>=200){
      var fu=c.flood_max_unscoped;
      if(fa.why[3]>fa.all*.05)add("info","mesh","uns",T("{0} of the packets stay here because they carry no region",pct(fa.why[3],fa.all)),of(fa.why[3])+" "+(fu?T("Packets without a region are passed on for at most {0} hop (flood.max.unscoped).|Packets without a region are passed on for at most {0} hops (flood.max.unscoped).",fu):T("Packets without a region are not passed on at all (flood.max.unscoped is 0).")),
        {plus:T("Raising the limit serves nodes that have not set up a region."),care:T("If your mesh agreed to use regions, keep it: the limit is what makes them work."),set:fu<Math.min(c.flood_max,8)?"set flood.max.unscoped "+Math.min(c.flood_max,8):"",undo:"set flood.max.unscoped "+fu});
      if(fa.why[5]>fa.all*.05)add("info","mesh","reg",T("{0} of the packets belong to regions you do not serve",pct(fa.why[5],fa.all)),of(fa.why[5]),{plus:T("If one of them is yours, add it with the region commands on the CLI tab."),tab:"cli",label:cliTab});
      if(fa.why[2]>fa.all*.1)add("info","mesh","max",T("{0} of the packets had travelled too far already",pct(fa.why[2],fa.all)),of(fa.why[2])+" "+T("They arrived after {0} hop or more (flood.max).|They arrived after {0} hops or more (flood.max).",c.flood_max),
        {plus:T("A higher limit helps where distant places are only reached over many hops."),care:T("Every further hop costs everybody airtime. If nobody is missing out, leave it."),set:"set flood.max "+Math.min(64,c.flood_max*2),undo:"set flood.max "+c.flood_max});
      if(!o.some(function(x){return x.id==="uns"||x.id==="reg"||x.id==="max"}))ok("mesh",T("{0} of the packets that could be passed on were passed on",pct(fa.ok,fa.all)));
    }
    var ta=totArr("tair",16),ad=ta[4],al=sum(ta),fv=c.flood_max_advert;
    if(fv>=Math.min(16,c.flood_max)&&fv>8&&al&&ad>al*.25)add("tip","mesh","adv",T("Adverts use {0} of the airtime",pct(ad,al)),T("They are passed on for up to {0} hop (flood.max.advert).|They are passed on for up to {0} hops (flood.max.advert).",fv),
      {plus:T("A limit of 8 keeps announcements in the area where they are useful. Messages are not affected."),care:T("Far away nodes appear in contact lists less often."),set:"set flood.max.advert 8",undo:"set flood.max.advert "+fv});
    else ok("mesh",T("Adverts are passed on for up to {0} hop|Adverts are passed on for up to {0} hops",Math.min(fv,c.flood_max)));
    if(c.loop_detect==="off")add("tip","mesh","loop",T("Packets could go round in circles"),T("Loop detection is off."),{plus:T("The repeater then drops packets that already came through it, which stops endless repeats caused by faulty nodes."),care:T("With 1-byte IDs, “moderate” can rarely stop a packet because another repeater has the same ID."),set:"set loop.detect moderate",undo:"set loop.detect off"});
    else ok("mesh",fa.why[6]?T("Loop detection ({1}) stopped {0} packet|Loop detection ({1}) stopped {0} packets",fa.why[6],c.loop_detect):T("Loop detection is on ({0})",c.loop_detect));
    // Timing. No rule here follows the usual "more neighbours, longer pause" tables: nobody has published
    // measurements for them, and in simulations fewer messages arrived (MeshCore pull request 2337).
    // Sources: docs in MQTT_IMPLEMENTATION.md, "Statistics".
    var lt=late[0],std=T("{0} is the standard value.",lc(.5));
    if(lt){
      var how=T("On {0} a packet waits {1} s on average before it is sent. The set pause can explain at most {2} s.","SF"+lt.sf,dec(lt.held/1e3,1),dec(lt.most/1e3,1))+" "+T("Others were faster for {0} of these packets.",pct(lt.n-lt.first,lt.n));
      if(c.cad)add("tip","mesh","cad",T("Your repeater holds packets back too long"),how,{plus:T("The probable cause is the extra check for a free channel (cad). It is known to hold packets back for up to 4 seconds. Without it, the node still waits while it is receiving something."),care:T("If the channel really is that busy, little will change. This page compares before and after for you, so you can see it."),set:"set cad off",undo:"set cad on"});
      else add("info","mesh","hold",T("Packets wait long before they are sent"),how,{plus:T("The channel is busy, or the node has used up its share of sending time. Another delay setting does not help; less traffic does, for example fewer hops for adverts."),go:"airtime",label:T("See who uses the airtime")});
    }else if(tm.length)ok("mesh",T("Packets are sent without unnecessary waiting"));
    if(c.txdelay<.3&&nb>1)add("tip","mesh","txd",T("Your repeater may send at the same time as others"),T("The pause before repeating is {0} (txdelay).",lc(c.txdelay))+" "+T("You hear {0} other repeater directly.|You hear {0} other repeaters directly.",nb),{plus:std+" "+T("The pause is random, so that repeaters do not all start at once."),set:"set txdelay 0.5",undo:"set txdelay "+c.txdelay});
    else if(c.txdelay>=.8&&tn>=100&&t1<tn*.5)add("tip","mesh","txd",T("A shorter pause would make your repeater faster"),T("The pause before repeating is {0} (txdelay).",lc(c.txdelay))+" "+T("You were first with {0} of the packets, and {1} were carried on.",pct(t1,tn),pct(t2,tn)),{plus:std+" "+T("Longer pauses are often recommended. In simulations, more confirmations came back with them, but fewer messages arrived."),care:T("If your mesh has agreed on longer pauses for certain repeaters, keep it."),set:"set txdelay 0.5",undo:"set txdelay "+c.txdelay});
    else ok("mesh",T("The pause before repeating is sensible ({0})",lc(c.txdelay)));
    if(U.direct_txdelay>1)add("tip","mesh","dtx",T("Direct messages are slowed down"),T("Their pause is {0} (direct.txdelay).",lc(U.direct_txdelay)),{plus:T("Only one repeater passes such a packet on at each hop, so a long pause gains nothing. {0} is the standard value.",lc(.3)),set:"set direct.txdelay 0.3",undo:"set direct.txdelay "+U.direct_txdelay});
    if(c.rxdelay>0)add("tip","mesh","rxd",T("Weakly heard packets wait for nothing"),T("rxdelay is {0}.",lc(c.rxdelay)),{plus:T("It does not save any traffic: your node still repeats every packet once, only later. The standard value is 0."),care:T("If your mesh has agreed on this value, keep it."),set:"set rxdelay 0",undo:"set rxdelay "+c.rxdelay});
    else ok("mesh",T("Weakly heard packets are not held back (rxdelay is 0)"));
    if(!lt&&tn>=100&&t2<tn*.3&&t1<tn*.5)add("info","mesh","bak",T("Your repeater is mostly a backup"),T("Others were faster for {0} of the packets you repeated, and {1} were carried on from you, as far as you can hear.",pct(tn-t1,tn),pct(t2,tn)),{plus:T("That is fine where many repeaters cover the same area: it steps in when another one fails. To reach more people, a higher place or one at the edge of the covered area helps more than any setting."),go:"repeater",label:T("See My repeater")});
  }
  var by=(U.hash_mode+1)*2,same=N.nodes.filter(function(n){return n.t===2&&L.self&&n.k.slice(0,6)!==L.self&&n.k.slice(0,by)===L.self.slice(0,by)});
  if(same.length)add("tip","mesh","id",T("Another repeater has the same short ID as you"),T("{1} also starts with “{2}”.|{1} also start with “{2}”.",same.length,names(same),L.self.slice(0,by)),
    U.hash_mode<2?{plus:T("With {0}-byte IDs in the packets you send, paths are clear again.",String(U.hash_mode+2)),care:T("Repeaters with firmware older than 1.14 do not pass on packets with longer IDs."),set:"set path.hash.mode "+(U.hash_mode+1),undo:"set path.hash.mode "+U.hash_mode}:{plus:T("Only a new key would change that.")});
  else if(!U.hash_mode){var lg=evs.filter(function(e){return!e[2]&&e[4]&&e[5]&&hit(e[6])}),l2=lg.filter(function(e){return e[12]>1}).length;
    if(lg.length>=40&&l2>lg.length*.5)add("tip","mesh","id",T("Most of the mesh already uses longer IDs"),T("{0} of the recent packets do. Yours still carry 1-byte IDs, of which there are only 254.",pct(l2,lg.length)),{plus:T("Longer IDs make paths clear and maps more accurate."),care:T("Repeaters with firmware older than 1.14 do not pass on packets with longer IDs."),set:"set path.hash.mode 1",undo:"set path.hash.mode 0"});
    else ok("mesh",T("Nobody around has the same short ID as you"))}
  else ok("mesh",T("Your packets carry {0}-byte IDs, and nobody around has the same",String(U.hash_mode+1)));
  if(!U.multi_acks)add("info","mesh","ack",T("Confirmations are passed on only once"),T("multi.acks is 0."),{plus:T("With 1, every confirmation is sent twice. Fewer messages are then repeated only because their confirmation got lost."),care:T("A little more airtime."),set:"set multi.acks 1",undo:"set multi.acks 0"});
  var fi=c.flood_advert_interval;
  if(fi&&fi<12)add("tip","mesh","fad",T("Your own adverts cross the whole mesh every hour|Your own adverts cross the whole mesh every {0} hours",fi),T("flood.advert.interval is {0}.",fi),{plus:T("Once a day is enough to be found, and saves airtime for everybody."),set:"set flood.advert.interval 24",undo:"set flood.advert.interval "+fi});
  else if(!fi)add("info","mesh","fad",T("Only your direct neighbours learn about this node"),T("It never sends adverts through the mesh (flood.advert.interval is 0)."),{plus:T("One a day makes it appear on maps and in contact lists."),set:"set flood.advert.interval 24",undo:"set flood.advert.interval 0"});
  else ok("mesh",T("Own adverts go through the mesh every {0} hours",fi));
  if(r.own>=5&&r.heard<r.own*.3)add("tip","mesh","reach",T("Your own packets rarely come back"),T("Only {0} of {1} were heard from another node.",r.heard,r.own),{plus:T("You probably hear others better than they hear you. A higher or better placed antenna usually helps most; also check cable, connectors and transmit power ({0} dBm).",String(c.tx)),go:"radio",label:T("Look at the reception")});
  else if(r.own>=5)ok("mesh",T("{0} of your own packets were heard coming back",pct(r.heard,r.own)));
  var rl=relays(),al2=sum(rl.map(function(x){return x[1]}));
  if(al2>200&&rl[0][1]>al2*.5)add("info","mesh","one",T("{0} of the relayed packets come through one relay",pct(rl[0][1],al2)),T("{0}. If it fails, much of the mesh may be out of reach.",who(rl[0][0]).label),{plus:T("Another repeater in between, or a better view in another direction, makes you independent."),go:"network",label:T("See the network")});

  /* radio */
  if(c.rxgain===false)add("tip","air","gain",T("The more sensitive reception is off"),T("radio.rxgain is off."),{plus:T("Weak signals are received a little better, for a few milliamperes."),set:"set radio.rxgain on",undo:"set radio.rxgain off"});else ok("air",T("Sensitive reception is on"));
  if(rep&&!c.cad)ok("air",T("The node waits while it is receiving something"));
  var al3=100/(1+c.af),d24=H.slots.length?sum(H.slots.map(function(s){return s[4]}))/10/Math.max(300,Math.min(86400,t-H.slots[0][0])):null,eu=c.freq>=869.4&&c.freq<=869.65,used=d24!=null?" "+T("In the last 24 hours it sent {0}% of the time.",dec(d24,1)):"";
  if(eu&&al3>10.5)add("warn","air","duty",T("The node may send more than the rules allow"),T("Its limit is {0}%. In the EU, 10% applies from 869.4 to 869.65 MHz.",dec(al3,0))+used,{plus:T("The node then waits when it has used up its share."),set:"set dutycycle 10",undo:"set dutycycle "+al3.toFixed(0)});
  else if(eu)ok("air",T("Sending is limited to {0}%.",dec(al3,0))+used);
  var nz=H.slots.map(function(s){return s[5]||null}),nf=median(nz),best=-168+10*Math.log(c.bw*1000)/Math.LN10,rec=median(nz.slice(-6)),low=nz.filter(function(x){return x}).sort(function(x,y){return x-y})[Math.floor(nz.length*.1)];
  if(nf!=null&&nz.length>=12){
    if(U.agc===0&&rec!=null&&nz.length>=48&&rec>low+14)add("tip","air","agc",T("Reception may be stuck"),T("The noise floor is {0} dB above its best value of the last day, and has been for half an hour.",rec-low),{plus:T("A regular short reset of the receiver frees it if a strong signal nearby has upset it. If the noise is real, nothing changes: look at the Spectrum page first."),set:"set agc.reset.interval 4",undo:"set agc.reset.interval 0"});
    if(nf>best+13)add("tip","air","noise",T("There is noise around your antenna"),T("The noise floor is usually {0} dBm; at a quiet place it would be near {1} dBm. That covers weak signals.",nf,dec(best,0)),{plus:T("Typical sources are power supplies, USB cables, LED lamps and solar controllers. Move the node or antenna a little and watch what changes."),go:"spectrum",label:T("See it on the Spectrum page")});
    else ok("air",T("The noise floor is fine ({0} dBm)",nf))}
  if(S.recv+S.rx_err>200&&S.rx_err>(S.recv+S.rx_err)*.45)add("tip","air","err",T("{0} of the packets arrived damaged",pct(S.rx_err,S.recv+S.rx_err)),T("{0} since the last restart: too weak, or several at once.",S.rx_err),{plus:T("A better antenna position helps against weak signals; a longer pause at the repeaters against collisions."),go:"spectrum",label:T("Look for interference")});
  var sh=(String(c.extra_sf||"").match(/\d+/g)||[]).map(Number).filter(function(f){return f>=9});
  if(c.sf<=8&&sh.length)add("info","air","pre",T("This radio has one length of packet start for all spreading factors"),T("You receive {0} as well. MeshCore nodes send a shorter packet start from SF9 on (16 instead of 32 symbols), and this radio chip listens for one length only. Measurements by others on this chip show lost packets when the two differ.",sh.map(function(f){return"SF"+f}).join(", ")),{plus:T("Compare the failed receptions per SF on the Radio page. This is a note, not a measured fault of your node."),go:"radio",label:T("See the failed receptions")});
  (String(c.extra_sf||"").match(/\d+/g)||[]).map(Number).filter(hit).forEach(function(f){var x=per(f),n=H.hours.reduce(function(a,h){return a+rowSf(h[1],f,1)},0);if(old&&!n)add("info","air","sf"+f,T("Nobody has been heard on {0}","SF"+f),x&&x.last?T("Not one packet in the last 7 days; the last one was {0}.",ago(x.last)):T("Not one packet in the last 7 days."),{plus:T("You can keep listening, it costs next to nothing. If you do not need it, remove it on the Radio tab: your own adverts are then sent once less."),tab:"radio",label:T("Open the Radio tab")});else if(n)ok("air",T("{1} is in use: {0} packet in the last 7 days|{1} is in use: {0} packets in the last 7 days",n,"SF"+f))});

  /* running */
  if(ownClock())add("warn","run","clock",T("The clock of this node seems to be wrong"),T("Most other nodes disagree with it."),{plus:T("Adverts and messages carry the wrong time. Check the NTP server on the MQTT tab."),tab:"mqtt",label:mqttTab});else ok("run",T("The clock agrees with the other nodes"));
  if(!home)add("tip","run","pos",T("The node has no position"),T("Latitude and longitude are 0."),{plus:T("With it, distances and the map work here, and others can plan with your repeater."),care:T("The position is sent to everybody in the mesh. A rounded one is good enough."),tab:"radio",label:T("Set it on the Radio tab")});
  if(!U.owner)add("info","run","own",T("Nobody can see whom to contact"),T("No owner is entered."),{plus:T("A name or e-mail address helps others when something is wrong with the repeater. Enter it on the CLI tab: {0}","set owner.info …"),care:T("Everybody in the mesh can read it."),tab:"cli",label:cliTab});
  if(S.wifi_rssi!=null&&S.wifi_rssi<-75)add(S.wifi_rssi<-82?"warn":"tip","run","wifi",T("The WiFi signal is weak"),T("{0} dBm. Below −75 dBm connections begin to drop.",S.wifi_rssi),{plus:T("Move the node or the access point, or add a repeater for the WiFi."),go:"health",label:devPage});else if(S.wifi_rssi!=null)ok("run",T("The WiFi signal is good enough ({0} dBm)",S.wifi_rssi));
  var mk=Math.round(S.heap_min/1024);
  if(S.heap_min<30720)add("tip","run","mem",T("Memory was nearly used up once"),T("The lowest value since the restart was {0} KB.",mk),{plus:T("Switch off what you do not need, for example an MQTT server."),go:"health",label:devPage});else ok("run",T("Enough free memory (never below {0} KB)",mk));
  if(S.batt_mv>2500&&S.batt_mv<3450)add("warn","run","batt",T("The battery is low"),dec(S.batt_mv/1e3,2)+" V",{plus:T("Charge it, or check the solar panel."),go:"health",label:devPage});
  if(L.tx_fail>5&&L.tx_fail>L.tx*.02)add("warn","run","fail",T("{0} packet could not be sent|{0} packets could not be sent",L.tx_fail),T("That is {0} of all.",pct(L.tx_fail,L.tx+L.tx_fail)),{plus:T("The radio did not finish sending in time. Restart the node; if it happens again, check power supply and radio module.")});
  var ms=S.slots||[],dn2=ms.filter(function(x){return x.state!=="ok"});
  if(dn2.length)add("warn","run","mq",T("{0} MQTT server is not connected|{0} MQTT servers are not connected",dn2.length),dn2.map(function(x){return x.n+" ("+x.name+")"}).join(", "),{plus:T("Check address, port and login."),tab:"mqtt",label:mqttTab});else if(ms.length)ok("run",T("All MQTT servers are connected"));
  if(U.watchdog===0)add("tip","run","dog",T("Nothing wakes up a stuck receiver"),T("radio.watchdog is off."),{plus:T("With it, the receiver is started again when the radio has reported nothing for 5 minutes. The node itself keeps running, so a quiet place does no harm."),set:"set radio.watchdog 5",undo:"set radio.watchdog 0"});else ok("run",T("A silent receiver is started again after {0} minute|A silent receiver is started again after {0} minutes",U.watchdog));
  o=o.filter(function(x){return!(x.id in LOCK&&locked(LOCK[x.id]))});
  var held={};o=o.filter(function(x){var h=holdOf(x);if(h)held[x.id]=h;return!h});
  var k={warn:0,tip:1,info:2};
  return{list:o.map(function(x,i){return[x,i]}).sort(function(x,y){return k[x[0].l]-k[y[0].l]||x[1]-y[1]}).map(function(x){return x[0]}),good:good,held:held};
}
/* ---- every setting: what it is now, what the page would set, and on what that rests ----
   The proposals themselves are the tips of advice(); this table only lists them next to all other
   settings, so that nothing is decided in two places.
   Against going back and forth: every rule points toward one value only, and a setting the node
   logs (LOCK) gets no proposal after a change until it was measured. */
var BASIS=[K("measured here"),K("the law"),K("seen in your mesh"),K("usual practice, not measured"),K("agreed in your mesh"),K("your decision")];
var LOCK={txd:0,rxd:1,cad:2,gain:5};   // tip -> setting as in SET
// Changed less than a day ago, or fewer than 50 packets repeated since (for 7 days at most).
function locked(k){
  var x=(L.changes||[]).filter(function(y){return y[1]===k})[0];if(!x)return false;
  var age=nowS()-x[0],n=0;if(age<86400)return true;if(age>604800||!st.cfg.radio.repeat)return false;
  var m=less(countsNow(),counts(x[4]));Object.keys(m).forEach(function(f){n+=m[f][0]});return n<50}
/* The owner's decisions, kept on the node (src/helpers/ImproveKeep.h): U.keep = [[tip,kind,time,value,repeaters,radio],...].
   kind 1 = "keep as it is": no proposal until allowed again. kind 2 = this value was applied and taken back:
   not proposed again until 30 days passed, the radio settings changed, or half or twice as many repeaters are heard. */
function radioSum(){var c=st.cfg.radio,t=[c.freq,c.bw,c.sf,c.cr].join(","),h=0,i;for(i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)&65535;return h}
function setTo(x){return x.set?x.set.replace(/^set \S+ /,""):""}
function holdOf(x){
  var e=(U.keep||[]).filter(function(y){return y[0]===x.id})[0];if(!e)return null;if(e[1]===1)return e;
  if(e[1]!==2||setTo(x)!==e[3])return null;
  var a=Math.max(1,e[4]),b=Math.max(1,neighbours());
  return nowS()-e[2]>2592000||e[5]!==radioSum()||b>=2*a||2*b<=a?null:e}
function keep(id,kind,value){
  if(A.busy)return;A.busy="keep";drawImprove();
  cli("set improve.keep "+id+" "+kind+(kind===2?" "+value+" "+Math.min(255,neighbours())+" "+radioSum():"")).then(function(){return part("setup").then(function(u){U=u})})
    .catch(function(e){toast(T("Not changed:")+" "+e.message)}).then(function(){A.busy="";if(on&&view==="improve")drawImprove()})}
function settingRows(a){
  var c=st.cfg.radio,by={},oo=function(v){return v==null?"—":v?T("on"):T("off")},no=T("No proposal:")+" ";
  a.list.forEach(function(x){by[x.id]=x});
  // group, command, now, standard, basis, tip, rule, logged setting, only when repeating
  function row(g,cmd,now,std,b,id,rule,k,rp){var x=id&&by[id]||null,v=x&&x.set&&b<4?x.set.replace(/^set \S+ /,""):"";
    return{g:g,cmd:cmd,now:now,std:std,b:b,id:id,x:x,rule:rule,hold:id&&(a.held[id]||(U.keep||[]).filter(function(y){return y[0]===id&&y[1]===1})[0])||null,lock:k>=0&&locked(k),off:rp&&!c.repeat,to:v==="on"||v==="off"?oo(v==="on"):lc(v)}}
  return[
    row(0,"txdelay",lc(c.txdelay),lc(.5),0,"txd",T("Changed only toward {0}: when the pause is below {1} and you hear more than one repeater, or when it is {2} or more and others were faster for most packets. The published tables for this value contradict each other, and none of them is measured.",lc(.5),lc(.3),lc(.8)),0,1),
    row(0,"direct.txdelay",lc(U.direct_txdelay),lc(.3),3,"dtx",T("Set back to {0} when it is above 1. Only one repeater passes a direct packet on at each hop, so a long pause gains nothing.",lc(.3)),-1,1),
    row(0,"rxdelay",lc(c.rxdelay),"0",3,"rxd",T("Set back to 0 when it is higher. It saves no traffic: every packet is still repeated once, only later."),1,1),
    row(0,"cad",oo(c.cad),T("off"),0,"cad",T("Switched off only when packets wait at least {0} s longer before they are sent than the set pauses can explain. The page never proposes to switch it on.",lc(.3)),2,1),
    row(0,"int.thresh",String(U.int_thresh),"0",3,"",no+T("nobody has published a value for it that rests on anything. 0 means off."),-1,1),
    row(1,"flood.max",String(c.flood_max),"64",0,"max",T("Raised only when more than 10% of the packets arrive with more hops than allowed."),-1,1),
    row(1,"flood.max.advert",String(c.flood_max_advert),"8",0,"adv",T("Lowered to 8 when adverts take more than a quarter of the airtime and the limit is above 8."),-1,1),
    row(1,"flood.max.unscoped",String(c.flood_max_unscoped),"64",4,"uns",no+T("whether packets without a region are passed on is agreed in your mesh. The page only tells how many packets it concerns."),-1,1),
    row(1,"flood.advert.interval",c.flood_advert_interval+" h","47 h",3,"fad",T("Set to 24 hours when it is below 12 or off. Most meshes use about one advert a day.")),
    row(1,"advert.interval",c.advert_interval+" min","—",3,"",no+T("meshes use anything from off to 240 minutes, and these adverts only reach direct neighbours.")),
    row(1,"multi.acks",String(U.multi_acks),"0",3,"ack",T("Proposed as 1, as several meshes use it. Nobody has published a measurement of what it brings.")),
    row(1,"path.hash.mode",String(U.hash_mode),"0",2,"id",T("Raised by one when another repeater has the same short ID as you, or when more than half of the recent packets already carry longer IDs.")),
    row(1,"loop.detect",c.loop_detect,"minimal",3,"loop",T("Switched to moderate only when it is off."),-1,1),
    row(1,"repeat",oo(c.repeat),T("on"),5,"rep",no+T("whether this node repeats is up to you. For observing only, off is right.")),
    row(2,"radio",[c.freq,c.bw,c.sf,c.cr].join(","),"—",4,"",no+T("frequency, bandwidth, spreading factor and coding rate must be the same for everybody in your mesh.")),
    row(2,"tx",c.tx+" dBm","—",1,"",no+T("how much is allowed depends on the law where you are and on your antenna.")),
    row(2,"dutycycle",dec(100/(1+c.af),0)+PC,"50"+PC,1,"duty",T("Lowered to 10% when the node is on 869.4 to 869.65 MHz, where the EU allows no more.")),
    row(2,"radio.rxgain",oo(c.rxgain),T("on"),3,"gain",T("Switched on when it is off. The page never proposes to switch it off."),5),
    row(2,"agc.reset.interval",String(U.agc),"0",0,"agc",T("Set to 4 only when the noise floor has been 14 dB above its best value of the day for half an hour.")),
    row(2,"radio.watchdog",U.watchdog+" min","5 min",3,"dog",T("Set to 5 minutes when it is off.")),
    row(2,"powersaving",oo(U.powersaving),T("off"),5,"",no+T("it is meant for battery and solar nodes, and up to you."))];
}
var SGROUPS=[K("Timing"),K("Hops and adverts"),K("Radio and sending")];
function drawSettings(a){
  var rows=settingRows(a),g=-1;
  put("advset",'<div class="sx-c w" style="margin-top:12px"><h4>'+T("All settings, and what this page would change")+'</h4><div class="sub">'+T("Tap a setting to read its rule.")+'</div><div style="overflow-x:auto"><table>'
    +thead([T("Setting"),T("Now"),T("Standard"),T("Proposal"),T("Based on"),T("State")])
    +rows.map(function(r){var id="s:"+r.cmd,op=A.open===id,x=r.x,can=x&&x.set&&r.b<4&&!r.lock,
      dis=A.busy?" disabled":"",
      state=r.lock?T("being measured"):r.hold?r.hold[1]===1?T("kept by you"):T("undone by you"):r.off?T("not used: repeating is off"):can?T("proposal"):x?T("note"):r.id?T("fine"):"—",
      h=(r.g!==g?'<tr><th colspan="6" style="text-align:left;padding-top:12px;color:'+INK.mute+'">'+T(SGROUPS[g=r.g])+"</th></tr>":"")
        +'<tr data-adv="'+id+'" style="cursor:pointer" aria-expanded="'+op+'"><td><code>'+r.cmd+"</code></td><td>"+esc(r.now)+"</td><td>"+esc(r.std)+"</td><td>"+(can?"<b>"+esc(r.to)+"</b>":r.lock?"—":T("keep"))+"</td><td>"+T(BASIS[r.b])+"</td><td>"+(can?'<span class="sx-tag" style="border-color:#338ced">'+state+"</span>":state)+"</td></tr>";
      if(op)h+='<tr><td colspan="6"><div class="sx-more" style="padding-left:6px"><p>'+esc(r.rule)+"</p>"
        +(r.lock?"<p>"+T("You changed this setting. The page proposes nothing for it until a full day and 50 repeated packets are in; “Did it help?” above shows the comparison.")+"</p>":"")
        +(x&&!r.lock?"<p><b>"+esc(x.t)+"</b> "+esc(x.why)+"</p>"+(can&&x.care?'<p class="care"><b>'+T("Keep in mind:")+"</b> "+esc(x.care)+"</p>":""):"")
        +(can?"<p><code>"+esc(x.set)+"</code></p>"+(A.err&&A.ask===x.id?'<p class="care"><b>'+T("Not changed:")+"</b> "+esc(A.err)+"</p>":"")
          +'<div class="sx-bar">'+(A.ask===x.id&&!A.err?'<button class="sx-btn go" data-yes="'+x.id+'"'+(A.busy?" disabled":"")+">"+(A.busy?T("Changing…"):T("Yes, change it now"))+'</button><button class="sx-btn" data-no="1">'+T("Cancel")+"</button>":'<button class="sx-btn" data-ask="'+x.id+'">'+T("Apply this")+"</button>")+"</div>":"")
        +(r.hold?"<p>"+(r.hold[1]===1?T("You chose to keep this as it is. The page proposes nothing for it.")
            :T("You applied the proposal {0} and took it back {1}. It is not made again until 30 days have passed, the radio settings change, or you hear half or twice as many repeaters directly.","<code>"+esc(r.hold[3])+"</code>",ago(r.hold[2])))
            +'</p><div class="sx-bar"><button class="sx-btn" data-keep="'+r.id+':0"'+dis+">"+T("Allow proposals again")+"</button></div>"
          :r.id&&!r.lock?'<div class="sx-bar"><button class="sx-btn" data-keep="'+r.id+':1"'+dis+">"+T("Keep as it is")+'</button></div><p class="sub" style="margin:6px 0 0">'+T("Then the page proposes nothing for this setting until you allow it again.")+"</p>":"")
        +"</div></td></tr>";
      return h}).join("")+"</table></div></div>"
    +'<div class="sx-c w" style="margin-top:12px"><h4>'+T("How this page decides")+'</h4><div class="sx-more" style="padding:6px 0 0">'+[
      T("Every proposal comes from a fixed rule. Tap a setting in the table to read its rule and what it rests on."),
      T("Each rule points one way only, toward one value. The page never proposes the opposite later, so following it cannot go back and forth."),
      T("After you change {0}, the page proposes nothing for that setting until a full day and 50 repeated packets are in.","<code>txdelay</code>, <code>rxdelay</code>, <code>cad</code>, <code>radio.rxgain</code>"),
      T("A proposal you applied and took back is not made again until 30 days have passed, the radio settings change, or you hear half or twice as many repeaters directly."),
      T("With “Keep as it is” you stop the proposals for a setting until you allow them again. This and what you took back are stored on the repeater, so every browser shows the same."),
      T("Where meshes only follow a habit and nobody has measured it, the table says so. What must be the same for everybody in your mesh gets no proposal."),
      T("Nothing is changed unless you confirm it, and every change made here can be undone here.")].map(function(t,i){return"<p>"+(i+1)+". "+t+"</p>"}).join("")+"</div></div>");
}
function advCount(a){return a?a.list.filter(function(x){return x.l!=="info"}).length:0}
function drawImprove(){
  var a=advice();if(!a){put("adv",'<div class="sx-c w">'+empty(T("Comparing the settings with what was heard…"))+"</div>");return}
  drawSettings(a);
  var n=advCount(a),wn=a.list.filter(function(x){return x.l==="warn"}).length;
  put("advtop",'<div class="sx-c w" style="margin-bottom:12px"><div class="sx-big">'+(n?T("{0} thing you could improve|{0} things you could improve",n):T("Nothing needs to change"))+'</div><p style="font-size:14px;margin:6px 0 0;line-height:1.5;color:'+INK.soft+'">'
    +(wn?T("{0} point should be looked at soon.|{0} points should be looked at soon.",wn)+" ":"")+(F?T("The packets counted here are those on {0}. The settings themselves always apply to all spreading factors.","SF"+F)+" ":"")+T("Tap a line to see the reasons. Nothing is changed unless you confirm it.")+(n?" "+T("It is best to change one thing at a time and give it a few days."):"")+"</p>"
    +A.undo.map(function(u,i){return'<div class="sx-undo"><span>'+T("Changed: {0}","<code>"+esc(u[0])+"</code>")+"</span>"+(u[1]?'<button class="sx-btn" data-undo="'+i+'"'+(A.busy?" disabled":"")+">"+T("Undo")+"</button>":"")+"</div>"}).join("")+"</div>"+drawEffects());
  put("adv",AREAS.map(function(r){var l=a.list.filter(function(x){return x.a===r[0]}),g=a.good.filter(function(x){return x[0]===r[0]});
    return'<div class="sx-c"><h4>'+T(r[1])+'</h4><div class="sub">'+T(r[2])+"</div>"+l.map(function(x){var k=MARK[x.l],op=A.open===x.id;
      return'<button class="sx-note" data-adv="'+x.id+'" aria-expanded="'+op+'"><i style="background:'+k[0]+'" role="img" aria-label="'+T(k[2])+'">'+k[1]+"</i><span><b>"+esc(x.t)+'</b></span><em aria-hidden="true"'+(op?' style="transform:rotate(90deg)"':"")+">›</em></button>"
        +(op?'<div class="sx-more"><p>'+esc(x.why)+"</p>"+(x.plus?"<p>"+esc(x.plus)+"</p>":"")+(x.care?'<p class="care"><b>'+T("Keep in mind:")+"</b> "+esc(x.care)+"</p>":"")+(x.set?"<p><code>"+esc(x.set)+"</code></p>":"")
          +(A.err&&A.ask===x.id?'<p class="care"><b>'+T("Not changed:")+"</b> "+esc(A.err)+"</p>":"")
          +'<div class="sx-bar">'+(x.set?A.ask===x.id&&!A.err?'<button class="sx-btn go" data-yes="'+x.id+'"'+(A.busy?" disabled":"")+">"+(A.busy?T("Changing…"):T("Yes, change it now"))+'</button><button class="sx-btn" data-no="1">'+T("Cancel")+'</button>':'<button class="sx-btn" data-ask="'+x.id+'">'+(x.label&&!x.go&&!x.tab?x.label:T("Apply this"))+"</button>":"")
          +(x.go?'<button class="sx-btn" data-v="'+x.go+'">'+x.label+"</button>":"")+(x.tab?'<button class="sx-btn" data-tab="'+x.tab+'">'+x.label+"</button>":"")+"</div></div>":"")}).join("")
      +(g.length?'<details class="sx-ok"><summary>'+T("{0} check fine|{0} checks fine",g.length)+"</summary>"+g.map(function(x){return"<p>✓ "+esc(x[1])+"</p>"}).join("")+"</details>":"")+"</div>"}).join(""));
}
var noRead=false;   // the node has no queue for read-only commands (older firmware)
function cli(cmd){
  // Reading commands wait in their own queue on the node, so several open pages do not block each other.
  if(!HOST&&!noRead&&/^(get |stats-)/.test(cmd)&&cmd.length<64){
    var rid=mkReqId(),k=0;
    var ask=function(){return api("/api/read?reqid="+rid,{timeout:5000}).then(function(r){if(r.state==="done"){if(/^\s*err/i.test(r.reply||""))throw new Error(r.reply);return{ok:true,reply:r.reply}}if(k++>25)throw new Error(T("no answer from the node"));return new Promise(function(f){setTimeout(f,150)}).then(ask)})};
    return post("/api/read",{reqid:rid,cmd:cmd}).then(ask,function(e){if(e&&(e.status===404||e.status===405)){noRead=true;return cli(cmd)}if(e&&e.status===409)return new Promise(function(f){setTimeout(f,200+Math.random()*300)}).then(function(){return cli(cmd)});throw e});
  }
  var id=mkReqId(),n=0;
  function wait(){return api("/api/cli/result?reqid="+id+"&from=0",{timeout:5000}).then(function(r){var x=r.reqid===id&&(r.results||[])[0];if(x){if(x.ok===false||/^\s*err/i.test(x.reply||""))throw new Error(x.reply||T("the node refused it"));return x}if(n++>15)throw new Error(T("no answer from the node"));return new Promise(function(f){setTimeout(f,400)}).then(wait)})}
  // 409 with another request's id: someone else's command is running or its result is not fetched yet.
  // Nothing of ours was carried out, so try again.
  function send(k){return post("/api/cli",{reqid:id,cmds:[cmd]}).catch(function(e){if(e&&e.status===409&&e.reqid!==id&&k<25)return new Promise(function(f){setTimeout(f,100+Math.random()*400)}).then(function(){return send(k+1)});throw e})}
  return send(0).then(wait);
}
// id: the tip this change applies. gone = [tip, value]: this change takes that value back, which the node then remembers.
function change(cmd,undo,at,id,gone){
  if(A.busy)return;A.busy=cmd;A.err="";drawImprove();
  cli(cmd).then(function(){
    if(at==null)A.undo.push([cmd,undo,id||""]);else A.undo.splice(at,1);
    if(gone&&gone[0]&&/^[A-Za-z0-9.,-]{1,11}$/.test(gone[1]))cli("set improve.keep "+gone[0]+" 2 "+gone[1]+" "+Math.min(255,neighbours())+" "+radioSum()).catch(function(){});
    try{sessionStorage.setItem("sx-undo",JSON.stringify(A.undo))}catch(e){}
    A.ask=A.open="";toast(at==null?T("Changed"):T("Changed back"));
    U=null;loadConfigSoft();return part("setup").then(function(u){U=u});
  }).catch(function(e){if(at==null)A.err=e.message;else toast(T("Not changed:")+" "+e.message)}).then(function(){A.busy="";setTimeout(function(){if(on&&view==="improve")drawImprove()},700);if(on&&view==="improve")drawImprove()});
}

/* ---------- smart home ----------
   Settings of src/helpers/HomeSettings.h, only on nodes that report smart_home. */
var HOST="",B={v:null,key:"",busy:"",err:"",ask:false},SMART=["ha.key","led","led.flash","display.mode","display.brightness"];
var CHOICES={led:[["off",K("Off")],["tx",K("When sending")],["rx",K("When receiving")],["activity",K("When sending or receiving")],["heartbeat",K("Every 5 seconds as a sign of life")],["problem",K("Only when WiFi or an MQTT server is down")]],
  "led.flash":[["normal",K("Normal")],["short",K("Short, looks dimmer")]],
  "display.mode":[["auto",K("Goes off after a while")],["on",K("Always on")],["off",K("Off until the button is pressed")]]};
function smartLoad(){
  var v={"ha.key":""};B.err="";
  SMART.filter(function(k){return!HOST||k!=="ha.key"}).reduce(function(p,k){return p.then(function(){return cli("get "+k)}).then(function(r){v[k]=String(r.reply||"").replace(/^> /,"")})},Promise.resolve())
    .then(function(){B.v=v}).catch(function(e){B.err=e.message}).then(function(){if(on&&view==="smart")drawSmart()});
}
function smartSet(k,x){
  if(B.busy)return;B.busy=k;B.err="";B.ask=false;drawSmart();
  cli("set "+k+" "+x).then(function(r){
    if(k==="ha.key"){B.key=(/key: (\w+)/.exec(r.reply)||[])[1]||"";B.v[k]=x==="new"?"on":"off"}else B.v[k]=String(x);
    toast(T("Changed"));
  }).catch(function(e){B.err=e.message}).then(function(){B.busy="";if(on&&view==="smart")drawSmart()});
}
function drawSmart(){
  var v=B.v,dis=B.busy?" disabled":"";
  if(!v){put(HOST?"led":"ha",empty(B.err?T("The settings could not be read:")+" "+esc(B.err):T("Reading the settings…")));return}
  function choose(k,name){return'<div class="sx-ctl"><label style="flex:1">'+name+'</label><select class="sx-sel" data-set="'+k+'" aria-label="'+name+'"'+dis+">"+CHOICES[k].map(function(o){return'<option value="'+o[0]+'"'+(o[0]===v[k]?" selected":"")+">"+T(o[1])+"</option>"}).join("")+"</select></div>"}
  var active=v["ha.key"].indexOf("on")===0,used=/last used (\d+) s/.exec(v["ha.key"]);
  if(!HOST)put("ha",'<div class="sx-more" style="padding:0">'+(B.err?'<p class="care"><b>'+T("Not changed:")+"</b> "+esc(B.err)+"</p>":"")
    +(B.key?"<p>"+T("This is the key. It is shown only now, so copy it before you leave this page:")+'</p><p><code style="font-size:18px;user-select:all">'+esc(B.key)+"</code></p>":"<p><b>"+(active?T("Access is on."):T("Access is off."))+"</b> "+(active?used?T("Home Assistant last asked {0}.",ago(nowS()-+used[1])):T("Home Assistant has not asked yet since the last restart."):T("Nobody can read or change anything this way."))+"</p>")
    +(active?"":"<p>"+T("With a key, Home Assistant can read the statistics of this repeater and set the light and the display. It cannot change the radio settings, and it never sees your admin password.")+"</p>")
    +(active&&(B.key||!used)?"<p>"+T("1. Copy the folder homeassistant/custom_components/meshcore_observer into the folder config/custom_components of Home Assistant and restart it.")+"</p><p>"+T("2. In Home Assistant, open Settings, Devices and services. The repeater shows up there as found. If not, choose Add integration, MeshCore Observer.")+"</p><p>"+T("3. Enter the key. Address of this repeater: {0}","<code>"+esc(location.host)+"</code>")+"</p>":"")
    +(st.cfg&&st.cfg.webconfig&&!st.cfg.webconfig.autostart?'<p class="care">'+T("This web portal does not start by itself after a restart, and Home Assistant needs it. Switch on its automatic start in the settings.")+"</p>":"")
    +(active?'<p class="care">'+T("The connection is not encrypted. Use it only in your home network and do not open it to the internet.")+"</p>":"")
    +'<div class="sx-bar">'+(B.ask?'<button class="sx-btn go" data-smart="'+B.ask+'">'+(B.ask==="new"?T("Yes, make a new key"):T("Yes, switch off"))+'</button><button class="sx-btn" data-smartask="">'+T("Cancel")+'</button><span class="sub" style="margin:0">'+T("Home Assistant loses access until you enter a new key there.")+"</span>"
      :active?'<button class="sx-btn" data-smartask="new"'+dis+">"+T("New key")+'</button><button class="sx-btn" data-smartask="off"'+dis+">"+T("Switch access off")+"</button>":'<button class="sx-btn go" data-smart="new"'+dis+">"+T("Create a key")+"</button>")+"</div></div>");
  put("led",choose("led",T("Lights up"))+choose("led.flash",T("Flashes")));
  put("scr",choose("display.mode",T("Screen"))+'<div class="sx-ctl"><label>'+T("Brightness")+'</label><input type="range" min="1" max="100" data-set="display.brightness" aria-label="'+T("Brightness")+'" value="'+esc(v["display.brightness"])+'"'+dis+"><span>"+esc(v["display.brightness"])+PC+"</span></div>");
}

/* ---------- spectrum ----------
   The node measures one frequency after the other between packets (src/helpers/Spectrum.h).
   W.rows: {t, v:[dBm or null], lo, hi, fl, use %}, newest last; t in ms of performance.now(). */
var W={rows:[],p:null,seq:0,band:null,timer:0,hold:0,err:"",cv:null,lo:-125,hi:-75,mx:null,at:null},WT=75000,WD=1100;
// Dark to bright in even steps of lightness, so that it also reads without colour vision.
var FIRE=[[9,14,22],[20,40,86],[33,84,140],[30,132,150],[60,175,128],[158,208,84],[250,231,110],[255,250,225]];
function heat(v){v=Math.max(0,Math.min(.9999,v))*(FIRE.length-1);var i=Math.floor(v),f=v-i,a=FIRE[i],b=FIRE[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
function mhz(i){return(W.p.f0+i*W.p.step)/1e6}
function ownCol(i){return Math.abs(W.p.f0+i*W.p.step-W.p.home)*2<=W.p.bw}
function specPoll(){
  clearTimeout(W.timer);if(!on||view!=="spectrum")return;
  if(document.hidden||W.wait||W.hold){W.timer=setTimeout(specPoll,600);return}
  var b=W.band==null?"":"&band="+W.band;W.wait=1;W.band=null;
  api("/api/spectrum?since="+W.seq+b,{timeout:5000}).then(function(j){
    W.err="";if(j.n)specRows(j);W.wait=0;W.timer=setTimeout(specPoll,550);
  }).catch(function(e){W.wait=0;if(e.message==="auth")return;W.err=e.status===501?T("The radio of this node cannot do this."):"";if(e.status!==501)W.timer=setTimeout(specPoll,2000);drawSpectrum()});
}
function specRows(j){
  var p=W.p,t=performance.now();
  if(!p||p.f0!==j.f0||p.step!==j.step||p.n!==j.n){W.rows=[];W.cv=document.createElement("canvas");W.cv.width=j.n;W.cv.height=256;W.k=0;W.at=null}
  if(j.seq<W.seq)W.rows=[];
  W.p=j;W.seq=j.seq;
  j.rows.forEach(function(r){var v=[],last=W.rows[W.rows.length-1];
    for(var i=0;i<j.n;i++){var x=parseInt(r[5].substr(i*2,2),16);v.push(x?-x:last?last.v[i]:null)}
    W.rows.push({t:t-r[1],v:v,lo:r[3]?-r[3]:null,hi:r[4]?-r[4]:null,fl:r[2],use:r[6],k:-1})});
  while(W.rows.length>250||W.rows.length&&t-W.rows[0].t>WT*1.4+20000)W.rows.shift();
  var all=[];W.rows.slice(-40).forEach(function(r){r.v.forEach(function(x){if(x!=null)all.push(x)})});all.sort(function(a,b){return a-b});
  if(all.length){var lo=all[Math.floor(all.length*.1)]-3,hi=Math.min(lo+58,Math.max(lo+42,all[all.length-1]));if(Math.abs(lo-W.lo)>2||hi>W.hi||hi<W.hi-12){W.lo=lo;W.hi=hi;W.rows.forEach(function(r){r.k=-1})}}
}
function specLine(r){   // the row's colours, in one line of the picture W.cv
  if(r.k>=0)return r.k;
  var g=W.cv.getContext("2d"),d=g.createImageData(W.p.n,1);r.k=W.k=(W.k+1)%256;
  r.v.forEach(function(x,i){var c=x==null?[9,14,22]:heat((x-W.lo)/(W.hi-W.lo));d.data.set([c[0],c[1],c[2],255],i*4)});
  g.putImageData(d,0,r.k);return r.k;
}
function specMax(ms){var t=performance.now()-ms,o=null;W.rows.forEach(function(r){if(r.t<t)return;if(!o)o=r.v.slice();else r.v.forEach(function(x,i){if(x!=null&&(o[i]==null||x>o[i]))o[i]=x})});return o}
function specFrame(){
  var c=q("#sx-spec");if(!c)return;var top=innerWidth<600?130:180,ax=24,wf=Math.max(220,Math.min(420,innerHeight-top-330)),h=top+ax+wf,g=fit(c,h),w=c.clientWidth,l=40;
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);g.font="11px system-ui";g.textAlign="center";
  var p=W.p,R=W.rows;if(!p||!R.length){g.fillStyle=INK.mute;g.font="13px system-ui";g.fillText(W.err||T("Measuring the first frequencies…"),w/2,h/2);return}
  var now=(W.hold||performance.now())-WD,n=p.n,cw=(w-l)/n,X=function(f){return l+((f-p.f0)/p.step+.5)*cw},Y=function(v){return top-(Math.max(W.lo-2,Math.min(W.hi+4,v))-W.lo+2)/(W.hi-W.lo+6)*(top-10)};
  /* waterfall: the newest on top, moving down with time */
  g.imageSmoothingEnabled=false;
  var seen=R.filter(function(r){return r.t<=now&&now-r.t<WT*1.1}),cur=seen[seen.length-1]||R[0];
  g.save();g.beginPath();g.rect(l,top+ax,w-l,wf);g.clip();
  for(var i=seen.length-1;i>=0;i--){var r=seen[i],y1=(now-r.t)/WT*wf,pr=seen[i-1],y2=pr?(now-pr.t)/WT*wf:y1+wf/WT*600;if(y2-y1>wf*.06)y2=y1+wf*.02;var y0=i===seen.length-1?0:y1;g.drawImage(W.cv,0,specLine(r),n,1,l,top+ax+y0,w-l,y2-y0+.7)}
  g.restore();
  for(var s=0;s<=60;s+=15){var yy=top+ax+s*1000/WT*wf;g.fillStyle=INK.mute;g.textAlign="right";g.fillText(s?s+" s":T("now"),l-6,yy+(s?4:9))}
  /* the line on top: now, and the strongest of the last minute */
  g.textAlign="right";for(var v=Math.ceil(W.lo/20)*20;v<=W.hi;v+=20){g.strokeStyle=INK.grid;g.lineWidth=1;g.beginPath();g.moveTo(l,Y(v));g.lineTo(w,Y(v));g.stroke();g.fillStyle=INK.mute;g.fillText(v,l-6,Y(v)+4)}
  var x0=X(p.home-p.bw/2),x1=X(p.home+p.bw/2);if(x1-x0<6){x0-=3;x1+=3}
  g.fillStyle=INK.band;g.fillRect(x0,0,x1-x0,top);
  function path(a){g.beginPath();a.forEach(function(x,i){var px=l+(i+.5)*cw,py=Y(x==null?W.lo:x);i?g.lineTo(px,py):g.moveTo(px,py)})}
  var mx=specMax(60000);if(mx){path(mx);g.strokeStyle="#d28e05";g.lineWidth=1.5;g.stroke()}
  var sm=W.sm&&W.sm.length===n?W.sm:cur.v.slice();cur.v.forEach(function(x,i){if(x!=null)sm[i]=sm[i]==null?x:calm?x:sm[i]+(x-sm[i])*.18});W.sm=sm;
  path(sm);g.strokeStyle=INK.known;g.lineWidth=2;g.lineJoin="round";g.stroke();g.lineTo(l+(n-.5)*cw,top);g.lineTo(l+.5*cw,top);g.closePath();g.fillStyle="rgba(51,140,237,.2)";g.fill();
  /* own channel through the waterfall, and the frequencies in between */
  g.strokeStyle=INK.mark;g.lineWidth=1;g.setLineDash([3,4]);[x0,x1].forEach(function(x){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()});g.setLineDash([]);
  g.textAlign=x1>w-90?"right":"left";g.fillStyle=INK.text;g.fillText(T("your channel"),x1>w-90?x0-5:x1+5,12);
  var span=p.step*(n-1),st1=nice(span/(w<520?4:6)),f0=Math.ceil(p.f0/st1)*st1,dg=st1>=1e6?0:st1>=1e5?1:2;g.textAlign="center";
  for(var f=f0;f<=p.f0+span;f+=st1){if(X(f)<l+20||X(f)>w-24)continue;g.fillStyle=INK.mute;g.fillText(dec(f/1e6,dg),X(f),top+16);g.fillStyle=INK.edge;g.fillRect(X(f)-.5,top,1,4)}
  g.textAlign="right";g.fillStyle=INK.mute;g.fillText("dBm",l-6,10);g.fillText("MHz",l-6,top+16);
  W.geo={l:l,cw:cw,top:top,ax:ax,wf:wf,h:h,now:now};
  if(W.at){g.strokeStyle=INK.mark;g.beginPath();g.moveTo(W.at[0],0);g.lineTo(W.at[0],h);g.stroke();specTip()}
  ownFrame(now);
}
function specTip(){
  var G=W.geo,i=Math.floor((W.at[0]-G.l)/G.cw);if(!G||i<0||i>=W.p.n){tip("");return}
  var y=W.at[1]-G.top-G.ax,r,ds=T("now");if(y>0){var t=G.now-y/G.wf*WT;W.rows.forEach(function(x){if(x.t<=t)r=x});ds=T("{0} s ago",Math.round(y/G.wf*WT/1000))}else r=W.rows[W.rows.length-1];
  var mx=specMax(60000),of=(W.p.f0+i*W.p.step-W.p.home)/1e3;
  tip(dec(mhz(i),3)+" MHz"+(ownCol(i)?" ("+T("your channel")+")":"\n"+T("{0} kHz from your channel",(of>0?"+":"−")+Math.abs(of).toFixed(0)))+(r&&r.v[i]!=null?"\n"+ds+": "+r.v[i]+" dBm":"")+(mx&&mx[i]!=null?"\n"+T("strongest in the last minute")+": "+mx[i]+" dBm":""),W.at[2]);
}
function ownFrame(now){   // the own channel over time, from right (now) to left
  var c=q("#sx-own");if(!c)return;var h=120,g=fit(c,h),w=c.clientWidth,l=40,b=h-18,lo=W.lo-2,hi=Math.max(W.hi,-60),Y=function(v){return b-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*(b-8)};
  g.fillStyle=INK.canvas;g.fillRect(0,0,w,h);g.font="11px system-ui";
  g.textAlign="right";for(var v=Math.ceil(lo/20)*20;v<=hi;v+=20){g.fillStyle=INK.grid;g.fillRect(l,Y(v),w-l,1);g.fillStyle=INK.mute;g.fillText(v,l-6,Y(v)+4)}
  var R=W.rows.filter(function(r){return r.t<=now&&now-r.t<61000}),k=(w-l)/60000;
  R.forEach(function(r,i){if(r.lo==null)return;var x=w-(now-r.t)*k,x0=i?w-(now-R[i-1].t)*k:x-6;if(x-x0>30)x0=x-6;x0=Math.max(l,x0);
    g.fillStyle=r.fl&1&&r.use>=15?"#0aac23":r.fl&2?"#e76624":"#338ced";var y=Y(r.hi);g.fillRect(x0,y,Math.max(1,x-x0-1),Math.max(2,Y(r.lo)-y));
    if(r.fl&2){g.fillStyle="#e76624";g.fillRect(x0,b-3,Math.max(1,x-x0-1),3)}});
  g.fillStyle=INK.mute;g.textAlign="left";g.fillText(T("{0} s ago",60),l,h-4);g.textAlign="center";g.fillText("30 s",l+(w-l)/2,h-4);g.textAlign="right";g.fillText(T("now"),w-2,h-4);
}
function drawSpectrum(){
  var p=W.p,R=W.rows;
  put("sctl",[[0,T("Around your channel")],[1,T("Whole band")]].map(function(x){var s=p&&p.band===x[0];return'<button class="sx-chip'+(s?" on":"")+'" data-band="'+x[0]+'" aria-pressed="'+!!s+'">'+x[1]+"</button>"}).join("")+'<button class="sx-btn" data-hold="1" style="margin-left:auto">'+(W.hold?T("Continue"):T("Pause"))+"</button>");
  if(W.err){put("stiles","");put("swords",empty(W.err));return}
  if(!p||R.length<3)return;
  var t=performance.now(),m1=R.filter(function(r){return t-r.t<60000}),own=m1.filter(function(r){return r.lo!=null}),col=[],i,flo=[];
  for(i=0;i<p.n;i++){var a=m1.map(function(r){return r.v[i]}).filter(function(x){return x!=null}),md=median(a);col.push({i:i,med:md,max:a.length?Math.max.apply(null,a):null});if(!ownCol(i))flo.push(md)}
  var fl=median(flo),nz=median(own.map(function(r){return r.lo})),rx=own.filter(function(r){return r.fl&1&&r.use>=15}),pk=rx.length?Math.max.apply(null,rx.map(function(r){return r.hi})):null,dt0=0,use=0;
  m1.forEach(function(r,k){if(k){var dt=r.t-m1[k-1].t;dt0+=dt;use+=dt*r.use/100}});use=dt0?use/dt0:0;
  col.forEach(function(x){var a=m1.map(function(r){return r.v[x.i]}).filter(function(y){return y!=null});x.use=ownCol(x.i)?use:a.length?a.filter(function(y){return y>fl+10}).length/a.length:0});
  put("stiles",tile(T("Noise on your channel"),nz==null?"—":nz,"dBm",nz==null?"":nz>fl+4?T("more than next to it"):T("like its surroundings"))+tile(T("Strongest packet"),pk==null?"—":pk,pk==null?"":"dBm",pk==null?T("none in the last minute"):T("{0} dB above the noise",Math.round(pk-nz)))
    +tile(T("Your channel was in use"),Math.round(use*100),"%",T("of the last minute"))+tile(T("Surroundings"),fl==null?"—":fl,"dBm",T("typical level of the other frequencies"))+tile(T("One picture line"),m1.length>1?dec((m1[m1.length-1].t-m1[0].t)/(m1.length-1)/1000,1):"—","s",T("{0} frequency|{0} frequencies",p.n)));
  var g=[],cur=null;col.forEach(function(x){if(ownCol(x.i)||x.use<.05||x.max<fl+12){cur=null;return}if(!cur)g.push(cur={a:x.i,b:x.i,max:x.max,use:x.use,at:x.i});else{cur.b=x.i;if(x.max>cur.max){cur.max=x.max;cur.at=x.i}cur.use=Math.max(cur.use,x.use)}});
  g.sort(function(a,b){return b.use*(b.max-fl)-a.use*(a.max-fl)});
  var s=[],wide=-168+10*Math.log(p.bw)/Math.LN10;
  if(nz!=null)s.push(nz>fl+4?["warn",T("Your channel is {0} dB noisier than the frequencies next to it. Something is sending on or very near it.",Math.round(nz-fl))]:["good",T("Between the packets, your channel is as quiet as its surroundings.")]);
  if(fl>wide+12)s.push(["warn",T("The whole range is noisy: {0} dBm instead of about {1} dBm. That points to something close to the antenna, such as a power supply or a USB cable.",fl,dec(wide,0))]);
  else s.push(["good",T("The general noise is low, close to what the radio itself produces.")]);
  g.slice(0,4).forEach(function(x){var f=x.a===x.b?dec(mhz(x.a),2):dec(mhz(x.a),2)+"–"+dec(mhz(x.b),2);
    s.push(["info",x.use>.5&&x.max<fl+25?T("{0} MHz: a steady weak signal, up to {1} dBm. It can come from a distant sender or from electronics nearby, this node included.",f,x.max):T("{0} MHz: somebody sends here, up to {1} dBm, seen in {2}% of the lines.",f,x.max,Math.max(1,Math.round(x.use*100)))])});
  if(!g.length)s.push(["info",T("No other sender stood out in the last minute.")]);
  put("swords",s.map(function(x){var k=MARK[x[0]];return'<div class="sx-note" style="cursor:default"><i style="background:'+k[0]+'" role="img" aria-label="'+T(k[2])+'">'+k[1]+"</i><span>"+esc(x[1])+"</span></div>"}).join(""));
  put("sleg",'<span><i style="background:'+INK.known+'"></i>'+T("now")+'</span><span><i style="background:#d28e05"></i>'+T("strongest in the last minute")+'</span><span>'+T("weak")+' <i style="width:120px;height:9px;border-radius:4px;margin:0 6px;background:linear-gradient(90deg,'+FIRE.map(function(c){return"rgb("+c+")"}).join(",")+')"></i> '+T("strong")+'</span>');
  var ev=Math.max(1,Math.round(p.n/(p.band?5:4)));
  chart("stab",bars("stab",[{name:T("Other senders"),color:"#d28e05",vals:col.map(function(x){return ownCol(x.i)?0:x.use*100})},{name:T("Your channel"),color:"#338ced",vals:col.map(function(x){return ownCol(x.i)?x.use*100:0})}],col.map(function(x){return x.i%ev===ev>>1?dec(mhz(x.i),p.band?1:2):""}),col.map(function(x){return dec(mhz(x.i),3)+" MHz\n"+T("in use: {0}",pc(x.use*100))+"\n"+T("typical {0} dBm, strongest {1} dBm",x.med,x.max)}),{h:170,fmt:function(v){return pc(v)}}),[T("Frequency (MHz)"),T("Typical (dBm)"),T("Strongest (dBm)"),T("In use")],col.map(function(x){return[dec(mhz(x.i),3)+(ownCol(x.i)?" *":""),x.med,x.max,pc(x.use*100)]}));
}
function specEvents(){
  var c=q("#sx-spec");function mv(e){var b=c.getBoundingClientRect();W.at=[e.clientX-b.left,e.clientY-b.top,e]}
  c.addEventListener("pointermove",mv);c.addEventListener("pointerdown",mv);c.addEventListener("pointerleave",function(){W.at=null;tip("")});
}

/* ---------- running ---------- */
function filterBar(){
  var a=sfAll();if(F&&a.indexOf(F)<0)F=0;
  var hide=a.length<2||view==="smart";
  put("filter",hide?"":'<div class="sx-sw" role="group" aria-label="'+T("Spreading factor")+'">'+[0].concat(a.filter(Boolean)).map(function(f){return'<button data-sf="'+f+'" aria-pressed="'+(F===f)+'"'+(F===f?' class="on" style="--c:'+(f?SFC[f]:"#338ced")+'"':"")+">"+(f?'<i style="background:'+SFC[f]+'"></i>SF'+f+(f===mainSf()?" <small>"+T("main")+"</small>":""):T("All SFs"))+"</button>"}).join("")+"</div>");
  put("fn",hide||!F?"":(WHOLE[view]?T("This page is about the device as a whole, so it is the same for every spreading factor."):T("Only what was heard and sent on {0}.","SF"+F)+(L&&!L.split?" "+T("The firmware of this repeater does not count everything per spreading factor; what is missing shows “—”."):splitLate()&&nowS()-L.split<604800?" "+T("Some of these values are counted since {0}.",when(L.split)):"")));
  q("#sx-filter").style.display=hide?"none":"";q("#sx-fn").style.display=hide||!F?"none":"";
}
function draw(){
  if(!on)return;
  filterBar();
  var hd=document.querySelector("header");if(hd)root.style.setProperty("--sx-top",hd.offsetHeight+8+"px");   // the switch stays below the portal's own bar
  var im=q('.sx-nav [data-v=improve]'),ic=advCount(advice());if(im)im.textContent=T("Improve")+(ic?" ("+ic+")":"");
  ({improve:drawImprove,spectrum:drawSpectrum,overview:drawOverview,replay:drawReplay,network:function(){drawNetwork();put("gleg",legend(sfOn().map(function(f){return[sfName(f),SFC[f]]})).replace(/^<div class="sx-leg">|<\/div>$/g,"")+"<span>● "+T("light blue: name known, dark: only its ID")+"</span>")},repeater:drawRepeater,airtime:drawAirtime,live:drawLive,map:function(){mapBar();mapInfo()},traffic:function(){drawTraffic();drawWeek()},radio:function(){drawRadio();drawCompass()},nodes:drawNodes,health:drawHealth,smart:function(){}})[view]();
}
function frame(){
  raf=0;if(!on||document.hidden)return;
  if(view==="live")rain();else if(view==="map")drawMap();else if(view==="overview")drawGraph("mini",Math.max(200,Math.min(300,innerWidth*.6)),28);else if(view==="network")drawGraph("graph",Math.max(340,Math.min(620,innerHeight-260)),70);else if(view==="replay")replayFrame();else if(view==="spectrum")specFrame();else return;
  raf=requestAnimationFrame(frame);
}
function go(v){
  if(!VIEWS.some(function(x){return x[0]===v}))return;   // not offered by this host
  view=v;tables={};lastSeq=0;tip("");G.hot=G.sel=G.drag=null;G.pulses=[];
  root.querySelectorAll(".sx-nav button").forEach(function(b){b.classList.toggle("on",b.dataset.v===v)});
  q("#sx-body").innerHTML=(INTRO[v]&&!(HOST&&v==="smart")?'<p class="sx-intro">'+T(INTRO[v])+"</p>":"")+LAYOUT[v]();
  var nb=q(".sx-nav button.on"),nv=q(".sx-nav");nv.scrollLeft=nb.offsetLeft-nv.offsetLeft-nv.clientWidth/2+nb.offsetWidth/2;
  if(v==="map")mapEvents();
  if(v==="spectrum"){W.hold=0;W.rows=[];W.seq=0;W.p=null;W.err="";specEvents();clearTimeout(W.timer);W.timer=setTimeout(specPoll,30)}
  if(v==="network")graphEvents("graph");if(v==="overview")graphEvents("mini");
  if(v==="replay"){due.flows=0;R.rows="";
    q("#sx-rplay").onclick=function(){if(R.g&&R.t>=R.g.end){R.t=0;R.play=true}else R.play=!R.play};
    q("#sx-rtime").oninput=function(){if(R.g){R.play=false;R.t=this.value/1000*R.g.end}};q("#sx-rmap").onclick=replayOnMap;
    clearTimeout(timer);if(!busy)timer=setTimeout(poll,50)}
  if(v==="smart"){B.v=null;B.ask=false;smartLoad();drawSmart()}else B.key="";
  if(v==="nodes"){q("#sx-find").value=find;q("#sx-find").oninput=function(){find=this.value;drawNodes()}}
  draw();if(!raf)raf=requestAnimationFrame(frame);
}
/* Tables come complete at first and every 10 minutes, in between only the entries that
   changed since the last reply. `last` = how many of the newest to keep. */
var full={n:1,h:1};
function since(o,k){var f=full[k];full[k]=0;return!f&&o&&o.now?"&since="+(o.now-2):""}
function merge(old,add,id,last){
  var m={};add.forEach(function(x){m[id(x)]=1});
  old=old.filter(function(x){return!m[id(x)]}).concat(add);
  return last?old.sort(function(a,b){return a[0]-b[0]}).slice(-last):old;
}
function part(p){return api("/api/statistics?part="+p,{timeout:12000})}
function setLive(ok,t){var e=q(".sx-live");e.classList.toggle("off",!ok);e.lastChild.textContent=t}
function poll(){
  if(!on||busy)return;
  if(document.hidden){timer=setTimeout(poll,2000);return}
  busy=true;var q1;
  // One request after the other: the node's web server has little room.
  part("live&since="+(L?L.seq:0)+(view==="radio"?"&bands=1":"")).then(function(j){
    var restarted=L&&j.seq<L.seq,first=!L;
    if(restarted){evs=[];rates=[];due.all=0}
    if(Date.now()>=due.all){full={n:1,h:1};due.nodes=due.history=0;due.all=Date.now()+600000}
    if(j.now)offset=j.now-Date.now()/1e3;
    L=j;j.events.forEach(function(e){evs.push(e);if(!first&&seen(e)){if(view==="map")pulse(e);else if(view==="overview"||view==="network")graphPulse(e)}});
    if(evs.length>600)evs.splice(0,evs.length-600);
    var rx={};j.sfs.forEach(function(x){rx[x.sf]=x.rx});rates.push([Date.now()/1e3,rx]);while(rates.length>2&&rates[rates.length-1][0]-rates[0][0]>60)rates.shift();
    setLive(true,T("live"));
    var t=Date.now();
    if(view==="replay"&&t>due.flows)return part("flows").then(function(f){R.list=f.flows;due.flows=t+5000;var x=R.f&&R.on===F&&flowList().filter(function(y){return y[0]===R.f[0]})[0];if(x)pickFlow(x)});
    if(t>due.nodes)return part("nodes"+(q1=since(N,"n"))).then(function(n){if(q1){n.nodes=merge(N.nodes,n.nodes,function(x){return x.k});n.relays=merge(N.relays,n.relays,function(x){return x[0]});n.edges=merge(N.edges,n.edges,function(x){return x[0]+">"+x[1]})}N=n;byKey={};n.nodes.forEach(function(x){byKey[x.k]=x});buildCanon();due.nodes=t+20000});
    if(t>due.history)return part("history"+(q1=since(H,"h"))).then(function(h){if(q1){var at=function(x){return x[0]};h.slots=merge(H.slots,h.slots,at,288);h.hours=merge(H.hours,h.hours,at,168);h.week=merge(H.week,h.week,at,168);if(h.fail){h.fail=merge(H.fail||[],h.fail,at,288);h.fail_hours=merge(H.fail_hours||[],h.fail_hours,at,168)}if(h.unread){h.unread=merge(H.unread||[],h.unread,at,288);h.unread_hours=merge(H.unread_hours||[],h.unread_hours,at,168)}}H=h;due.history=t+60000});
    if(!U&&!A.busy&&!HOST)return part("setup").then(function(u){U=u});
    if(t>due.stats)return api("/api/stats",{timeout:6000}).then(function(s){if(s.state==="pending"){due.stats=t+1500;return}S=s;due.stats=t+10000});
  }).then(function(){findHome();draw()}).catch(function(e){due.all=0;if(e.message==="auth"){stop();return}setLive(false,T("no connection, retrying"))})
  .then(function(){busy=false;clearTimeout(timer);if(on)timer=setTimeout(poll,L&&(!N||!H||!S)?300:2000)});
}
// Again before every drawing: the settings may arrive after the tab was opened.
function findHome(){
  var r=st.cfg&&st.cfg.radio,la=r?+r.lat:0,lo=r?+r.lon:0;home=la||lo?{lat:la,lon:lo}:null;
}
function start(){
  if(on)return;
  findHome();
  on=true;go(view);poll();
}
function stop(){on=false;clearTimeout(timer);tip("")}

/* ---------- tooltip and page wiring ---------- */
var tipEl;
function tip(t,e){tipEl.style.display=t?"block":"none";if(!t)return;tipEl.textContent=t;var b=tipEl.getBoundingClientRect();tipEl.style.left=Math.max(6,Math.min(innerWidth-b.width-6,e.clientX+14))+"px";tipEl.style.top=(e.clientY+18+b.height>innerHeight?e.clientY-b.height-10:e.clientY+18)+"px"}
function shell(){   // everything around the views; drawn again when the language changes
  root.innerHTML='<div class="sx-top"><h3>'+T("Statistics")+'</h3><div class="sx-live"><i></i><span>'+(L?T("live"):T("connecting…"))+'</span></div><select id="sx-lang" aria-label="'+T("Language")+'">'+LANGS.map(function(l){return'<option value="'+l[0]+'" lang="'+l[0]+'"'+(l[0]===LG?" selected":"")+">"+l[1]+"</option>"}).join("")
    +'</select></div><div class="sx-bar" id="sx-filter"></div><div class="sx-nav">'+VIEWS.map(function(v){return'<button data-v="'+v[0]+'">'+T(v[1])+"</button>"}).join("")+'</div><div id="sx-fn"></div><div id="sx-body"></div>';
  q("#sx-lang").onchange=function(){var l=this.value,e=this;e.disabled=true;
    setLang(l).then(function(){try{localStorage.setItem("sx-lang",l)}catch(x){}W.err="";shell();if(on)go(view)}).catch(function(){e.disabled=false;e.value=LG;toast(T("The language could not be loaded"))})};
}
function init(){
  sheet=document.createElement("style");document.head.appendChild(sheet);
  root=$("#t-statistics");theme();
  if(window.matchMedia)matchMedia("(prefers-color-scheme:dark)").addEventListener("change",theme);
  var mo=new MutationObserver(theme);[document.documentElement,document.body].forEach(function(e){mo.observe(e,{attributes:true})});
  tipEl=document.createElement("div");tipEl.className="sx-tip";document.body.appendChild(tipEl);
  root.addEventListener("click",function(e){
    var b=e.target.closest("[data-v],[data-s],tr[data-k],[data-t],[data-sf],[data-links],[data-radar],[data-close],[data-flow],[data-adv],[data-keep],[data-ask],[data-yes],[data-no],[data-undo],[data-back],[data-tab],[data-band],[data-hold],[data-smart],[data-smartask],[data-bak]");if(!b)return;var d=b.dataset;
    if(d.v)go(d.v);
    else if(d.sf){F=+d.sf;tip("");G.hot=G.sel=null;G.pulses=[];M.pulses=[];draw()}
    else if(d.flow){var fl=flowList().filter(function(x){return x[0]===+d.flow})[0];if(fl){pickFlow(fl,1);drawReplay();if(innerWidth<=900)q("#sx-rtitle").scrollIntoView({behavior:calm?"auto":"smooth",block:"start"})}}
    else if(d.s){if(sortBy===d.s)sortDir=-sortDir;else{sortBy=d.s;sortDir=d.s==="n"||d.s==="t"||d.s==="h"?1:-1}drawNodes()}
    else if(d.k){var n=byKey[d.k];if(!n||n.lat==null){toast(T("This node does not send a position"));return}M.sel=d.k;M.hide={};go("map");var m=merc(n.lat,n.lon);M.cx=m[0];M.cy=m[1];M.z=Math.max(M.z,11);M.ready=true}
    else if(d.t){M.hide[d.t]=!M.hide[d.t];mapBar()}
    else if(d.links){M.links=!M.links;mapBar()}
    else if(d.radar){if(M.failed){M.failed=false;M.radar=false;M.tiles={};M.order=[]}else M.radar=!M.radar;mapBar()}
    else if(d.adv){A.open=A.open===d.adv?"":d.adv;A.ask=A.err="";drawImprove()}
    else if(d.ask){A.ask=d.ask;A.err="";drawImprove()}
    else if(d.no){A.ask=A.err="";drawImprove()}
    else if(d.yes){var ad=advice(),x=ad&&ad.list.filter(function(y){return y.id===d.yes})[0];if(x)change(x.set,x.undo,null,x.id)}
    else if(d.keep){var kp=d.keep.split(":");keep(kp[0],+kp[1])}
    else if(d.back){var bk=(L.changes||[])[0];if(bk)change("set "+SET[bk[1]]+" "+setVal(bk[1],bk[2]),"set "+SET[bk[1]]+" "+setVal(bk[1],bk[3]),null,"",[Object.keys(LOCK).filter(function(i){return LOCK[i]===bk[1]})[0],setVal(bk[1],bk[3])])}
    else if(d.undo){var un=A.undo[+d.undo];if(un)change(un[1],"",+d.undo,"",[un[2],un[0].replace(/^set \S+ /,"")])}
    else if(d.tab)$('#tabs button[data-t="'+d.tab+'"]').click();
    else if(d.smart)smartSet("ha.key",d.smart);
    else if(d.smartask!=null){B.ask=d.smartask;drawSmart()}
    else if(d.bak)bak(d.bak);
    else if(d.band){W.band=+d.band;W.hold=0;W.wait=0;toast(T("Changing the range…"));specPoll()}
    else if(d.hold){W.hold=W.hold?0:performance.now();if(!W.hold)W.rows=[];drawSpectrum()}
    else if(d.close){M.sel=null;mapInfo()}
  });
  root.addEventListener("change",function(e){if(e.target.id==="sx-bakf"){BK.file=e.target.files[0]||null;BK.msg="";drawBackup();return}var k=e.target.dataset.set;if(k)smartSet(k,e.target.value)});
  root.addEventListener("input",function(e){if(e.target.dataset.set&&e.target.type==="range")e.target.nextElementSibling.textContent=e.target.value+PC});
  root.addEventListener("pointermove",function(e){if(e.target.tagName==="CANVAS"&&e.target.id!=="sx-rain"&&e.target.id!=="sx-stage"&&e.target.id!=="sx-own")return;var m=e.target.closest("[data-tip]");tip(m?m.dataset.tip:"",e);
    root.querySelectorAll(".cross").forEach(function(l){l.style.display="none"});
    if(m&&m.dataset.x){var l=m.ownerSVGElement.querySelector(".cross");l.setAttribute("x1",m.dataset.x);l.setAttribute("x2",m.dataset.x);l.style.display=""}});
  root.addEventListener("pointerleave",function(){tip("")});
  var rs=0;addEventListener("resize",function(){clearTimeout(rs);rs=setTimeout(draw,150)});
  document.addEventListener("visibilitychange",function(){if(on&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)});
  // The page's own tab handler has already hidden the other tabs by now.
  function sync(){var b=$("#tabs button.on"),me=!!b&&b.dataset.t==="statistics";root.classList.toggle("hide",!me);document.body.classList.toggle("tab-stx",me);if(me)start();else stop()}
  var l;try{l=localStorage.getItem("sx-lang")}catch(e){}if(!LANGS.some(function(x){return x[0]===l}))l=browserLang();
  setLang(l).catch(function(){}).then(function(){return api("/api/status")}).then(function(s){HOST=s.host||"";if(s.smart_home)VIEWS.push(["smart",HOST?K("Settings"):K("Smart home")]);if(s.views)VIEWS=VIEWS.filter(function(x){return s.views.indexOf(x[0])>=0})}).catch(function(){}).then(function(){shell();$("#tabs").addEventListener("click",sync);sync()});
}
init();
})();
