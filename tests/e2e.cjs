const {chromium,expect}=require('@playwright/test'),fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const {plans}=require('./science.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'edulab-e2e-')),base='http://127.0.0.1:8001';
const server=spawn('python',['-m','uvicorn','backend.main:app','--host','127.0.0.1','--port','8001'],{cwd:path.join(__dirname,'..'),env:{...process.env,EDULAB_DB:path.join(dir,'test.sqlite3')},stdio:'ignore'});
let browser;const errors=[];
(async()=>{for(let i=0;i<100;i++){try{if((await fetch(base+'/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [login,level] of [['student001','CP1'],['student002','CP2']]){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.goto(base+'/app',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Étudiant '+level,exact:true}).click();await page.getByRole('button',{name:'Se connecter',exact:true}).click();await page.getByRole('heading',{name:/Bonjour/}).waitFor();await page.screenshot({path:`tests/student-${level}.png`});
  const cat=await (await context.request.get(base+'/api/catalogue')).json();
  for(const item of cat.filter(t=>t.pilote)){
   const code=item.code;await context.request.post(base+`/api/tps/${code}/quiz/pre`,{data:{answers:[0,0,0]}});
   const response=await context.request.post(base+'/api/sessions',{data:{tp:code,date:'2026-10-21',heure:'10:00'}});if(!response.ok())throw Error(await response.text());const s=await response.json();
   await page.goto(base+'/lab/labo.html?s='+s.id,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.LabEngine?.ctx,{timeout:20000});await page.waitForTimeout(700);
   await page.evaluate(()=>{const ctx=LabEngine.ctx;ctx.session.tourDone=true;document.querySelector('#tourSkip').click();});
   await page.screenshot({path:`tests/${code}.png`});
   const summary=await page.evaluate(({code,plan})=>{
    const c=LabEngine.ctx,tp=TP_DEFS[code];c.session.rows=[];const frame=(seconds)=>{for(let i=0;i<seconds*100;i++){c.time+=.01;tp.update(c,.01);}};
    const record=()=>{const before=c.session.rows.length;document.querySelector('#btnRecord').click();if(c.session.rows.length!==before+1)throw Error('Record rejected '+code+': '+JSON.stringify(tp.record(c,c.session.rows)));};
    if(plan){for(const setting of plan){Object.assign(c.ctrl,setting);if(code==='CP2-MF-05'){const h=c.ctrl.h,y0=Math.max(0,h-.1);c.ctrl.mass=Math.round(c.params.rho*.08*((h**3-y0**3)/3+(.2-h)*(h*h-y0*y0)/2)/.2*10000)/10;}tp.onControl(c,Object.keys(setting)[0]);tp.onAction(c,'arm');tp.onAction(c,'reset');tp.onAction(c,'run');if(!c.state.running)throw Error('Cannot run '+code);for(let i=0;i<30000&&c.state.running;i++)tp.update(c,.02);record();}}
    else if(code==='CP1-MP-03'){for(const L of [.25,.3,.45,.6,.8,1,1.2]){tp.onAction(c,'stop');c.ctrl.L=L;tp.onControl(c,'L',L);tp.onAction(c,'ecarter');frame(3);tp.onAction(c,'lacher');frame(2);tp.onAction(c,'mesure');frame(40);record();}}
    else if(code==='CP1-CS-01'){tp.onAction(c,'agit');c.ctrl.inc=1;for(let i=0;i<32;i++){frame(8);record();tp.onAction(c,'verser');frame(4);}}
    else if(code==='CP2-EC-03'){if(!c.state.on)tp.onAction(c,'on');for(const f of [100,200,300,350,400,430,450,470,490,500,510,520,540,560,580,600,650,750,900,1200,1600]){c.ctrl.fpos=Math.log(f/50)/Math.log(100)*1000;frame(2);record();}}
    else if(code==='CP2-OG-01'){if(!c.state.on)tp.onAction(c,'laser');for(const mode of ['A','B'])for(const angle of [10,20,30,40,50,60,70]){c.ctrl.mode=mode;c.ctrl.i=angle;tp.onControl?.(c,'i',angle);frame(1);record();}}
    c.syncControls();const a=tp.analyze(c.session.rows,c.params);if(!Number.isFinite(a.expected.data))throw Error('Nonfinite analysis '+code);c.session.stepsDone=tp.steps.map(()=>true);EduBridge.capture(c);return {rows:c.session.rows.length,result:a.expected.data,questions:tp.questions.length,relative:Math.abs(a.expected.data/a.expected.value-1),tol:a.expected.tol};
   },{code,plan:plans[code]});
   if(summary.relative>summary.tol*2)throw Error('Scientific discrepancy '+code+' '+JSON.stringify(summary));
   await page.locator('#btnAnalyse').click();await page.locator('#anResult').fill(String(summary.result));await page.locator('[data-q]').evaluateAll(nodes=>nodes.forEach(n=>{n.value='Réponse de test : le modèle est comparé aux mesures et aux incertitudes instrumentales.';n.dispatchEvent(new Event('input',{bubbles:true}));}));await page.locator('#anConcl').fill('Conclusion de test automatisé : la série de mesures est cohérente avec le modèle physique et sa résolution instrumentale.');await page.locator('#anSubmit').click();await page.locator('#doneOverlay.show').waitFor({timeout:15000});
   const saved=await (await context.request.get(base+'/api/sessions/'+s.id)).json();if(saved.status!=='rendu'||saved.rows.length!==summary.rows)throw Error('Submission persistence '+code);
   await context.request.post(base+`/api/tps/${code}/quiz/post`,{data:{answers:[0,0,0]}});
   await page.goto(base+'/app#/report/'+s.id,{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Exploitation des mesures'}).waitFor();await page.screenshot({path:`tests/report-${code}.png`,fullPage:true});
   console.log('PASS',code,summary.rows,'measures','grade',saved.scoreAuto);
  }
  await context.close();
 }
 const context=await browser.newContext(),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await context.request.post(base+'/api/auth/login',{data:{login:'adminensas',password:'admin@26'}});await page.goto(base+'/app',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'La science, et leurs progrès.'}).waitFor();const sessions=await (await context.request.get(base+'/api/sessions')).json();if(sessions.length!==14)throw Error('Expected14 sessions');await page.goto(base+'/app#/report/'+sessions[0].id,{waitUntil:'domcontentloaded'});await page.getByLabel('Note finale sur 20').fill('17.5');await page.getByLabel('Appréciation').fill('Mesures vérifiées, raisonnement à préciser.');await page.getByRole('button',{name:'Valider la correction',exact:true}).click();await page.getByText('NOTE VALIDÉE',{exact:true}).waitFor();
 await page.goto(base+'/app',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'La science, et leurs progrès.'}).waitFor();await page.screenshot({path:'tests/analytics-populated.png',fullPage:true});
 const a=await (await context.request.get(base+'/api/analytics')).json();if(a.summary.submitted!==14||a.summary.paired!==14)throw Error('Analytics incorrect');if(errors.length)throw Error('Browser errors: '+[...new Set(errors)].join('; '));console.log('PASS 14 full sessions, reports, post-tests, human correction and analytics; zero browser errors.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();server.kill();});
