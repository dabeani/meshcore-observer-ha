/* Stands in for the web portal around statistics.js: the same helper functions, but every
   request goes to panel.js through a message port. Runs in a sandboxed frame without access
   to Home Assistant. */
"use strict";
function look(t){document.documentElement.dataset.theme=t}   // "light" or "dark", as Home Assistant has it; statistics.js follows
look(location.hash==="#light"?"light":"dark");
var st={cfg:null},port,calls={},count=0,lang="en";
function $(s){return document.querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},2600)}
function mkReqId(){return String(++count)}
function loadConfigSoft(){}
function ask(what,arg,ms){
  return new Promise(function(ok,no){
    var id=++count,t=setTimeout(function(){delete calls[id];no(new Error("timeout"))},ms||20000);
    calls[id]=function(e,r){clearTimeout(t);delete calls[id];if(e)no(new Error(e));else ok(r)};
    port.postMessage({id:id,what:what,arg:arg});
  });
}
var replies={};
function api(path,opts){
  var u=new URL(path,"http://x"),p=u.searchParams,ms=20000;
  if(u.pathname==="/api/statistics")return ask("get",{part:p.get("part"),since:+p.get("since")||0,bands:p.get("bands")==="1"},ms);
  if(u.pathname==="/api/stats")return ask("state").then(function(s){if(!s.stats)throw new Error("no data");return s.stats});
  if(u.pathname==="/api/status")return Promise.resolve(st.status);
  if(u.pathname==="/statistics.js")return ask("lang",p.get("lang"));
  if(u.pathname==="/api/cli/result"){var r=replies[p.get("reqid")];return Promise.resolve({reqid:p.get("reqid"),results:r?[r]:[]})}
  return Promise.reject(new Error("not available here"));
}
function post(path,body){   // only "get NAME" and "set NAME VALUE" of the light and the screen
  var w=body.cmds[0].split(" ");
  return(w[0]==="get"?ask("state").then(function(s){return"> "+s.settings[w[1]]}):ask("set",{name:w[1],value:w.slice(2).join(" ")}).then(function(){return"OK"}))
    .then(function(r){replies={};replies[body.reqid]={ok:true,reply:r};return{}});
}
addEventListener("message",function first(e){
  if(e.source!==parent||!e.ports[0]||port)return;
  port=e.ports[0];var d=e.data,s=d.state||{};look(d.theme);
  port.onmessage=function(m){if(m.data.theme){look(m.data.theme);return}var f=calls[m.data.id];if(f)f(m.data.error,m.data.result)};
  lang=d.lang;document.documentElement.lang=lang;
  // A sandboxed frame has no storage of its own: panel.js remembers the language.
  Object.defineProperty(window,"localStorage",{value:{getItem:function(){return lang},setItem:function(k,v){lang=v;port.postMessage({what:"keep",arg:v})}}});
  st.cfg={radio:{sf:s.sf||0,cr:s.cr||0,extra_sf:(s.extra_sf||[]).join(","),repeat:!!s.repeat,lat:s.lat||d.lat||0,lon:s.lon||d.lon||0}};
  var views=["overview","live","map","network","repeater","airtime","traffic","radio","nodes","health"];
  if(s.api>=2)views.push("replay");
  if(d.admin)views.push("smart");
  st.status={statistics:true,smart_home:true,host:"ha",views:views};
  var j=document.createElement("script");j.src="statistics.js"+location.search;document.body.appendChild(j);
});
