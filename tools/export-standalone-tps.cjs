// Build one self-contained, server-free HTML file for each authored TP.
// The application sources remain untouched; this script only writes TP_HTML_AUTONOMES/.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const lab = path.join(root, 'frontend', 'public', 'lab');
const out = path.join(root, 'TP_HTML_AUTONOMES');
fs.mkdirSync(out, { recursive: true });

const read = rel => fs.readFileSync(path.join(lab, rel), 'utf8');
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'backend', 'catalogue.json'), 'utf8'));
const tps = catalogue.filter(tp => tp.pilote);
if (tps.length !== 14) throw new Error(`Expected 14 authored TPs; found ${tps.length}`);
const tpFiles = {
  'CP1-MP-03': 'pendule.js', 'CP1-CS-01': 'dosage.js', 'CP2-EC-03': 'rlc.js',
  'CP2-OG-01': 'snell.js', 'CP2-M2-01': 'maxwell.js', 'CP1-MP-02': 'incline.js',
  'CP1-MP-01': 'projectile.js', 'CP1-ES-01': 'equipotential.js',
  'CP1-MS-02': 'solenoid.js', 'CP1-CS-05': 'conductivity.js',
  'CP2-OP-01': 'diffraction.js', 'CP2-TH-01': 'calorimetry.js',
  'CP2-MF-03': 'viscosity.js', 'CP2-MF-05': 'hydrostatic.js'
};
const dataUri = (rel, mime) => `data:${mime};base64,${fs.readFileSync(path.join(lab, rel)).toString('base64')}`;
const logo = dataUri('assets/design/tjribaai-logo.jpg', 'image/jpeg');
const inline = code => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;

let html = read('labo.html');
html = html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${logo}">`);
html = html.replace(/<link rel="preconnect"[^>]*>\s*/, '');
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/, '');
const fontFile = name => fs.readFileSync(path.join(__dirname, 'offline-fonts', name)).toString('base64');
const embeddedFonts = [
  `@font-face{font-family:'Inter';font-style:normal;font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,${fontFile('Inter.woff2')}) format('woff2')}`,
  `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:500 700;font-display:swap;src:url(data:font/woff2;base64,${fontFile('JetBrainsMono.woff2')}) format('woff2')}`,
  `@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:400 800;font-display:swap;src:url(data:font/woff2;base64,${fontFile('PlusJakartaSans.woff2')}) format('woff2')}`
].join('\n');
const css = embeddedFonts + '\n' + ['css/style.css', 'css/edulab.css', 'css/design.css']
  .map(read).join('\n').replace(/@import\s+url\(['"]https:\/\/fonts\.googleapis\.com[^;]*;\s*/g, '');
html = html.replace(/<link rel="stylesheet" href="css\/style\.css"><link rel="stylesheet" href="css\/edulab\.css"><link rel="stylesheet" href="css\/design\.css">/, `<style>\n${css}\n</style>`);
html = html.replaceAll('/lab/assets/design/tjribaai-logo.jpg', logo);
html = html.replace('href="/" target="_top" title="Retour à l\'espace étudiant"', 'href="#" title="Recharger cette simulation" onclick="location.reload();return false"');
html = html.replace('href="/" target="_top">Retour à mon espace', 'href="#" onclick="location.reload();return false">Nouvelle séance');
html = html.replace('Enregistrer et quitter', 'Enregistrer la séance');
html = html.replace('Connexion…', 'Mode hors ligne');
html = html.replace('Note provisoire : la justesse des réponses rédigées sera vérifiée par le professeur.', 'Note automatique locale : vérifiez vos réponses et vos calculs.');
html = html.replace('Votre enseignant validera la note finale.', 'Cette note est calculée localement et ne constitue pas une correction par un enseignant.');

const scriptStart = html.indexOf('<script src="vendor/three.min.js"></script>');
if (scriptStart < 0) throw new Error('Could not find lab script block');
html = html.slice(0, scriptStart);

let engine = read('js/lab-engine.js');
engine = engine.replace('const sid = new URLSearchParams(location.search).get("s");', 'const sid = window.OFFLINE_TP_SESSION_ID;');
const quitOriginal = '$("#quit").onclick = async () => { persist(); if(await EduBridge.flush()) window.top.location.href="/"; };';
if (!engine.includes(quitOriginal)) throw new Error('Could not replace quit handler');
engine = engine.replace(quitOriginal, '$("#quit").onclick = async () => { persist(); if (await EduBridge.flush()) U.toast("Séance enregistrée dans ce navigateur.", "success"); };');

let report = read('js/report.js').replaceAll('/lab/assets/design/tjribaai-logo.jpg', logo);

let maxwellAssets = read('js/assets.js').replace('/lab/assets/models/roue-maxwell.glb',
  dataUri('assets/models/roue-maxwell.glb', 'model/gltf-binary'));
const assetBundle = esbuild.buildSync({
  stdin: { contents: maxwellAssets, resolveDir: path.join(lab, 'js'), sourcefile: 'assets.js', loader: 'js' },
  bundle: true, format: 'iife', platform: 'browser', target: 'es2020', minify: true,
  write: false, logLevel: 'silent'
}).outputFiles[0].text;

const offlineBridge = String.raw`
(function(){
  const code = __TP_CODE__;
  const info = findTP(code);
  const key = 'tjribaai_offline_' + code;
  const me = {login:'offline', nom:'Utilisateur hors ligne', role:'etudiant', niveau:info.niveau, groupe:'Local', cne:''};
  let current, storageAvailable = true;
  function save(){try{localStorage.setItem(key,JSON.stringify(current));storageAvailable=true;}catch(e){storageAvailable=false;}
    const el=document.getElementById('syncStatus');
    if(el)el.textContent=storageAvailable?'Hors ligne · enregistré dans ce navigateur':'Hors ligne · sauvegarde indisponible';
    return storageAvailable;
  }
  function nowLocal(){const d=new Date();return {date:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),heure:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};}
  function newSession(){const at=Date.now(),when=nowLocal();return {...when,id:'offline-'+code+'-'+at,user:me.login,studentName:me.nom,cne:'',niveau:info.niveau,groupe:'Local',poste:'Local',binome:'',observation:'',tp:code,module:info.module,createdAt:at,status:'en_cours',rows:[],stepsDone:[],tourDone:false,timeSpent:0};}
  try{current=JSON.parse(localStorage.getItem(key)||'null');}catch(e){storageAvailable=false;}
  if(!current||current.tp!==code||current.status!=='en_cours')current=newSession();
  window.OFFLINE_TP_SESSION_ID=current.id;
  function params(seed){let n=2166136261;for(const ch of seed)n=Math.imul(n^ch.charCodeAt(0),16777619);
    const rng=()=>{n|=0;n=(n+0x6d2b79f5)|0;let t=Math.imul(n^(n>>>15),1|n);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
    return TP_DEFS[code].params(rng);
  }
  if(!current.params){current.params=params(current.id);save();}
  Store.user=()=>me;
  Store.require=role=>{if(role!=='etudiant')throw Error('Accès refusé');return me;};
  Store.session=id=>id===current.id?current:null;
  Store.sessions=()=>[current];
  Store.saveSession=s=>{current=s;save();};
  function capture(c){c.session.ctrl={...c.ctrl};const snap={};for(const [k,v] of Object.entries(c.state))if(['number','boolean','string'].includes(typeof v)&&Number.isFinite(typeof v==='number'?v:0))snap[k]=v;if(c.state.measure)snap.measure=c.state.measure;if(c.state.chrono)snap.chrono=c.state.chrono;c.session.snapshot=snap;}
  function restore(c){const snap=c.session.snapshot||{};Object.assign(c.state,snap);if(snap.running){c.state.running=false;c.state.armed=false;c.state.completed=false;c.state.phase=0;}if(c.state.chrono?.running){c.state.chrono.armed=false;c.state.chrono.running=false;c.state.phase='repos';c.state.anim=true;c.state.target=0;}if(c.session.tp==='CP1-CS-01'){c.state.queue=0;c.state.Vin=c.state.Vb;}}
  function grade(s){const tp=TP_DEFS[code],a=tp.analyze(s.rows,s.params),rows=s.rows||[];
    if(rows.length<tp.minRows||!Number.isFinite(a.expected.data))throw Error('Série de mesures insuffisante ou inexploitable.');
    const steps=(s.stepsDone||[]).slice(0,tp.steps.length);steps[tp.steps.length-1]=true;
    const mesures=6*Math.min(1,steps.filter(Boolean).length/tp.steps.length)*Math.min(1,rows.length/tp.minRows);
    const sc=ref=>{if(!ref||s.result==null)return 0;const e=Math.abs(s.result-ref)/Math.abs(ref),tol=a.expected.tol;return e<=tol?8:e<4*tol?8*(1-(e-tol)/(3*tol)):0;};
    const resultat=Math.max(sc(a.expected.value),.85*sc(a.expected.data));
    const questions=tp.questions||[];
    const redaction=6*(questions.filter(q=>(s.answers?.[q.id]||'').trim().length>=30).length+((s.conclusion||'').trim().length>=60?1:0))/(questions.length+1);
    const scoreDetail={mesures,resultat,redaction};
    return {scoreAuto:Math.round((mesures+resultat+redaction)*4)/4,scoreDetail,stepsDone:steps};
  }
  window.EduBridge={
    start(){document.getElementById('btnAI').style.display='none';LabEngine.boot();save();},
    capture,restore,
    async flush(){return save();},
    async submit(s){if(s.result==null||(s.conclusion||'').trim().length<30)throw Error('Saisissez le résultat et une conclusion de 30 caractères au minimum.');
      Object.assign(s,grade(s),{status:'rendu',submittedAt:Date.now()});current=s;save();return s;}
  };
  addEventListener('beforeunload',()=>{if(current.status==='en_cours')save();});
})();`;

const commonScripts = [
  read('vendor/three.min.js'), read('vendor/OrbitControls.js'), read('js/data.js'),
  read('js/store.js'), read('js/plot.js'), report, engine, read('js/tp-kit.js')
];
for (const tp of tps) {
  const filename = tpFiles[tp.code];
  if (!filename) throw new Error(`No simulation script for ${tp.code}`);
  const scripts = [...commonScripts, read('js/tps/' + filename), read('js/xr.js')];
  if (tp.code === 'CP2-M2-01') scripts.push(assetBundle);
  scripts.push(offlineBridge.replace('__TP_CODE__', JSON.stringify(tp.code)));
  scripts.push('EduBridge.start();');
  const page = html.replace('<title>Simulation — TJRIBAAI</title>',
    `<title>${tp.code} — ${tp.titre.replace(/&/g,'&amp;').replace(/</g,'&lt;')} · TJRIBAAI</title>`)
    + scripts.map(inline).join('\n') + '\n</body>\n</html>\n';
  fs.writeFileSync(path.join(out, `${tp.code}.html`), page, 'utf8');
  console.log(`${tp.code}.html — ${Buffer.byteLength(page).toLocaleString('en-US')} bytes`);
}
fs.writeFileSync(path.join(out, 'LISEZ-MOI.txt'),
`TJRIBAAI — 14 TP autonomes (un fichier HTML par TP)\n\n`+
`Chaque fichier contient le moteur 3D, les styles, le code de la simulation et ses ressources.\n`+
`Ouvrez un fichier .html directement dans un navigateur compatible WebGL. Aucune connexion Internet ni serveur EduLab n'est nécessaire.\n`+
`Les mesures et brouillons sont sauvegardés dans le stockage local du navigateur quand celui-ci l'autorise pour les fichiers locaux. Le bouton « Enregistrer la séance » indique si la sauvegarde est disponible.\n`+
`La note calculée est provisoire et locale. La correction par un professeur, l'assistant Claude et la synchronisation avec les comptes EduLab exigent un serveur et ne sont pas inclus.\n`+
`La VR/AR demande un navigateur et un casque compatibles WebXR. Certains navigateurs de casque refusent WebXR sur un fichier file:// même si le fichier est autonome. Dans ce cas, servir localement ce même fichier via localhost ou via HTTPS est nécessaire.\n`+
`Les simulations et modèles scientifiques proviennent des mêmes fichiers sources que l'application EduLab.\n`, 'utf8');
