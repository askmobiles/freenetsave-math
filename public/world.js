/* freenetsave: shows the matching school year for the visitor's country. The country (and the Canadian province) is guessed from this device's time zone and language; anyone can change it. Nothing is sent anywhere; the choice stays on this device. */
(function(){
var C=[["CA","Canada","Grade",0],["US","USA","Grade",0],["UK","UK","Year",1],["AU","Australia","Year",0],["IN","India","Class",0],["NZ","New Zealand","Year",1]];
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return""}}
var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
var lang=(navigator.language||"").toLowerCase();
/* Canadian time zones -> province */
var CAZ={"America/Vancouver":"BC","America/Dawson_Creek":"BC","America/Fort_Nelson":"BC","America/Creston":"BC","America/Edmonton":"AB","America/Regina":"SK","America/Swift_Current":"SK","America/Winnipeg":"MB","America/Toronto":"ON","America/Montreal":"QC","America/Nipigon":"ON","America/Thunder_Bay":"ON","America/Rainy_River":"ON","America/Atikokan":"ON","America/Halifax":"NS","America/Glace_Bay":"NS","America/Moncton":"NB","America/St_Johns":"NL","America/Goose_Bay":"NL","America/Whitehorse":"YT","America/Dawson":"YT","America/Yellowknife":"NT","America/Inuvik":"NT","America/Iqaluit":"NU","America/Rankin_Inlet":"NU","America/Cambridge_Bay":"NU","America/Pangnirtung":"NU","America/Resolute":"NU","America/Blanc-Sablon":"QC","Canada/Eastern":"ON","Canada/Pacific":"BC","Canada/Mountain":"AB","Canada/Central":"MB","Canada/Atlantic":"NS","Canada/Newfoundland":"NL"};
function guessCountry(){
  if(CAZ[tz])return"CA";
  if(/^(Europe\/(London|Belfast)|GB)$/.test(tz))return"UK";
  if(/^Asia\/(Kolkata|Calcutta)$/.test(tz))return"IN";
  if(/^(Australia\/|Antarctica\/Macquarie)/.test(tz))return"AU";
  if(/^(Pacific\/(Auckland|Chatham)|NZ)/.test(tz))return"NZ";
  if(/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Menominee|Metlakatla|Yakutat|Indiana\/|Kentucky\/|North_Dakota\/)|Pacific\/Honolulu|US\/)/.test(tz))return"US";
  if(/-ca$/.test(lang))return"CA";if(/-gb$/.test(lang))return"UK";if(/-in$/.test(lang))return"IN";if(/-au$/.test(lang))return"AU";if(/-nz$/.test(lang))return"NZ";if(/-us$/.test(lang))return"US";
  return"CA";
}
function guessProv(){var p=CAZ[tz]||"";if(p==="ON"&&/^fr/.test(lang))p="QC";return p}
/* grade boxes on the home page: show "Year 5" etc. for the visitor's country (Canada and the USA keep the age) */
(function(){var c=ls("fnsCountry")||guessCountry(),x=C.filter(function(k){return k[0]===c;})[0];if(!x||x[2]==="Grade")return;
 document.querySelectorAll("[data-gl]").forEach(function(e){var g=+e.getAttribute("data-gl");if(g)e.textContent=x[2]+" "+(g+x[3])+" in "+(x[0]==="UK"?"the UK":x[1]);});})();
document.querySelectorAll(".fns-world").forEach(function(p){
  var g=+p.getAttribute("data-grade");if(!g)return;
  var w=document.createElement("label");w.style.cssText="display:inline-flex;align-items:center;gap:6px;margin-left:6px;font-weight:600;color:#14213d";
  var s=document.createElement("select");s.setAttribute("aria-label","My country");s.style.cssText="font:inherit;font-size:14px;padding:2px 6px;border:1px solid #cbd5e1;border-radius:8px;background:#fff";
  C.forEach(function(c){var o=document.createElement("option");o.value=c[0];o.textContent=c[1];s.appendChild(o)});
  var out=document.createElement("span");out.style.cssText="color:#1d4ed8;font-weight:700";
  var box=null,ps=document.getElementById("mprov")||document.getElementById("provsel");if(ps){box=ps.closest("main > *");if(box&&box!==p)box.parentNode.insertBefore(p,box);}
  function autoProv(){if(!ps||ls("fns_prov"))return;var v=guessProv();if(!v||!ps.querySelector('option[value="'+v+'"]'))return;ps.value=v;try{ps.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){if(ps.onchange)ps.onchange()}}
  function show(){var c=C.filter(function(x){return x[0]===s.value})[0];out.textContent=c[2]==="Grade"?"":"= "+c[2]+" "+(g+c[3])+" in "+(c[0]==="UK"?"the UK":c[1]);if(box)box.style.display=c[0]==="CA"?"":"none";if(c[0]==="CA")autoProv();}
  s.value=ls("fnsCountry")||guessCountry();show();
  s.onchange=function(){ls("fnsCountry",s.value);show()};
  w.appendChild(document.createTextNode("My country:"));w.appendChild(s);w.appendChild(out);
  p.appendChild(document.createElement("br"));p.appendChild(w);
});
})();
