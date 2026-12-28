(function(){
/* Só envia de verdade no site publicado. Em testes e pré-visualizações, nada vai para o Google Forms. */
var ENVIAR_DE_VERDADE=["vicduarte.site","www.vicduarte.site","vicduarte.com","www.vicduarte.com","vicduarte.com.br","www.vicduarte.com.br","vic-duarte-site.vercel.app"].indexOf(location.hostname)>-1;
var CONTATO_FORM_URL="https://docs.google.com/forms/d/e/1FAIpQLSfsaINw-uKV28yufcVIvg29HUhF2D1C3ThgMGpvcnKh9C8rGA/formResponse";
var CONTATO_ENTRIES={nome:"entry.480878022",email:"entry.1948098138",organizacao:"entry.955846278",assunto:"entry.470642000",mensagem:"entry.972516083"};
var ASSUNTO_GF={consultoria:"consultoria",palestra:"palestra ou workshop",livro:"livro",parceria:"convite ou parceria"}; /* texto exato das opções no Google Forms */
var ASSUNTOS=["consultoria","palestra","livro","parceria"];

function abrir(d){if(d&&d.showModal)d.showModal()}
document.querySelectorAll("[data-abrir]").forEach(function(b){b.addEventListener("click",function(){abrir(document.getElementById(b.dataset.abrir))})});
document.querySelectorAll("dialog.fd").forEach(function(d){
 d.querySelectorAll("[data-fechar]").forEach(function(b){b.addEventListener("click",function(){d.close()})});
 d.addEventListener("click",function(e){if(e.target===d)d.close()})});
if(location.hash==="#baixar"){abrir(document.getElementById("dlg"))}

function msg(el,t){if(el){el.textContent=t;el.classList.add("on")}}
function valido(f){if(f.checkValidity())return true;f.reportValidity();return false}
function enviar(f,destino,dados,ok){
 if(f.elements.website&&f.elements.website.value){return ok()}            /* campo-isca: robô */
 if(!ENVIAR_DE_VERDADE||!destino||destino.indexOf("https://docs.google.com/forms/")!==0){return ok(true)}
 fetch(destino,{method:"POST",mode:"no-cors",body:dados}).then(ok,ok)}

var fl=document.getElementById("formLivro");
if(fl){fl.addEventListener("submit",function(e){e.preventDefault();if(!valido(fl))return;
 var b=fl.querySelector("button[type=submit]");b.disabled=true;b.textContent="Enviando…";
 var d=new FormData(fl);d.delete("website");
 enviar(fl,fl.action,d,function(demo){location.href="/livro/obrigada/"})})}

var fc=document.getElementById("formContato");
if(fc){
 var q=new URLSearchParams(location.search).get("assunto");if(q&&ASSUNTOS.indexOf(q)>-1){fc.elements.assunto.value=q}
 fc.addEventListener("submit",function(e){e.preventDefault();if(!valido(fc))return;
  var st=document.getElementById("stContato"),b=fc.querySelector("button[type=submit]");b.disabled=true;
  var d=new FormData();Object.keys(CONTATO_ENTRIES).forEach(function(k){var v=fc.elements[k].value;if(k==="assunto")v=ASSUNTO_GF[v]||v;d.append(CONTATO_ENTRIES[k],v)});
  enviar(fc,CONTATO_FORM_URL,d,function(demo){
   msg(st,demo?"Prévia: o formulário está ligado ao Google Forms, mas só envia no site publicado.":"Mensagem enviada. Obrigada! Respondo por e-mail.");
   if(!demo)fc.reset();b.disabled=false})})}
})();