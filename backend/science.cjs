// Trusted authored simulations only. No model-generated JavaScript is accepted.
const fs=require('fs'),vm=require('vm'),path=require('path');
const base=path.join(__dirname,'../frontend/public/lab/js');
const ctx={window:{},console,Math,Number,Set,Map};ctx.window=ctx;
vm.createContext(ctx);
for(const file of ['plot.js','tp-kit.js',...fs.readdirSync(path.join(base,'tps')).filter(f=>f.endsWith('.js')).map(f=>'tps/'+f)])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});
let input='';process.stdin.setEncoding('utf8');process.stdin.on('data',x=>input+=x);process.stdin.on('end',()=>{
 try{
 const data=JSON.parse(input),tp=ctx.TP_DEFS[process.argv[3]],op=process.argv[2];if(!tp)throw Error('TP absent');
 let out;
 if(op==='params') {let seed=2166136261;for(const ch of data.seed)seed=Math.imul(seed^ch.charCodeAt(0),16777619);const rng=()=>{seed|=0;seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};out=tp.params(rng);}
 else {const rows=data.rows||[];for(const row of rows){for(const c of tp.columns){if(c.key in row&&typeof row[c.key]==='number'&&!Number.isFinite(row[c.key]))throw Error('Mesure invalide');} }const a=tp.analyze(rows,data.params);out={...a,columns:tp.columns,questions:tp.questions};
 if(op==='grade') {if(rows.length<tp.minRows)throw Error('Mesures insuffisantes');if(!Number.isFinite(a.expected.data))throw Error('Série non exploitable');
 const detail={}; const steps=(data.stepsDone||[]).slice(0,tp.steps.length);steps[tp.steps.length-1]=true;
 detail.mesures=6*Math.min(1,steps.filter(Boolean).length/tp.steps.length)*Math.min(1,rows.length/tp.minRows);
 const sc=ref=>{if(!ref||data.result==null)return 0;let e=Math.abs(data.result-ref)/Math.abs(ref),tol=a.expected.tol;return e<=tol?8:e<4*tol?8*(1-(e-tol)/(3*tol)):0;};
 detail.resultat=Math.max(sc(a.expected.value),.85*sc(a.expected.data));
 // Provisional completeness only; professor judges scientific reasoning.
 detail.redaction=6*((tp.questions||[]).filter(q=>(data.answers?.[q.id]||'').trim().length>=30).length+((data.conclusion||'').trim().length>=60?1:0))/((tp.questions||[]).length+1);
 out={scoreAuto:Math.round(Object.values(detail).reduce((a,b)=>a+b,0)*4)/4,scoreDetail:detail,stepsDone:steps,gradingNote:'La rédaction est évaluée provisoirement sur sa complétude. Sa justesse sera vérifiée par le professeur.'}; }
 }
 process.stdout.write(JSON.stringify(out));
 }catch(e){console.error(e.message);process.exitCode=1;}
});
