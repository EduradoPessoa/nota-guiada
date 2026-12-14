(function(){'use strict';
var d=document,root=d.documentElement,t0=Date.now();
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function h(t,p,c){var e=d.createElement(t),k;for(k in p||{}){if(k==='class')e.className=p[k];else if(k==='text')e.textContent=p[k];else e.setAttribute(k,p[k])}(c||[]).forEach(function(x){e.appendChild(x)});return e}
var cur=ls('ng_theme');if(cur!=='dark'&&cur!=='light')cur=(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';
function apply(){root.setAttribute('data-theme',cur);bt.textContent=cur==='dark'?'Tema claro':'Tema escuro'}
var bar=h('div',{class:'ng-bar',role:'toolbar','aria-label':'Ferramentas'}),pan=h('div',{class:'ng-pan',role:'dialog','aria-label':'Painel',hidden:''});
var bt=h('button',{type:'button',class:'ng-b'}),ba=h('button',{type:'button',class:'ng-b',hidden:''}),bf=h('button',{type:'button',class:'ng-b',text:'Feedback'});
apply();
bt.addEventListener('click',function(){cur=cur==='dark'?'light':'dark';ls('ng_theme',cur);apply()});
function close(){pan.hidden=true}
function open(title,body){var x=h('button',{type:'button',class:'ng-x','aria-label':'Fechar',text:'×'});x.addEventListener('click',close);pan.textContent='';pan.appendChild(h('div',{class:'ng-ph'},[h('b',{text:title}),x]));pan.appendChild(body);pan.hidden=false}
d.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var av=[],seen=[];try{seen=JSON.parse(ls('ng_av')||'[]')}catch(e){}
var ban=h('div',{class:'ng-ban',role:'status',hidden:''});
function unread(){return av.filter(function(a){return seen.indexOf(a.id)<0})}
function save(){ls('ng_av',JSON.stringify(seen.slice(-100)))}
function badge(){var n=unread().length;ba.textContent=n?'Avisos ('+n+')':'Avisos';ba.hidden=!av.length}
function banner(){var u=unread()[0];if(!u){ban.hidden=true;return}var x=h('button',{type:'button',class:'ng-x','aria-label':'Dispensar aviso',text:'×'});x.addEventListener('click',function(){seen.push(u.id);save();badge();banner()});ban.textContent='';ban.appendChild(h('span',{},[h('b',{text:u.titulo+': '}),d.createTextNode(u.texto)]));ban.appendChild(x);ban.hidden=false}
ba.addEventListener('click',function(){var w=h('div');av.forEach(function(a){var dt=String(a.criadoEm||'').slice(0,10).split('-').reverse().join('/');w.appendChild(h('div',{class:'ng-it ng-'+String(a.tipo).replace(/[^a-z]/g,'')},[h('b',{text:a.titulo}),h('p',{text:a.texto}),h('small',{text:dt})]))});open('Avisos',w);av.forEach(function(a){if(seen.indexOf(a.id)<0)seen.push(a.id)});save();badge();banner()});
function lab(t,id){return h('label',{for:id,text:t})}
bf.addEventListener('click',function(){
var tipo=h('select',{id:'fb-t'},[['sugestao','Sugestão'],['erro','Erro ou cálculo errado'],['duvida','Dúvida'],['elogio','Elogio']].map(function(o){return h('option',{value:o[0],text:o[1]})}));
var msg=h('textarea',{id:'fb-m',maxlength:'1000',rows:'5',placeholder:'Conte o que aconteceu ou o que você gostaria de ver.'});
var em=h('input',{type:'email',id:'fb-e',maxlength:'254',autocomplete:'email',placeholder:'Seu e-mail, se quiser resposta'});
var hp=h('input',{type:'text',tabindex:'-1',autocomplete:'off',class:'hp','aria-hidden':'true'});
var st=h('p',{class:'msg',role:'status','aria-live':'polite'}),sb=h('button',{type:'submit',class:'btn',text:'Enviar feedback'});
var f=h('form',{novalidate:''},[lab('Tipo','fb-t'),tipo,lab('Mensagem','fb-m'),msg,lab('E-mail (opcional)','fb-e'),em,hp,sb,st]);
f.addEventListener('submit',function(e){e.preventDefault();var m=msg.value.trim();
if(m.length<5){st.textContent='Escreva pelo menos algumas palavras.';st.className='msg err';return}
sb.disabled=true;st.textContent='Enviando…';st.className='msg';
fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo:tipo.value,mensagem:m,email:em.value.trim(),site:hp.value,t:Date.now()-t0,origem:location.pathname})}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){if(!x.ok||!x.j.ok)throw new Error(x.j&&x.j.message||'Falha');f.textContent='';f.appendChild(h('p',{text:'Obrigado! Recebemos o seu feedback.'}))}).catch(function(er){sb.disabled=false;st.textContent=er.message||'Não foi possível enviar.';st.className='msg err'})});
open('Feedback',f);msg.focus()});
bar.appendChild(ba);bar.appendChild(bf);bar.appendChild(bt);d.body.appendChild(bar);d.body.appendChild(pan);d.body.insertBefore(ban,d.body.firstChild);
var ad=h('aside',{class:'ng-ad','aria-label':'Divulgação'},[h('p',{class:'ng-k',text:'Complemento · do mesmo criador'}),h('h2',{text:'Já preencheu a nota? Confira se ela está correta.'}),h('p',{text:'O Auditor Fiscal confere NF-e e NFS-e no IBS e na CBS e gera um laudo com a fonte de cada apontamento. Tem teste grátis.'}),h('a',{class:'btn',href:'https://www.auditorfiscal.app.br/?utm_source=nota-guiada&utm_medium=banner&utm_campaign=rodape',target:'_blank',rel:'noopener',text:'Conhecer o Auditor Fiscal'})]);
var ft=d.querySelector('footer');if(ft)ft.parentNode.insertBefore(ad,ft);else(d.querySelector('main')||d.body).appendChild(ad);
fetch('/api/avisos',{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():{avisos:[]}}).then(function(j){av=Array.isArray(j.avisos)?j.avisos:[];badge();banner()}).catch(function(){});
})();
