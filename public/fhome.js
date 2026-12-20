/* freenetsave math home: search box for lessons. The list comes from this site; nothing you type is sent anywhere. */
(function(){
var q=document.getElementById("fhq"),r=document.getElementById("fhr");if(!q||!r)return;
var L=null,busy=false;
function load(cb){if(L)return cb();if(busy)return;busy=true;fetch("/lessons-index.json?v=1").then(function(x){return x.json();}).then(function(d){L=d;busy=false;cb();}).catch(function(){busy=false;});}
function norm(s){return s.toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function show(){var v=norm(q.value);if(v.length<2){r.hidden=true;return;}
  load(function(){var w=v.split(" "),hits=[];
    L.forEach(function(it){var t=norm(it.t+" "+it.s);if(w.every(function(x){return t.indexOf(x)>=0;}))hits.push(it);});
    hits.sort(function(a,b){var ax=norm(a.t).indexOf(v)===0?0:1,bx=norm(b.t).indexOf(v)===0?0:1;return ax-bx;});
    r.innerHTML=hits.length?hits.slice(0,12).map(function(it){return '<a href="'+esc(it.u)+'">'+esc(it.t)+"<span>"+esc(it.s)+"</span></a>";}).join(""):"<p>No lessons found. Try another word, like fractions, area or equations.</p>";
    r.hidden=false;});}
q.addEventListener("input",show);q.addEventListener("focus",show);
q.addEventListener("keydown",function(e){if(e.key==="Escape"){r.hidden=true;q.blur();}if(e.key==="Enter"){var a=r.querySelector("a");if(a){location.href=a.href;}}});
document.addEventListener("click",function(e){if(!e.target.closest(".fh-srch"))r.hidden=true;});
})();
