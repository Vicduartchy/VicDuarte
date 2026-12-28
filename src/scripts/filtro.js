(function(){
 var grupo=document.querySelector(".filt");if(!grupo)return;
 var botoes=grupo.querySelectorAll("button");
 botoes.forEach(function(b){b.addEventListener("click",function(){
  botoes.forEach(function(x){x.setAttribute("aria-pressed",x===b)});
  var f=b.dataset.f;
  document.querySelectorAll("[data-k]").forEach(function(c){c.classList.toggle("fora",f!=="todas"&&c.dataset.k!==f)})})})
})();
