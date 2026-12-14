(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var token='',built=false;
function hdr(){return {'Authorization':'Bearer '+token}}
function h(t,p,c){var e=document.createElement(t),k;for(k in p||{}){if(k==='class')e.className=p[k];else if(k==='text')e.textContent=p[k];else e.setAttribute(k,p[k])}(c||[]).forEach(function(x){e.appendChild(x)});return e}
function api(path,opt){opt=opt||{};opt.headers=Object.assign(hdr(),opt.headers||{});opt.cache='no-store';return fetch(path,opt).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.message||'Falha');return j})})}
function fmt(s){return String(s||'').slice(0,16).replace('T',' ')}
function lab(t,id){return h('label',{for:id,text:t})}
var avL,fbL,avSt;
function refresh(){
api('/api/avisos').then(function(j){avL.textContent='';if(!j.avisos.length)avL.appendChild(h('p',{text:'Nenhum aviso publicado.'}));j.avisos.forEach(function(a){
var b=h('button',{type:'button',class:'btn',text:'Excluir'});
b.addEventListener('click',function(){b.disabled=true;api('/api/avisos?id='+encodeURIComponent(a.id),{method:'DELETE'}).then(refresh).catch(function(e){avSt.textContent=e.message})});
avL.appendChild(h('div',{class:'card'},[h('b',{text:a.titulo+' ('+a.tipo+')'}),h('p',{text:a.texto}),h('small',{text:fmt(a.criadoEm)}),h('p',{},[b])]))})}).catch(function(e){avL.textContent=e.message});
api('/api/feedback').then(function(j){fbL.textContent='';if(!j.feedback.length)fbL.appendChild(h('p',{text:'Nenhum feedback ainda.'}));j.feedback.forEach(function(f){
fbL.appendChild(h('div',{class:'card'},[h('b',{text:f.tipo+(f.email?' · '+f.email:'')}),h('p',{text:f.mensagem}),h('small',{text:fmt(f.criadoEm)+' · '+(f.origem||'')})]))})}).catch(function(e){fbL.textContent=e.message});
}
function build(){
if(built){refresh();return}built=true;
var main=document.querySelector('main');
var ti=h('input',{type:'text',id:'av-t',maxlength:'80'}),tx=h('textarea',{id:'av-x',maxlength:'600',rows:'4'});
var tp=h('select',{id:'av-p'},[['info','Informação'],['novidade','Novidade'],['importante','Importante']].map(function(o){return h('option',{value:o[0],text:o[1]})}));
var sb=h('button',{type:'submit',class:'btn',text:'Publicar aviso'});avSt=h('p',{class:'msg',role:'status'});
var f=h('form',{novalidate:''},[lab('Título','av-t'),ti,lab('Texto','av-x'),tx,lab('Tipo','av-p'),tp,sb,avSt]);
f.addEventListener('submit',function(e){e.preventDefault();sb.disabled=true;avSt.textContent='Publicando…';
api('/api/avisos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({titulo:ti.value,texto:tx.value,tipo:tp.value})}).then(function(){ti.value='';tx.value='';avSt.textContent='Aviso publicado. Os usuários veem em até 1 minuto.';sb.disabled=false;refresh()}).catch(function(er){avSt.textContent=er.message;sb.disabled=false})});
avL=h('div');fbL=h('div');
main.appendChild(h('section',{class:'card'},[h('h2',{text:'Avisos aos usuários'}),f,avL]));
main.appendChild(h('section',{class:'card'},[h('h2',{text:'Feedback recebido'}),fbL]));
refresh();
}
$('f').addEventListener('submit',function(e){
e.preventDefault();token=$('tk').value.trim();$('st').textContent='Carregando…';$('st').className='msg';
fetch('/api/leads',{headers:hdr(),cache:'no-store'}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})}).then(function(x){
if(!x.ok)throw new Error(x.j.message||'Falha');
var tb=$('rows');tb.textContent='';
x.j.leads.forEach(function(l){
var tr=document.createElement('tr');
[l.atualizadoEm?l.atualizadoEm.slice(0,16).replace('T',' '):'',l.nome,l.email,l.empresa,l.perfil].forEach(function(v){
var td=document.createElement('td');td.textContent=v||'';tr.appendChild(td);
});
tb.appendChild(tr);
});
$('tot').textContent=x.j.total+' cadastro(s)';$('res').hidden=false;$('st').textContent='';
build();
}).catch(function(err){$('res').hidden=true;$('st').textContent=err.message;$('st').className='msg err'});
});
$('csv').addEventListener('click',function(){
fetch('/api/leads?format=csv',{headers:hdr(),cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Falha');return r.blob()}).then(function(b){
var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='leads-nota-guiada.csv';document.body.appendChild(a);a.click();a.remove();
}).catch(function(){$('st').textContent='Não foi possível baixar.';$('st').className='msg err'});
});
})();
