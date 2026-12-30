// La entrada: cuatro casilleros. Al completar la cuarta letra se manda sola.
export const ENTRADA = `<!DOCTYPE html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#ffc928"><title>Presentación</title>
<style>
*{box-sizing:border-box;margin:0}
html,body{height:100%;background:#ffc928;overflow:hidden}
body{display:grid;place-items:center;font-family:Superclarendon,Rockwell,"Roboto Slab",Georgia,serif;font-weight:700;color:#131c33}
form{position:relative;--l:clamp(58px,18vw,128px)}
.fila{display:grid;grid-template-columns:repeat(4,var(--l));gap:calc(var(--l)*.18)}
.hueco{position:relative;height:var(--l);border-radius:calc(var(--l)*.14);background:#e2a90f;box-shadow:inset 0 calc(var(--l)*.05) 0 #c8930a}
.hueco.va{outline:3px solid #131c33;outline-offset:3px}
.dado{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;font-size:calc(var(--l)*.58);line-height:1;transform:translateY(calc(var(--l)*-.06));opacity:0}
.hueco:nth-child(1) .dado{background:#e02a20;color:#fff3dc;box-shadow:0 calc(var(--l)*.1) 0 #a01a12}
.hueco:nth-child(2) .dado{background:#8fcdf0;color:#131c33;box-shadow:0 calc(var(--l)*.1) 0 #5a9fc2}
.hueco:nth-child(3) .dado{background:#1f8a3b;color:#fff3dc;box-shadow:0 calc(var(--l)*.1) 0 #14602a}
.hueco:nth-child(4) .dado{background:#131c33;color:#fff3dc;box-shadow:0 calc(var(--l)*.1) 0 #050a1c}
.hueco.con .dado{opacity:1;animation:cae .32s cubic-bezier(.3,1.5,.5,1)}
.mal .fila{animation:no .42s}
.bien .dado{animation:salta .7s infinite cubic-bezier(.4,0,.4,1)!important}
.bien .hueco:nth-child(2) .dado{animation-delay:.09s!important}.bien .hueco:nth-child(3) .dado{animation-delay:.18s!important}.bien .hueco:nth-child(4) .dado{animation-delay:.27s!important}
input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:32px;border:0;cursor:pointer}
p{position:absolute;top:calc(100% + 32px);left:0;right:0;text-align:center;font-size:18px;line-height:1.4}
@keyframes cae{from{transform:translateY(-70%) rotate(-9deg);opacity:0}}
@keyframes no{20%{transform:translateX(-14px)}40%{transform:translateX(12px)}60%{transform:translateX(-8px)}80%{transform:translateX(5px)}}
@keyframes salta{0%,60%,100%{transform:translateY(calc(var(--l)*-.06))}30%{transform:translateY(calc(var(--l)*-.32))}}
@media (prefers-reduced-motion:reduce){.hueco.con .dado,.mal .fila,.bien .dado{animation:none!important}}
</style></head><body>
<form><div class="fila" aria-hidden="true"><div class="hueco"><span class="dado"></span></div><div class="hueco"><span class="dado"></span></div><div class="hueco"><span class="dado"></span></div><div class="hueco"><span class="dado"></span></div></div>
<input aria-label="Contraseña de cuatro letras" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" autofocus><p role="status"></p></form>
<script>
(function(){
var f=document.querySelector('form'),i=f.querySelector('input'),p=f.querySelector('p'),h=[].slice.call(f.querySelectorAll('.hueco')),ocupado=false;
function pinta(){var v=i.value;h.forEach(function(c,n){var l=v[n]||'',d=c.firstChild;if(l)d.textContent=l;c.classList.toggle('con',!!l);c.classList.toggle('va',!ocupado&&document.activeElement===i&&n===Math.min(v.length,3)&&v.length<4)})}
function libera(texto){ocupado=false;i.readOnly=false;i.value='';p.textContent=texto||'';pinta();i.focus()}
function manda(){ocupado=true;i.readOnly=true;p.textContent='';pinta();
fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clave:i.value})}).then(function(r){
if(r.ok){f.classList.add('bien');var ya=function(){location.reload()};/* la baja mientras los dados saltan; al recargar ya está guardada */Promise.all([fetch(location.pathname).then(function(x){return x.arrayBuffer()}),new Promise(function(x){setTimeout(x,900)})]).then(ya,ya);return}
if(r.status===429)return libera('Demasiados intentos. Probá de nuevo en unos minutos.');
if(r.status!==401)return libera('No se pudo entrar. Probá de nuevo.');
f.classList.add('mal');setTimeout(function(){f.classList.remove('mal');libera()},480)
}).catch(function(){libera('Sin conexión. Probá de nuevo.')})}
i.addEventListener('input',function(){if(ocupado)return;var v=i.value.toUpperCase().replace(/[^A-ZÑ0-9]/g,'').slice(0,4);if(v!==i.value)i.value=v;p.textContent='';pinta();if(v.length===4)manda()});
i.addEventListener('focus',pinta);i.addEventListener('blur',pinta);
f.addEventListener('submit',function(e){e.preventDefault()});
addEventListener('pageshow',function(e){if(e.persisted){f.classList.remove('bien');libera()}});
i.focus();pinta();
})();
</script></body></html>`
