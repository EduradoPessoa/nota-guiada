(function(){
  'use strict';
  var t0=Date.now();
  var forms=document.querySelectorAll('form[data-lead]');
  function setOk(){ try{ localStorage.setItem('ng_ok','1'); }catch(e){} }
  Array.prototype.forEach.call(forms,function(f){
    var st=f.querySelector('[data-status]'), btn=f.querySelector('button[type=submit]');
    function msg(t,err){ st.textContent=t; st.className='msg'+(err?' err':''); }
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var d=new FormData(f);
      var nome=String(d.get('nome')||'').trim(), email=String(d.get('email')||'').trim();
      if(nome.length<2){ msg('Informe seu nome.',true); return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ msg('Confira o e-mail digitado.',true); return; }
      if(!d.get('perfil')){ msg('Escolha o que melhor descreve você.',true); return; }
      if(!f.querySelector('input[name=consent]').checked){ msg('Marque a concordância para continuar.',true); return; }
      btn.disabled=true; msg('Enviando…',false);
      fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        nome:nome,email:email,empresa:String(d.get('empresa')||'').trim(),perfil:String(d.get('perfil')),
        consent:true,site:String(d.get('site')||''),t:Date.now()-t0,origem:location.pathname
      })}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})}).then(function(x){
        if(!x.ok||!x.j.ok){ throw new Error(x.j&&x.j.message||'Não foi possível concluir o cadastro.'); }
        setOk();
        if(f.getAttribute('data-after')==='reveal' && window.__ngReveal){ window.__ngReveal(); window.scrollTo(0,0); }
        else { location.href='/app'; }
      }).catch(function(err){
        btn.disabled=false; msg(err.message||'Algo deu errado. Tente de novo.',true);
      });
    });
  });
var lk=document.createElement('link');lk.rel='stylesheet';lk.href='/assets/extra.css';document.head.appendChild(lk);
var sc=document.createElement('script');sc.src='/assets/extra.js';document.body.appendChild(sc);
})();
