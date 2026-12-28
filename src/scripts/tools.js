(function(){var lb=document.getElementById("lb");if(!lb)return;var S=JSON.parse(document.getElementById("shots").textContent),i=0,last=null,im=document.getElementById("lbi"),cp=document.getElementById("lbc");
function show(n){i=(n+S.length)%S.length;im.src=S[i].s;im.alt=S[i].c;cp.innerHTML=S[i].c+"<small>"+(i+1)+" / "+S.length+"</small>";im.style.animation="none";void im.offsetWidth;im.style.animation=""}
document.querySelectorAll(".zoom").forEach(function(b){b.addEventListener("click",function(){last=b;show(+b.dataset.i);lb.showModal()})});
lb.querySelector(".x").onclick=function(){lb.close()};lb.querySelector(".pv").onclick=function(){show(i-1)};lb.querySelector(".nx").onclick=function(){show(i+1)};
lb.addEventListener("click",function(e){if(e.target===lb)lb.close()});
lb.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)});
lb.addEventListener("close",function(){if(last)last.focus()});
if(S.length<2){lb.querySelector(".pv").hidden=true;lb.querySelector(".nx").hidden=true}})();