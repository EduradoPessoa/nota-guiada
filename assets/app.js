(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  var r2=function(x){return Math.round((x+Number.EPSILON)*100)/100};
  var brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  var money=function(x){return brl.format(x)};
  var mon=function(x){return x.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var pctn=function(x){return mon(x*100)};
  var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

  /* ---------- catálogo de serviços ---------- */
  var OPS={'100301':'100301 · endereço do tomador','050101':'050101 · estabelecimento do prestador','050102':'050102 · local da prestação'};
  function S(id,label,ctn,ctnName,nbs,nbsName,def,fr,o){
    o=o||{};
    return {id:id,label:label,ctn:ctn,ctnTxt:ctn.slice(0,2)+'.'+ctn.slice(2,4)+'.'+ctn.slice(4),ctnName:ctnName,nbs:nbs,nbsName:nbsName,def:def,fr:fr,
      ops:o.ops||['100301'],red:o.red||0,cc:o.red?'200052':'000001',cst:o.red?'200':'000'};
  }
  var RED={red:0.3};
  var GROUPS=[
    {g:'Tecnologia da informação',items:[
      S('dev','Desenvolvimento de sistema sob encomenda','010101','Análise e desenvolvimento de sistemas','1.1502.20.00','Aplicativos e programas personalizados (customizados)','sistema ERP',function(s){return 'Desenvolvimento de funcionalidades customizadas em '+s+', sob encomenda'}),
      S('prog','Programação e customização','010201','Programação','1.1502.20.00','Aplicativos e programas personalizados (customizados)','sistema ERP',function(s){return 'Programação e customização de rotinas, relatórios e integrações em '+s}),
      S('integ','Integração de sistemas','010101','Análise e desenvolvimento de sistemas','1.1502.50.00','Integração de sistemas em TI','sistema ERP',function(s){return 'Desenvolvimento de integração entre '+s+' e aplicações de terceiros'}),
      S('erp','Consultoria em sistemas ERP','010601','Assessoria e consultoria em informática','1.1501.10.00','Consultoria em tecnologia da informação (TI)','sistema ERP',function(s){return 'Consultoria em '+s+', com análise de requisitos e orientação técnica'}),
      S('suporte','Suporte técnico em informática','010701','Suporte técnico em informática','1.1501.30.00','Suporte técnico em TI','sistema ERP',function(s){return 'Suporte técnico em '+s+', com atendimento de chamados e resolução de incidentes'},{ops:['100301','050101','050102']}),
      S('manut','Manutenção e atualização de sistemas','010701','Suporte técnico em informática','1.1508.00.00','Manutenção e reparação de programas de computador','sistema ERP',function(s){return 'Manutenção corretiva e evolutiva de '+s}),
      S('saas','Hospedagem de aplicações (SaaS)','010301','Hospedagem de dados, aplicativos e sistemas de informação','1.1506.21.00','Hospedagem e processamento de dados','aplicação',function(s){return 'Hospedagem e disponibilização da '+s+' em ambiente de nuvem'}),
      S('sites','Criação e manutenção de sites','010801','Páginas eletrônicas','1.1502.30.00','Desenvolvimento de páginas eletrônicas (sites)','site institucional',function(s){return 'Criação e manutenção do '+s}),
      S('apps','Desenvolvimento de aplicativos e jogos','010401','Elaboração de programas de computadores, inclusive jogos','1.1502.20.00','Aplicativos e programas personalizados (customizados)','aplicativo',function(s){return 'Desenvolvimento do '+s}),
      S('comp','Manutenção de computadores e equipamentos','140101','Conserto e manutenção de máquinas e equipamentos','1.2001.20.00','Manutenção e reparação de equipamentos de informática','equipamentos',function(s){return 'Manutenção e conserto de '+s},{ops:['050101','050102']})
    ]},
    {g:'Consultoria, marketing e treinamento',items:[
      S('gestao','Consultoria em gestão empresarial','170101','Assessoria ou consultoria','1.1401.19.00','Consultoria em gestão empresarial','processos da empresa',function(s){return 'Consultoria em gestão empresarial, com foco em '+s}),
      S('mkt','Consultoria em marketing','170101','Assessoria ou consultoria','1.1401.14.00','Consultoria em marketing','marketing e vendas',function(s){return 'Consultoria em marketing, com foco em '+s}),
      S('pub','Publicidade e propaganda','170601','Propaganda e publicidade','1.1406.11.00','Serviços de publicidade e propaganda','campanha',function(s){return 'Planejamento e criação de '+s}),
      S('design','Design gráfico e editoração','130501','Composição gráfica e congêneres','1.2101.10.00','Design gráfico e editoração','peças gráficas',function(s){return 'Criação e diagramação de '+s}),
      S('treina','Treinamentos e cursos online','080201','Instrução e treinamento','1.2205.19.00','Treinamento e instrução','treinamento',function(s){return 'Ministração de '+s})
    ]},
    {g:'Profissões regulamentadas',items:[
      S('adv','Advocacia','171401','Advocacia','1.1301.20.00','Serviços jurídicos','assessoria jurídica',function(s){return 'Serviços advocatícios de '+s},RED),
      S('cont','Contabilidade','171901','Contabilidade','1.1302.21.00','Serviços de contabilidade','escrituração e obrigações acessórias',function(s){return 'Serviços contábeis de '+s},RED),
      S('econ','Consultoria econômica e financeira','172001','Consultoria econômica ou financeira','1.1401.12.00','Consultoria econômica e financeira','análise financeira',function(s){return 'Consultoria econômica e financeira, com foco em '+s},RED),
      S('eng','Engenharia (consultoria e projetos)','070101','Engenharia','1.1403.10.00','Serviços de engenharia','projeto técnico',function(s){return 'Serviços de engenharia: '+s},RED),
      S('arq','Arquitetura','070101','Arquitetura','1.1402.11.00','Serviços de arquitetura','projeto arquitetônico',function(s){return 'Serviços de arquitetura: '+s},RED)
    ]}
  ];
  var SERV={}, i0, j0;
  for(i0=0;i0<GROUPS.length;i0++) for(j0=0;j0<GROUPS[i0].items.length;j0++) SERV[GROUPS[i0].items[j0].id]=GROUPS[i0].items[j0];

  function tagText(f){return f.red?'Redução de 30%':'Tributação integral'}
  function buildSelect(){
    var sel=$('servico'), h='', i, j, g, it;
    for(i=0;i<GROUPS.length;i++){
      g=GROUPS[i]; h+='<optgroup label="'+g.g+'">';
      for(j=0;j<g.items.length;j++){ it=g.items[j]; h+='<option value="'+it.id+'">'+it.label+' · '+tagText(it)+'</option>'; }
      h+='</optgroup>';
    }
    sel.innerHTML=h;
  }

  function num(s){
    s=String(s).replace(/[R$\s]/g,'');
    if(!s) return 0;
    if(s.indexOf(',')>-1){s=s.replace(/\./g,'').replace(',','.')}
    else if(!/^\d+\.\d{1,2}$/.test(s)){s=s.replace(/\./g,'')}
    var n=parseFloat(s);
    return isFinite(n)&&n>=0?n:0;
  }

  /* ---------- ano da nota: 2026 (ano-teste) x 2027 em diante ---------- */
  function year(){
    var v=$('comp').value, y=/^\d{4}-\d{2}$/.test(v)?parseInt(v.slice(0,4),10):2026;
    return y;
  }
  var DEF={y26:{cbs:'0,90',ibsuf:'0,10',ibsmun:'0,00'},y27:{cbs:'10,40',ibsuf:'0,05',ibsmun:'0,05'}};
  var lastRegime=null;

  function cfg(){
    var y=year(), p27=y>=2027, f=SERV[$('servico').value];
    var simples=document.querySelector('input[name=regime]:checked').value==='simples';
    var hib=simples&&$('hib').value==='hibrido';
    return {
      y:y, p27:p27, red:f.red, simples:simples, hib:hib, das:num($('das').value)/100,
      porFora:p27&&(!simples||hib),
      desc:num($('desc').value), iss:num($('aliss').value)/100,
      pis:(p27||simples)?0:num($('pis').value)/100, cofins:(p27||simples)?0:num($('cofins').value)/100, csll:num($('csll').value)/100,
      irrfp:num($('irrfp').value)/100,
      cbs:num($('cbs').value)/100*(1-f.red), ibsuf:num($('ibsuf').value)/100*(1-f.red), ibsmun:num($('ibsmun').value)/100*(1-f.red),
      cbsN:num($('cbs').value)/100, ibsufN:num($('ibsuf').value)/100, ibsmunN:num($('ibsmun').value)/100,
      min:num($('min').value), issRet:$('issret').checked, doIrrf:!simples&&$('irrf').checked, doPcc:!simples&&$('pcc').checked
    };
  }

  function calc(v,c){
    var base=r2(Math.max(v-c.desc,0));
    var iss=r2(base*c.iss);
    var pis=r2(base*c.pis), cof=r2(base*c.cofins);
    var bc=r2(Math.max(base-iss-pis-cof,0));
    var cbs=r2(bc*c.cbs), ibsuf=r2(bc*c.ibsuf), ibsmun=r2(bc*c.ibsmun), ibs=r2(ibsuf+ibsmun);
    var irrf=c.doIrrf?r2(base*c.irrfp):0;
    if(irrf<=c.min) irrf=0;
    var rp=0,rc=0,rl=0;
    if(c.doPcc){
      if(c.p27){ rl=r2(base*c.csll); if(rl<=c.min) rl=0; }
      else{
        rp=r2(base*c.pis); rc=r2(base*c.cofins); rl=r2(base*c.csll);
        if(r2(rp+rc+rl)<=c.min){rp=0;rc=0;rl=0}
      }
    }
    var issRet=c.issRet?iss:0;
    var liq=r2(base-irrf-rp-rc-rl-issRet);
    var comp=r2(cbs+ibs);
    var pcDev=r2(pis+cof);
    var tot=c.porFora?r2(liq+comp):liq;
    var das=r2(base*c.das);
    return {v:v,base:base,iss:iss,pis:pis,cof:cof,bc:bc,cbs:cbs,ibs:ibs,ibsuf:ibsuf,ibsmun:ibsmun,irrf:irrf,rp:rp,rc:rc,rl:rl,issRet:issRet,liq:liq,comp:comp,pcDev:pcDev,pcRec:r2(Math.max(pcDev-comp,0)),tot:tot,das:das};
  }

  function gross(liq,c){
    var lo=0,hi=liq*3+c.desc+100,i,mid;
    for(i=0;i<80;i++){mid=(lo+hi)/2; if(calc(mid,c).liq<liq) lo=mid; else hi=mid}
    return r2(hi);
  }

  /* ---------- roteiro: passos e campos do Emissor Nacional ---------- */
  var STEPS=[
    {n:1,t:'Pessoas',rows:[
      ['emite','Como você emite esta NFS-e','p','Escolha a opção de prestador.'],
      ['regime','Regime tributário do prestador','p','Costuma vir do cadastro do contribuinte. Confira se está correto.'],
      ['tdoc','Tomador · CPF/CNPJ','p',''],
      ['tnome','Tomador · nome ou razão social','p',''],
      ['tloc','Tomador · município e UF','p','O endereço completo do tomador é obrigatório (CEP, logradouro, número, bairro). Ele define o local de incidência do IBS e da CBS.']
    ]},
    {n:2,t:'Serviço',rows:[
      ['slocal','Local da prestação (incidência do ISSQN)','p','Regra geral do ISS para esses itens: município do prestador. Confirme na lei do seu município.'],
      ['ctn','Código de tributação nacional','p','Procure pelo código ou pelo nome do serviço.'],
      ['nbs','NBS','p','Obrigatório com o bloco IBS/CBS.'],
      ['desc','Descrição do serviço','p','area']
    ]},
    {n:3,t:'Valores',rows:[
      ['vserv','Valor do serviço','p',''],
      ['vdesc','Desconto incondicional','p',''],
      ['isstrib','ISSQN · tributação','p','O nome da opção pode variar na tela.'],
      ['issali','ISSQN · alíquota (%)','p','O emissor pode trazer a alíquota da parametrização do município.'],
      ['issret','ISSQN · retenção','p',''],
      ['issval','ISSQN · valor','c',''],
      ['rirrf','IRRF retido','p',''],
      ['rcsll','CSLL retida','p',''],
      ['rpis','PIS retido','p','Zero a partir de 2027: o PIS deixa de existir.'],
      ['rcofins','Cofins retida','p','Zero a partir de 2027: a Cofins deixa de existir.'],
      ['cindop','IBS/CBS · indicador da operação','p','O emissor costuma sugerir pela NBS.'],
      ['cst','IBS/CBS · CST','p',''],
      ['cclass','IBS/CBS · classificação tributária','p',''],
      ['bc','IBS/CBS · base de cálculo','c',''],
      ['cbs','CBS federal · valor','c',''],
      ['ibsuf','IBS estadual · valor','c',''],
      ['ibsmun','IBS municipal · valor','c',''],
      ['vtot','Valor total da NFS-e','c','Até 2026 é igual ao valor líquido. De 2027 em diante soma IBS e CBS, cobrados por fora.']
    ]}
  ];

  var manual=false;
  function SIMPLES(){ return document.querySelector('input[name=regime]:checked').value==='simples'; }
  function build(){
    var root=$('roteiro'), html='', i, j, s, r;
    for(i=0;i<STEPS.length;i++){
      s=STEPS[i];
      html+='<section class="card step" aria-labelledby="st'+s.n+'"><header><span class="num">'+s.n+'</span><h2 id="st'+s.n+'">Passo '+s.n+' · '+s.t+'</h2></header><div class="body">';
      for(j=0;j<s.rows.length;j++){
        r=s.rows[j];
        var isArea=r[3]==='area';
        html+='<div class="f'+(isArea?' area':'')+'"><div class="lab"><span>'+r[1]+'</span><span class="badge'+(r[2]==='c'?' c':'')+'">'+(r[2]==='c'?'Conferir':'Preencher')+'</span></div>';
        if(isArea){
          html+='<div class="val"><textarea id="descricao" aria-label="Descrição do serviço"></textarea></div>'+
                '<div class="hint"><span class="cnt" id="cnt"></span> · <button type="button" class="link" id="regen">Gerar de novo</button> · <button type="button" class="cp" data-id="desc">Copiar</button></div>';
        } else {
          html+='<div class="val" id="v-'+r[0]+'"></div><button type="button" class="cp" data-id="'+r[0]+'">Copiar</button>';
          if(r[3]) html+='<div class="hint">'+r[3]+'</div>';
        }
        html+='</div>';
      }
      html+='</div></section>';
    }
    html+='<section class="card step" aria-labelledby="st4"><header><span class="num">4</span><h2 id="st4">Passo 4 · Emitir NFS-e</h2></header><div class="body">'+
      '<div class="hero"><div class="t">Valor líquido esperado</div><div class="v" id="hero-v"></div><div class="s" id="hero-s"></div></div>'+
      '<div class="check">'+
      '<label class="chk"><input type="checkbox"><span>Endereço do tomador completo.</span></label>'+
      '<label class="chk"><input type="checkbox"><span>NBS, indicador da operação e classificação tributária conferem com o serviço.</span></label>'+
      '<label class="chk"><input type="checkbox"><span>ISS, IBS e CBS calculados pelo emissor batem com os valores acima.</span></label>'+
      '<label class="chk"><input type="checkbox"><span>Retenções iguais ao combinado com o cliente.</span></label>'+
      '<label class="chk"><input type="checkbox"><span>Descrição revisada, sem dados sigilosos do cliente.</span></label></div>'+
      '<details><summary>Memória de cálculo</summary><table><tbody id="t-calc"></tbody></table></details>'+
      '<p class="p0"><button type="button" class="btn" id="copiar">Copiar roteiro completo</button><span class="ok" id="ok" role="status"></span></p>'+
      '</div></section>'+
      '<div class="note" id="notas"></div>';
    root.innerHTML=html;
  }

  var ROWIDS=[];
  function collectRows(){ for(var i=0;i<STEPS.length;i++) for(var j=0;j<STEPS[i].rows.length;j++) ROWIDS.push([STEPS[i].t,STEPS[i].rows[j][0],STEPS[i].rows[j][1]]); }

  function setv(id,disp,copy){
    var el=$('v-'+id); if(!el) return;
    el.textContent=disp; el.setAttribute('data-copy',copy===undefined?disp:copy);
  }

  function periodo(){
    var v=$('per').value; if(!/^\d{4}-\d{2}$/.test(v)) return '';
    return MESES[parseInt(v.slice(5),10)-1]+' de '+v.slice(0,4);
  }

  function gerarDescricao(){
    var f=SERV[$('servico').value], sis=$('sis').value.trim()||f.def;
    var t=f.fr(sis), ref=$('ref').value.trim(), per=periodo(), h=$('hrs').value.trim(), det=$('det').value.trim();
    if(ref) t+=', conforme '+ref;
    if(per) t+=', referente ao período de '+per;
    if(h) t+=', totalizando '+h+' horas';
    t+='.';
    if($('remoto').checked) t+=' Serviço prestado de forma remota.';
    if(SIMPLES()&&$('leg').checked) t+=' DOCUMENTO EMITIDO POR ME OU EPP OPTANTE PELO SIMPLES NACIONAL.';
    if(det){ t+=' '+det.charAt(0).toUpperCase()+det.slice(1); if(!/[.!?]$/.test(det)) t+='.'; }
    return t;
  }

  function count(){
    var n=$('descricao').value.length, el=$('cnt');
    el.textContent=n+' de 2.000 caracteres';
    el.className='cnt'+(n>2000?' over':'');
  }

  function crow(label,val,note,cls){
    return '<tr'+(cls==='tot'?' class="tot"':'')+'><td>'+label+(note?'<small>'+note+'</small>':'')+'</td><td class="n">'+val+'</td></tr>';
  }

  /* textos e campos que dependem do ano da nota */
  function applyRegime(c){
    var reg=c.p27?'y27':'y26';
    if(lastRegime!==reg){
      if(lastRegime!==null){ $('cbs').value=DEF[reg].cbs; $('ibsuf').value=DEF[reg].ibsuf; $('ibsmun').value=DEF[reg].ibsmun; }
      else if(c.p27){ $('cbs').value=DEF.y27.cbs; $('ibsuf').value=DEF.y27.ibsuf; $('ibsmun').value=DEF.y27.ibsmun; }
      lastRegime=reg;
      $('pis').disabled=c.p27; $('cofins').disabled=c.p27;
    }
    $('kicker').textContent=c.p27?'NFS-e padrão nacional · 2027 em diante':'NFS-e padrão nacional · ano-teste 2026';
    $('pcc-t').textContent=c.p27?'CSLL (1%)':'PIS, Cofins e CSLL (4,65%)';
    $('pcc-h').textContent=c.p27?'A retenção de PIS e Cofins acabou. Fica só a CSLL de 1%.':'Retenção das contribuições federais pelo tomador.';
    $('l-cbs').textContent='CBS federal '+(c.p27?'(%)':'2026 (%)');
    $('l-ibsuf').textContent='IBS estadual '+(c.p27?'(%)':'2026 (%)');
    $('l-ibsmun').textContent='IBS municipal '+(c.p27?'(%)':'2026 (%)');
    $('h-aliq').textContent=c.p27?
      'Em 2027 a CBS de referência é 10,5%, e a alíquota efetiva fica em 10,4% (a CBS cai 0,1 ponto para compensar o IBS). O IBS é 0,05% estadual e 0,05% municipal. PIS e Cofins deixam de existir.':
      'Em 2026 o IBS de teste é todo estadual (0,10%) e a CBS é 0,90%. Em 2027 as alíquotas mudam: troque o mês de emissão acima e a página ajusta.';
    $('ret').hidden=c.simples; $('hib-f').hidden=!(c.simples&&c.p27); $('das-f').hidden=!c.simples; $('leg-f').hidden=!c.simples;
    $('pis').closest('.field').hidden=c.simples; $('cofins').closest('.field').hidden=c.simples; $('csll').closest('.field').hidden=c.simples; $('irrfp').closest('.field').hidden=c.simples;
    var al=$('alerta-ano');
    if(c.simples&&!c.p27){ al.hidden=false; al.textContent='No Simples Nacional, o preenchimento de IBS e CBS na NFS-e começa em 2027 para quem se enquadra na regra. Em 2026 os campos abaixo são só para conferência.'; }
    else if(c.y>=2028){ al.hidden=false; al.textContent=c.y>=2029?
      'Para notas de 2029 em diante o ISS começa a cair e o IBS sobe por etapas. Esta página não traz essas alíquotas: ajuste manualmente em "Alíquotas e limites" conforme a lei vigente.':
      'A CBS é recalculada pelo Senado todos os anos. O valor de 10,4% é o de 2027; confira a alíquota de 2028 e ajuste em "Alíquotas e limites".'; }
    else al.hidden=true;
  }

  function renderTag(f){
    var t=$('tag');
    t.className='tag '+(f.red?'red':'ok');
    t.innerHTML=f.red?
      '<b>Redução de 30%</b><span>nas alíquotas de IBS e CBS (CST 200 · classificação 200052). Vale para serviços de profissões regulamentadas, conforme a LC 214. Confirme seu enquadramento.</span>':
      '<b>Tributação integral</b><span>(CST 000 · classificação 000001). Sem redução de alíquota.</span>';
    var ops=$('indop'), cur=ops.value, h='', i;
    for(i=0;i<f.ops.length;i++) h+='<option value="'+f.ops[i]+'">'+OPS[f.ops[i]]+'</option>';
    ops.innerHTML=h;
    if(f.ops.indexOf(cur)>-1) ops.value=cur;
    $('indop-f').hidden=f.ops.length<2;
  }

  var lastServ=null;
  function render(){
    var c0=cfg();
    applyRegime(c0);
    var c=cfg(), modo=document.querySelector('input[name=modo]:checked').value;
    var f=SERV[$('servico').value];
    if(lastServ!==f.id){ renderTag(f); lastServ=f.id; }
    var entrada=num($('valor').value), r;
    $('lbl-valor').textContent=modo==='bruto'?'Valor bruto do serviço (R$)':'Valor líquido desejado (R$)';
    r=modo==='bruto'?calc(entrada,c):calc(gross(entrada,c),c);

    setv('emite','Prestador/Fornecedor');
    setv('regime',c.simples?'Simples Nacional · ME/EPP':'Regime regular (lucro presumido)');
    setv('tdoc',$('tdoc').value.trim()||'—');
    setv('tnome',$('tnome').value.trim()||'—');
    setv('tloc',$('tloc').value.trim()||'—');
    setv('slocal',$('munp').value.trim()||'—');
    setv('ctn',f.ctnTxt+' · '+f.ctnName,f.ctn);
    setv('nbs',f.nbs+' · '+f.nbsName,f.nbs);
    if(!manual) $('descricao').value=gerarDescricao();
    count();

    setv('vserv',mon(r.v));
    setv('vdesc',mon(Math.min(c.desc,r.v)));
    setv('isstrib','Operação tributável');
    setv('issali',pctn(c.iss));
    setv('issret',c.issRet?'Retido pelo tomador':'Não retido');
    setv('issval',mon(r.iss));
    setv('rirrf',mon(r.irrf));
    setv('rcsll',mon(r.rl));
    setv('rpis',mon(r.rp));
    setv('rcofins',mon(r.rc));
    setv('cindop',$('indop').value);
    setv('cst',f.cst);
    setv('cclass',f.cc);
    setv('bc',mon(r.bc));
    var dasMode=c.simples&&!c.hib;
    if(dasMode){
      setv('cbs','Calculado pelo emissor · recolhido no DAS','');
      setv('ibsuf','Calculado pelo emissor · recolhido no DAS','');
      setv('ibsmun','Calculado pelo emissor · recolhido no DAS','');
    } else {
      setv('cbs',mon(r.cbs)+' ('+pctn(c.cbs)+'%)',mon(r.cbs));
      setv('ibsuf',mon(r.ibsuf)+' ('+pctn(c.ibsuf)+'%)',mon(r.ibsuf));
      setv('ibsmun',mon(r.ibsmun)+' ('+pctn(c.ibsmun)+'%)',mon(r.ibsmun));
    }
    setv('vtot',mon(r.tot));

    $('hero-v').textContent=money(r.liq);
    $('hero-s').textContent='Valor bruto a emitir: '+money(r.v)+' · retenções: '+money(r.base-r.liq)+(c.porFora?' · total da nota com IBS e CBS: '+money(r.tot):'');

    var t='';
    t+=crow('Valor da nota',money(r.base),'Serviço menos desconto','tot');
    t+=crow('ISS ('+pctn(c.iss)+'%)',money(r.iss),c.issRet?'Retido pelo tomador':'Recolhido por você ao município');
    if(!c.p27&&!c.simples) t+=crow('PIS + Cofins devidos',money(r.pcDev),'Presumido, antes da compensação');
    t+=crow('Base de IBS e CBS',money(r.bc),(c.p27||c.simples)?'Nota − ISS':'Nota − ISS − PIS − Cofins');
    if(f.red) t+=crow('Redução de alíquota','30%','CBS e IBS com 70% da alíquota cheia');
    t+=crow('CBS ('+pctn(c.cbs)+'%)',money(r.cbs),'');
    t+=crow('IBS ('+pctn(c.ibsuf+c.ibsmun)+'%)',money(r.ibs),'Estadual '+money(r.ibsuf)+' · municipal '+money(r.ibsmun));
    if(dasMode||(c.simples&&!c.p27)){
      t+=crow('IBS e CBS (informativo)',money(r.comp),c.p27?'Recolhidos dentro do DAS, sem somar ao total da nota':'Só para conferência em 2026, sem somar ao total da nota');
    } else if(c.p27){
      t+=crow('CBS e IBS a recolher',money(r.comp),'Cobrados do tomador por fora. Descontam-se créditos de insumos.');
    } else {
      t+=crow('PIS e Cofins a recolher',money(r.pcRec),'Depois de compensar IBS e CBS');
    }
    if(c.simples) t+=crow('Retenções federais',money(0),'Optante pelo Simples não sofre retenção de IRRF, PIS, Cofins e CSLL');
    else t+=crow('Retenções federais',money(r.irrf+r.rp+r.rc+r.rl),c.p27?'IRRF e CSLL':'IRRF, PIS, Cofins e CSLL');
    t+=crow('Valor líquido',money(r.liq),'','tot');
    if(c.simples&&c.das>0) t+=crow('DAS estimado desta nota',money(r.das),'Alíquota efetiva informada · não vai para a NFS-e');
    if(c.porFora) t+=crow('Valor total da nota (vTotNF)',money(r.tot),'Líquido + CBS + IBS','tot');
    $('t-calc').innerHTML=t;

    var n='<b>Antes de emitir</b><ul>'+
      '<li>O Emissor Nacional calcula ISS, IBS e CBS sozinho. Use os valores marcados como conferir para checar se bateu.</li>'+
      (c.simples?'<li>No Simples Nacional o ISS, o PIS e a Cofins (depois a CBS e o IBS) vão no DAS. A nota não destaca retenção federal e a alíquota efetiva depende do seu anexo e da receita dos últimos 12 meses.</li>':'')+
      (c.porFora?
        '<li>De 2027 em diante a CBS é cobrada de verdade e vai por fora do preço do serviço, com crédito sobre insumos.'+(c.simples?' No Simples híbrido, CBS e IBS saem do DAS.':' No lucro presumido você apura pelo regime regular.')+'</li>'+
        '<li>A base de IBS e CBS exclui só o ISS (até 2032). Algumas prefeituras, como São Paulo, calculam a base a partir do valor final cobrado. Se o emissor divergir, vale o valor dele.</li>':
        (c.p27?'':'<li>Em 2026 o IBS e a CBS aparecem na nota e não somam ao valor cobrado'+(c.simples?'.':' e são compensados com o PIS e a Cofins devidos.')+'</li>'))+
      '<li>Os nomes dos campos podem variar um pouco entre o emissor nacional e o do seu município.</li>'+
      '<li>Sem INSS, porque desenvolvimento de software não é cessão de mão de obra.</li>'+
      '<li>Os códigos de serviço e NBS vêm de tabelas públicas. Se o emissor sugerir outro para o seu caso, confirme com o contador.</li>'+
      '<li>Confirme enquadramento e retenções com o seu contador.</li></ul>';
    $('notas').innerHTML=n;
  }

  function textOf(id){
    if(id==='desc') return $('descricao').value;
    var el=$('v-'+id); return el?el.getAttribute('data-copy'):'';
  }

  function copyText(txt,done){
    var fail=function(){done(false)};
    try{ navigator.clipboard.writeText(txt).then(function(){done(true)},fail); }catch(e){ fail(); }
  }

  /* ---------- acesso: cadastro gratuito (bloqueio leve, no navegador) ---------- */
  function hasAccess(){ try{ return localStorage.getItem('ng_ok')==='1'; }catch(e){ return false; } }
  function showTool(){ $('gate').hidden=true; $('tool').hidden=false; }
  window.__ngReveal=showTool;

  function setup(){
    buildSelect(); build(); collectRows();

    if(hasAccess()) showTool(); else { $('gate').hidden=false; $('tool').hidden=true; }

    $('roteiro').addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      if(b.id==='regen'){ manual=false; render(); return; }
      if(b.id==='copiar'){
        var lines=[],last='',i,row;
        for(i=0;i<ROWIDS.length;i++){
          row=ROWIDS[i];
          if(row[0]!==last){ lines.push(''); lines.push('PASSO · '+row[0].toUpperCase()); last=row[0]; }
          lines.push(row[2]+': '+textOf(row[1]));
        }
        lines.push('');lines.push('Valor líquido esperado: '+$('hero-v').textContent);
        copyText(lines.join('\n').replace(/^\n/,''),function(ok){ $('ok').textContent=ok?'Roteiro copiado.':'Não foi possível copiar. Selecione o texto manualmente.'; setTimeout(function(){$('ok').textContent=''},3000); });
        return;
      }
      if(b.classList.contains('cp')){
        var id=b.getAttribute('data-id'), old=b.textContent;
        copyText(textOf(id),function(ok){ b.textContent=ok?'Copiado':'Falhou'; setTimeout(function(){b.textContent=old},1500); });
      }
    });

    $('descricao').addEventListener('input',function(){ manual=true; count(); });

    var ids=['valor','servico','indop','comp','desc','aliss','irrf','pcc','issret','pis','cofins','csll','irrfp','cbs','ibsuf','ibsmun','min','munp','tnome','tdoc','tloc','sis','ref','per','hrs','det','remoto','hib','das','leg'];
    var i;
    for(i=0;i<ids.length;i++){ $(ids[i]).addEventListener('input',render); $(ids[i]).addEventListener('change',render); }
    var rs=document.querySelectorAll('input[name=modo],input[name=regime]');
    for(i=0;i<rs.length;i++) rs[i].addEventListener('change',render);
    render();
  }
  setup();
})();
