/* Shared apparatus and acquisition lifecycle for the ten authored experiments. */
(function(){
 const K=window.TPKit={};
 K.fr=(v,d=2)=>Number(v).toFixed(d).replace('.',',');
 K.noise=(c,res)=>Math.round((Math.random()-.5)*res*0.8/res*10)/10*res;
 K.read=(v,res)=>Math.round(v/res)*res;
 K.group=(c,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);c.scene.add(g);return g;};
 K.device=(c,key,label,x,z,color=0x253e4c)=>{
  const H=c.H,g=K.group(c,x,H.TY,z),body=H.rbox(.30,.16,.16,.014,H.plastic(color));body.position.y=.08;g.add(body);
  const face=H.box(.275,.13,.004,H.plastic(0x101c29),0,.08,.083);g.add(face);
  const scr=H.screen(.21,.075,630,225,(a,w,h,text)=>H.lcd(a,w,h,[{t:text,size:.42,y:.48,align:'center'}]));scr.mesh.position.set(-.015,.092,.087);g.add(scr.mesh);
  const title=H.text(label.toUpperCase(),.25,.019,{size:.65,color:'#c9e7ed'});title.position.set(0,.145,.087);g.add(title);
  const knob=H.knob(.014,.012,H.plastic(0x19b9a7));knob.position.set(.11,.04,.092);g.add(knob);
  const led=H.sphere(.005,H.basic(0x56e2aa),-.10,.035,.087);g.add(led);
  c.reg(key,g,label,[0,.21,0]);scr.redraw('PRÊT');return {g,scr,knob};
 };
 K.screen=(dev,text)=>{if(dev&&dev.scr.last!==text){dev.scr.last=text;dev.scr.redraw(text);}};
 K.label=(c,key,g,text,off=[0,.15,0])=>c.reg(key,g,text,off);
 K.wire=(c,points,color=0xe04444)=>{const w=c.H.tube(points,.004,c.H.plastic(color));c.scene.add(w);return w;};
 K.ruler=(c,x,y,z,length=1,vertical=false)=>{
  const H=c.H,t=H.tex(1200,100,(g,w,h)=>{g.fillStyle='#eee5c8';g.fillRect(0,0,w,h);g.fillStyle='#293b43';g.strokeStyle='#293b43';g.font='bold 25px Arial';for(let i=0;i<=100;i++){let a=i*w/100;g.beginPath();g.moveTo(a,0);g.lineTo(a,i%10===0?55:i%5===0?35:20);g.stroke();if(i%10===0&&i<100)g.fillText(String(Math.round(i*length)),a+4,85);}});
  const mesh=H.mesh(new THREE.PlaneGeometry(length,.065),H.std(0xffffff,{map:t}),x,y,z);if(vertical)mesh.rotation.z=Math.PI/2;c.scene.add(mesh);return mesh;
 };
 K.vessel=(c,x,z,r=.07,height=.22,color=0x62c8d5)=>{
  const H=c.H,g=K.group(c,x,H.TY,z);g.add(H.cyl(r,r,height,H.glass(0xe4f6ff,.23),0,height/2,0,48,true));g.add(H.cyl(r,r,.005,H.glass(0xe4f6ff,.4),0,.003,0));
  const liquid=H.cyl(r*.95,r*.95,height*.65,H.std(color,{transparent:true,opacity:.48,roughness:.1}),0,height*.325+.006,0);g.add(liquid);
  const lip=H.mesh(new THREE.TorusGeometry(r,.002,8,48),H.glass(0xffffff,.65),0,height,0);lip.rotation.x=Math.PI/2;g.add(lip);
  for(let i=1;i<5;i++)g.add(H.box(.025,.002,.001,H.basic(0x334155),0,height*i/5,r+.001));return {g,liquid};
 };
 K.stand=(c,x,z,height=1)=>{const H=c.H,g=K.group(c,x,H.TY,z);g.add(H.box(.28,.035,.2,H.plastic(0x263b48),0,.017,0));g.add(H.cyl(.009,.009,height,H.metal(0xbac8cd),0,height/2,0));g.add(H.box(.35,.02,.02,H.metal(0xbac8cd),.12,height-.05,0));return g;};
 K.fit=(rows,x,y)=>Plot.linreg(rows.map(r=>[r[x],r[y]]));
 K.result=(rows,p,{x,y,xLabel,yLabel,value,label,unit='',digits=3,tol=.04,derive,extra=[],note=''})=>{
  const fit=K.fit(rows,x,y),data=fit?derive(fit):null;
  return {plot:{xLabel,yLabel,zeroX:true,zeroY:true,legendLeft:true,series:[{name:'Mesures',points:rows.map(r=>[r[x],r[y]])}],lines:fit?[{a:fit.a,b:fit.b,label:'Régression linéaire'}]:[]},computed:(fit?[{label:'Pente',value:fit.a,digits:6},{label:'Ordonnée à l’origine',value:fit.b,digits:6},{label:'Coefficient r²',value:fit.r2,digits:5}]:[]).concat(extra),expected:{label,value,unit,digits,tol,data},note};
 };
 K.define=function(s){
  const tp={...s,camera:s.camera||{pos:[1.55,1.85,2.0],target:[0,1.25,0]},
   controls:s.controls.map(o=>({...o,disabled:c=>c.state.running})),
   actions:[{id:'arm',label:s.armLabel||'Armer le montage',cls:'btn-primary',disabled:c=>c.state.running},{id:'reset',label:'Remettre à zéro',cls:'btn-ghost',disabled:c=>c.state.running},{id:'run',label:c=>c.state.running?'Acquisition en cours…':(s.runLabel||'Lancer la mesure'),cls:'btn-accent full',disabled:c=>c.state.running||!c.state.armed||!c.state.zero}],
   build(c){Object.assign(c.state,{armed:false,zero:false,running:false,elapsed:0,phase:0,completed:false});s.setup(c);},
   onControl(c,id){c.state.touched=true;c.state.completed=false;c.state.zero=false;c.state.armed=false;c.state.phase=0;s.change?.(c,id);s.animate?.(c,0);},
   onAction(c,id){const st=c.state;if(st.running)return;
    if(id==='arm'){st.armed=true;st.everArmed=true;st.zero=false;st.phase=0;st.completed=false;s.animate?.(c,0);}
    if(id==='reset'){if(!st.armed)return c.toast('Préparez le montage avant la remise à zéro.','warn');st.zero=true;st.everReset=true;st.completed=false;st.phase=0;}
    if(id==='run'){if(!st.armed||!st.zero)return c.toast('Armez le montage puis remettez le compteur à zéro.','warn');const err=s.canRun?.(c);if(err)return c.toast(err,'warn');st.measure=s.calculate(c);st.elapsed=0;st.running=true;st.completed=false;st.recorded=false;st.everRun=true;st.ctrlAtRun={...c.ctrl};}
   },
   update(c,dt){const st=c.state;if(st.running){st.elapsed+=dt*(s.speed||1);st.phase=Math.min(1,st.elapsed/(st.measure.duration||1));if(st.phase>=1){st.running=false;st.completed=true;st.everMeasured=true;st.armed=false;st.zero=false;c.toast('Acquisition terminée. Enregistrez la mesure.','success',2000);}}
    s.animate?.(c,st.phase);const val=st.measure?.row?.[s.displayKey];K.screen(st.meter,st.running?K.fr(st.elapsed,2)+' s':st.completed&&val!=null?K.fr(val,s.displayDigits??3)+' '+(s.displayUnit||''):'PRÊT');s.live?.(c,dt);
   },
   instruments(c){const st=c.state;return [{l:'État du montage',v:st.running?'ACQUISITION':st.completed?'MESURE PRÊTE':st.zero?'PRÊT À MESURER':st.armed?'REMISE À ZÉRO REQUISE':'À PRÉPARER',wide:true},...(s.instruments?s.instruments(c):s.columns.slice(0,5).map(col=>({l:col.label,v:st.completed?(typeof st.measure.row[col.key]==='number'?K.fr(st.measure.row[col.key],col.digits??3):st.measure.row[col.key]):'—',u:col.unit,hl:true})))];},
   steps:s.steps||[{t:s.instruction||'Réglez les paramètres dans l’onglet <b>Réglages</b>.',done:c=>!!c.state.touched},{t:'Préparez le montage avec le bouton <b>'+(s.armLabel||'Armer le montage')+'</b>.',done:c=>!!c.state.everArmed},{t:'Remettez le compteur à <b>zéro</b> avant chaque acquisition.',done:c=>!!c.state.everReset},{t:'Lancez la mesure et attendez la fin de l’acquisition.',done:c=>!!c.state.everMeasured},{t:'Enregistrez <b>'+s.minRows+' mesures distinctes</b> suivant le protocole.',done:(c,r)=>r.length>=s.minRows},{t:'Passez à l’<b>exploitation</b>, répondez aux questions et concluez.'}],
   record(c,rows){const st=c.state;if(!st.completed)return {error:'Attendez la fin de l’acquisition.'};if(st.recorded)return {error:'Cette acquisition est déjà enregistrée.'};const row=st.measure.row;if(rows.some(r=>s.key(r)===s.key(row)))return {error:'Ce point existe déjà. Changez le réglage demandé.'};const err=s.validateRow?.(row,rows,c);if(err)return {error:err};st.recorded=true;return {row:{...row}};},
   questions:s.questions.map((label,i)=>({id:'q'+(i+1),label:(i+1)+'. '+label})),
   tour:[{title:'Bienvenue · '+s.title,text:s.intro,cam:[s.camera?.pos||[1.55,1.85,2],s.camera?.target||[0,1.25,0]]},...s.apparatus.map(a=>({title:a.label,text:a.text,focus:a.key,cam:a.cam,onShow:c=>{if(!a.cam&&c.objects[a.key]){const box=new THREE.Box3().setFromObject(c.objects[a.key]),v=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()).length(),d=Math.max(.55,Math.min(1.8,size*1.1));c.E.fly([v.x+d*.7,v.y+d*.45,v.z+d],[v.x,v.y,v.z],1.3);}}})),{title:'Réglages et actions',text:s.instruction||'Préparez le montage, remettez à zéro puis lancez chaque acquisition.',tab:'ctrl',panel:'#tab-ctrl'},{title:'Instruments en direct',text:'Attendez la fin de l’acquisition. Les valeurs surlignées sont les lectures à enregistrer.',panel:'#instrPanel'},{title:'Série de mesures',text:s.measureText||'Relevez au moins '+s.minRows+' points distincts. Vérifiez les unités et les paramètres maintenus constants.',tab:'meas',panel:'#tab-meas'},{title:'À vous de jouer',text:'Suivez les consignes. Chaque résultat découle des mesures de votre séance.',tab:'steps',cam:[s.camera?.pos||[1.55,1.85,2],s.camera?.target||[0,1.25,0]]}]
  };window.TP_DEFS=window.TP_DEFS||{};window.TP_DEFS[tp.code]=tp;return tp;
 };
})();
