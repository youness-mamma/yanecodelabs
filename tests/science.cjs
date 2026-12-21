const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.join(__dirname,'../frontend/public/lab/js'),c={console,Math};c.window=c;vm.createContext(c);for(const f of ['plot.js','tp-kit.js',...fs.readdirSync(base+'/tps').map(x=>'tps/'+x)])vm.runInContext(fs.readFileSync(base+'/'+f,'utf8'),c);
const plans={
 'CP2-M2-01':Array.from({length:5},(_,i)=>({z:.2+i*.1,aligned:1})),
 'CP1-MP-02':Array.from({length:5},(_,i)=>({x:.2+i*.2})),
 'CP1-MP-01':[15,20,25,30,40].map(angle=>({angle})),
 'CP1-ES-01':[0,4,8,12,16,20].map(x=>({x})),
 'CP1-MS-02':[0,.4,.8,1.2,1.6,2].map(I=>({I,center:1})),
 'CP1-CS-05':[10,20,30,40,50].map(Vp=>({Vp,rinse:1})).concat({mode:1,rinse:1}),
 'CP2-OP-01':[1,2,3,4,5].map(order=>({order})),
 'CP2-TH-01':[{mode:0},...[40,60,80,100,120].map(mass=>({mode:1,mass}))],
 'CP2-MF-03':[.5,.6,.7,.8,.9].map(radius=>({radius})),
 'CP2-MF-05':[.04,.06,.08,.10,.12,.14,.16].map(h=>({h}))
};
let count=0;
for(const [code,plan] of Object.entries(plans))for(let seed=0;seed<20;seed++){
 const tp=c.TP_DEFS[code],params=tp.params(()=>seed/20),rows=[],ctx={params,ctrl:Object.fromEntries(tp.controls.map(x=>[x.id,x.value])),session:{rows},state:{}};
 for(const setting of plan){Object.assign(ctx.ctrl,setting);if(code==='CP2-MF-05'){const h=ctx.ctrl.h,y0=Math.max(0,h-.1);ctx.ctrl.mass=Math.round(params.rho*.08*((h**3-y0**3)/3+(.2-h)*(h*h-y0*y0)/2)/.2*10000)/10;assert(ctx.ctrl.mass<=800);}assert(!tp.canRun?.(ctx));const row=tp.calculate(ctx).row;rows.push(row);}
 const a=tp.analyze(rows,params),err=Math.abs(a.expected.data/a.expected.value-1);assert(Number.isFinite(err)&&err<a.expected.tol,`${code} seed ${seed}: error ${err}`);assert(rows.length>=tp.minRows);count++;
}
for(const [code,variant] of [['CP2-TH-01',{metal:'Cu'}],['CP2-MF-03',{liquid:2}]])for(let seed=0;seed<20;seed++){
 const tp=c.TP_DEFS[code],params=tp.params(()=>seed/20),rows=[],ctx={params,ctrl:{...Object.fromEntries(tp.controls.map(x=>[x.id,x.value])),...variant},session:{rows},state:{}};
 for(const setting of plans[code]){Object.assign(ctx.ctrl,setting);assert(!tp.canRun?.(ctx));rows.push(tp.calculate(ctx).row);}const a=tp.analyze(rows,params);assert(Math.abs(a.expected.data/a.expected.value-1)<a.expected.tol);count++;
}
assert(Object.keys(c.TP_DEFS).length===14);console.log(`${count} scientific series validated across 10 new experiments, including copper and second liquid; 14 definitions loaded.`);
module.exports={plans};
