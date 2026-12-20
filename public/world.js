/* freenetsave: shows the matching school year for the visitor's country. The province box only shows for Canada. Nothing is sent anywhere; the choice stays on this device. */
(function(){
var C=[["CA","Canada","Grade",0],["US","USA","Grade",0],["UK","UK","Year",1],["AU","Australia","Year",0],["IN","India","Class",0],["NZ","New Zealand","Year",1]];
function get(){try{return localStorage.getItem("fnsCountry")||""}catch(e){return""}}
function set(v){try{localStorage.setItem("fnsCountry",v)}catch(e){}}
function guess(){var l=(navigator.language||"").toUpperCase();if(/-GB$/.test(l))return"UK";if(/-AU$/.test(l))return"AU";if(/-IN$/.test(l))return"IN";if(/-NZ$/.test(l))return"NZ";if(/-US$/.test(l))return"US";return"CA"}
document.querySelectorAll(".fns-world").forEach(function(p){
  var g=+p.getAttribute("data-grade");if(!g)return;
  var w=document.createElement("label");w.style.cssText="display:inline-flex;align-items:center;gap:6px;margin-left:6px;font-weight:600;color:#14213d";
  var s=document.createElement("select");s.setAttribute("aria-label","My country");s.style.cssText="font:inherit;font-size:14px;padding:2px 6px;border:1px solid #cbd5e1;border-radius:8px;background:#fff";
  C.forEach(function(c){var o=document.createElement("option");o.value=c[0];o.textContent=c[1];s.appendChild(o)});
  var out=document.createElement("span");out.style.cssText="color:#1d4ed8;font-weight:700";
  var box=null,ps=document.getElementById("mprov")||document.getElementById("provsel");if(ps){box=ps.closest("main > *");if(box&&box!==p)box.parentNode.insertBefore(p,box);}
  function show(){var c=C.filter(function(x){return x[0]===s.value})[0];out.textContent=c[2]==="Grade"?"":"= "+c[2]+" "+(g+c[3])+" in "+(c[0]==="UK"?"the UK":c[1]);if(box)box.style.display=c[0]==="CA"?"":"none";}
  s.value=get()||guess();show();
  s.onchange=function(){set(s.value);show()};
  w.appendChild(document.createTextNode("My country:"));w.appendChild(s);w.appendChild(out);
  p.appendChild(document.createElement("br"));p.appendChild(w);
});
})();
