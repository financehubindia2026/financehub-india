const get = id => document.getElementById(id);
const all = sel => [...document.querySelectorAll(sel)];
const theme = get('dark-toggle');
const html = document.documentElement;
theme.setAttribute('aria-pressed',html.dataset.theme==='dark');
theme.onclick = () => {
  const dark = html.dataset.theme !== 'dark';
  html.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed',dark);
  try { localStorage.setItem('theme',html.dataset.theme); } catch {}
};
const nav=get('navigation'), hamburger=get('nav-open');
function closeSections(except) {
  all('.menu button').forEach(btn=>{
    if (btn!==except) btn.setAttribute('aria-expanded','false');
  });
}
function setMenu(open){
  hamburger.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
  if(!open) closeSections();
}
hamburger.onclick=()=>setMenu(!nav.classList.contains('open'));
all('.menu button').forEach(btn=>btn.onclick=()=>{
  closeSections(btn);
  btn.setAttribute('aria-expanded',btn.getAttribute('aria-expanded')!=='true');
});
document.addEventListener('click',event=>{
  if(!event.target.closest('.top') || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    const expanded=nav.querySelector('[aria-expanded="true"]');
    if(expanded){ closeSections();expanded.focus(); }
    else if(nav.classList.contains('open')){setMenu(false);hamburger.focus();}
  }
});
nav.onfocusout=event=>{if(!nav.contains(event.relatedTarget)) closeSections();};
const topButton=get('back-top');
topButton.onclick=()=>window.scrollTo(0,0);
function highlight(){
  topButton.classList.toggle('visible',window.scrollY>500);
  let current=nav.dataset.current;
  if(current==='home'){
    for(const id of ['categories','articles','calculators','quiz','contact']){
      if(get(id).getBoundingClientRect().top<window.innerHeight*.37) current=['categories','articles'].includes(id)?'guides':id;
    }
  }
  nav.querySelectorAll('[data-link]').forEach(link=>link.classList.toggle('selected',link.dataset.link===current));
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();
all('.faq-question').forEach(btn=>{
  btn.onclick=()=>{
    const item=btn.closest('.faq-item');
    const open=item.classList.toggle('open');
    btn.setAttribute('aria-expanded',open);
    const answer=item.querySelector('.faq-answer');
    answer.style.maxHeight=open?'none':'';
  };
});

// Search is entirely local. Every result links to a page included in this build.
let library;
const dialog=get('search-dialog'), field=get('search-query');
async function loadIndex(){
  if(!library) library=fetch('/search.json').then(r=>{
    if(!r.ok) throw new Error('Guide directory unavailable');
    return r.json();
  }).catch(error=>{library=undefined;throw error;});
  return library;
}
function keywords(text){
  return text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
function results(articles,term){
  const phrase=keywords(term), words=phrase.split(' ');
  return articles.filter(item=>{
    const haystack=keywords([item.title,item.category,...item.tags,item.description].join(' '));
    return words.every(word=>haystack.includes(word));
  }).sort((a,b)=>Number(keywords(b.title).includes(phrase))-Number(keywords(a.title).includes(phrase)));
}
async function updateDialog(){
  const state=get('search-state'), matches=get('matches');
  try{
    const articles=await loadIndex();
    const term=field.value.trim();
    const found=term?results(articles,term):['how-to-start-a-sip-in-india','personal-budget-guide','what-is-upi-and-how-it-works','tax-saving-india-guide'].map(slug=>articles.find(a=>a.url.endsWith('/'+slug)));
    state.textContent=term?(found.length?found.length+' matching guide'+(found.length===1?'':'s'):'No matching guides. Try another topic.'):'Suggested reading';
    matches.replaceChildren(...found.map(item=>{
      const link=document.createElement('a'), category=document.createElement('small');
      link.href=item.url;
      category.textContent=item.category;
      link.append(category,item.title);
      return link;
    }));
    state.parentElement.scrollTop=0;
    dialog.querySelector('.search-all').href=term?'/guides?q='+encodeURIComponent(term):'/guides';
    dialog.querySelector('.search-all').textContent=term?'Open results in guide directory':'Browse all guides';
  }catch{
    state.textContent='Search is unavailable. Browse the guide directory below.';
  }
}
function openSearch(){
  setMenu(false);
  if(!dialog.open)dialog.showModal();
  field.value='';
  field.focus();
  updateDialog();
}
get('search-open').onclick=openSearch;
get('search-close').onclick=()=>dialog.close();
dialog.onclick=event=>{
  const box=dialog.getBoundingClientRect();
  if(event.target===dialog && (event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))dialog.close();
};
field.oninput=updateDialog;
document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch();}
});
if(get('filter')){
  const filter=get('filter'), cat=get('category-filter'), clear=get('clear');
  const cards=all('a.readcard');
  const params=new URLSearchParams(location.search);
  filter.value=params.get('q')||'';
  cat.value=params.get('category')||'';
  const data=await loadIndex().catch(()=>cards.map(a=>({title:a.textContent,category:a.dataset.group,tags:[],description:'',url:a.getAttribute('href')})));
  function updateDirectory(){
    const hits=results(data,filter.value).filter(item=>!cat.value||item.category===cat.value);
    const set=new Set(hits.map(a=>a.url));
    cards.forEach(a=>a.hidden=!set.has(a.getAttribute('href')));
    document.querySelector('.guide-count').textContent=hits.length?hits.length+' guide'+(hits.length===1?'':'s'):'No guides found. Try another topic or clear the filters.';
    clear.hidden=!(filter.value || cat.value);
    const url=new URL(location.href);
    for(const [key,val] of [['q',filter.value],['category',cat.value]])val?url.searchParams.set(key,val):url.searchParams.delete(key);
    history.replaceState(null,'',url);
  }
  filter.oninput=cat.onchange=updateDirectory;
  clear.onclick=()=>{filter.value=cat.value='';updateDirectory();filter.focus();};
  updateDirectory();
}

function fmt(n) {
  if (n >= 1e7) return "₹" + (n / 1e7).toFixed(1) + " Cr";
  if (n >= 1e5) return "₹" + (n / 1e5).toFixed(1) + "L";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
function fmtS(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

// SIP CALCULATOR
function calcSIP() {
  const m = +document.getElementById("sip-amount").value;
  const r = +document.getElementById("sip-rate").value / 100 / 12;
  const mo = +document.getElementById("sip-years").value * 12;
  document.getElementById("sip-amount-val").textContent = fmtS(m);
  document.getElementById("sip-rate-val").textContent =
    (+document.getElementById("sip-rate").value).toFixed(1) + "%";
  document.getElementById("sip-years-val").textContent =
    document.getElementById("sip-years").value + " yrs";
  const tot = m * (((Math.pow(1 + r, mo) - 1) / r) * (1 + r));
  const inv = m * mo;
  const gain = tot - inv;
  document.getElementById("sip-total").textContent = fmt(tot);
  document.getElementById("sip-invested").textContent = fmt(inv);
  document.getElementById("sip-gains").textContent = fmt(gain);
  const circ = 2 * Math.PI * 50;
  const ip = (inv / tot) * circ;
  const gp = (gain / tot) * circ;
  const di = document.getElementById("donut-invested");
  const dg = document.getElementById("donut-gain");
  if (di) di.style.strokeDasharray = `${ip} ${circ}`;
  if (dg) {
    dg.style.strokeDasharray = `${gp} ${circ}`;
    dg.style.strokeDashoffset = `-${ip}`;
  }
}

// EMI CALCULATOR
function calcEMI() {
  const P = +document.getElementById("emi-amount").value;
  const a = +document.getElementById("emi-rate").value;
  const y = +document.getElementById("emi-years").value;
  document.getElementById("emi-amount-val").textContent = fmtS(P);
  document.getElementById("emi-rate-val").textContent = a.toFixed(2) + "%";
  document.getElementById("emi-years-val").textContent = y + " yrs";
  const r = a / 100 / 12;
  const n = y * 12;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const tot = emi * n;
  document.getElementById("emi-val").textContent = fmtS(emi);
  document.getElementById("emi-principal").textContent = fmtS(P);
  document.getElementById("emi-interest").textContent = fmtS(tot - P);
  document.getElementById("emi-total").textContent = fmtS(tot);
}

// FD CALCULATOR
function calcFD() {
  const P = +document.getElementById("fd-amount").value;
  const r = +document.getElementById("fd-rate").value / 100;
  const t = +document.getElementById("fd-years").value;
  const n = 4;
  document.getElementById("fd-amount-val").textContent = fmtS(P);
  document.getElementById("fd-rate-val").textContent =
    (+document.getElementById("fd-rate").value).toFixed(2) + "%";
  document.getElementById("fd-years-val").textContent = t + " yrs";
  const mat = P * Math.pow(1 + r / n, n * t);
  document.getElementById("fd-maturity").textContent = fmtS(mat);
  document.getElementById("fd-principal").textContent = fmtS(P);
  document.getElementById("fd-interest").textContent = fmtS(mat - P);
}

// COMPOUND INTEREST CALCULATOR
function calcCI() {
  const P = +document.getElementById("ci-amount").value;
  const r = +document.getElementById("ci-rate").value / 100;
  const t = +document.getElementById("ci-years").value;
  document.getElementById("ci-amount-val").textContent = fmtS(P);
  document.getElementById("ci-rate-val").textContent =
    (+document.getElementById("ci-rate").value).toFixed(1) + "%";
  document.getElementById("ci-years-val").textContent = t + " yrs";
  const tot = P * Math.pow(1 + r, t);
  document.getElementById("ci-total").textContent = fmtS(tot);
  document.getElementById("ci-principal").textContent = fmtS(P);
  document.getElementById("ci-interest").textContent = fmtS(tot - P);
}

// RETIREMENT CALCULATOR
function calcRetire() {
  const age = +document.getElementById("ret-age").value;
  const exp = +document.getElementById("ret-expense").value;
  const ret = +document.getElementById("ret-return").value / 100;
  document.getElementById("ret-age-val").textContent = age + " yrs";
  document.getElementById("ret-expense-val").textContent = fmtS(exp);
  document.getElementById("ret-return-val").textContent =
    (+document.getElementById("ret-return").value).toFixed(1) + "%";
  const yrs = Math.max(60 - age, 1);
  const adj = exp * Math.pow(1.06, yrs) * 12;
  const corpus = adj / 0.04;
  const r = ret / 12;
  const n = yrs * 12;
  const sip = r === 0 ? corpus / n : (corpus * r) / (Math.pow(1 + r, n) - 1);
  document.getElementById("ret-corpus").textContent = fmt(corpus);
  document.getElementById("ret-years").textContent = yrs + " yrs";
  document.getElementById("ret-sip").textContent = fmtS(sip) + "/mo";
}

// TAX REGIME CALCULATOR (New vs Old)
function nRT(t) {
  const s = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
  ];
  let x = 0,
    p = 0;
  for (const [l, r] of s) {
    if (t <= p) break;
    x += (Math.min(t, l) - p) * r;
    p = l;
  }
  // Apply the resident rebate and marginal relief for ordinary salary income.
  x = Math.min(x, Math.max(t - 1200000, 0));
  return x * 1.04;
}
function oRT(t) {
  const s = [
    [250000, 0],
    [500000, 0.05],
    [1000000, 0.2],
    [Infinity, 0.3],
  ];
  let x = 0,
    p = 0;
  for (const [l, r] of s) {
    if (t <= p) break;
    x += (Math.min(t, l) - p) * r;
    p = l;
  }
  if (t <= 500000) x = 0;
  return x * 1.04;
}
function calcTax() {
  const inc = +document.getElementById("tax-income").value;
  const ded = +document.getElementById("tax-deductions").value;
  const hra = +document.getElementById("tax-hra").value;
  document.getElementById("tax-income-val").textContent = fmtS(inc);
  document.getElementById("tax-deductions-val").textContent = fmtS(ded);
  document.getElementById("tax-hra-val").textContent = fmtS(hra);
  const nT = nRT(Math.max(inc - 75000, 0));
  const oT = oRT(Math.max(inc - 50000 - ded - hra, 0));
  document.getElementById("tax-new-amount").textContent = fmtS(nT);
  document.getElementById("tax-old-amount").textContent = fmtS(oT);
  const nc = document.getElementById("tax-new-card");
  const oc = document.getElementById("tax-old-card");
  const nb = document.getElementById("tax-new-badge");
  const ob = document.getElementById("tax-old-badge");
  nc.classList.remove("winner");
  oc.classList.remove("winner");
  nb.style.display = "none";
  ob.style.display = "none";
  const diff = Math.abs(nT - oT);
  const v = document.getElementById("tax-verdict");
  if (nT < oT) {
    nc.classList.add("winner");
    nb.style.display = "inline-block";
    v.innerHTML = `The <strong>New Regime</strong> saves you ${fmtS(diff)} vs the Old Regime.`;
  } else if (oT < nT) {
    oc.classList.add("winner");
    ob.style.display = "inline-block";
    v.innerHTML = `The <strong>Old Regime</strong> saves you ${fmtS(diff)} vs the New Regime.`;
  } else {
    v.innerHTML = "Both regimes result in the same tax at this income and deduction level.";
  }
}

// GOAL PLANNER CALCULATOR
function setGoalPreset(btn) {
  document.querySelectorAll(".goal-preset-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("goal-amount").value = btn.dataset.amount;
  document.getElementById("goal-years").value = btn.dataset.years;
  calcGoal();
}
function calcGoal() {
  const g = +document.getElementById("goal-amount").value;
  const y = +document.getElementById("goal-years").value;
  const rate = +document.getElementById("goal-rate").value / 100;
  document.getElementById("goal-amount-val").textContent = fmtS(g);
  document.getElementById("goal-years-val").textContent = y + " yrs";
  document.getElementById("goal-rate-val").textContent =
    (+document.getElementById("goal-rate").value).toFixed(1) + "%";
  const r = rate / 12;
  const n = y * 12;
  const sip = r === 0 ? g / n : (g * r) / ((Math.pow(1 + r, n) - 1) * (1 + r));
  const inv = sip * n;
  document.getElementById("goal-sip").textContent = fmtS(sip) + "/mo";
  document.getElementById("goal-invested").textContent = fmt(inv);
  document.getElementById("goal-gains").textContent = fmt(Math.max(g - inv, 0));
  document.getElementById("goal-target").textContent = fmt(g);
}

const QS = [
  {
    text: "A friend offers you a 'guaranteed' investment tip. What's your first move?",
    opts: [
      { l: "Politely decline — I don't take stock tips", t: "saver" },
      { l: "Ask which mutual fund category it falls under", t: "builder" },
      { l: "Research it myself before deciding", t: "grower" },
      { l: "Pull up the company's financials right away", t: "analyst" },
    ],
  },
  {
    text: "Markets just dropped 15% in a month. What do you do?",
    opts: [
      { l: "Move money to FDs to feel safe", t: "saver" },
      { l: "Keep my SIPs running and don't check the app", t: "builder" },
      { l: "See it as a buying opportunity", t: "grower" },
      { l: "Dig into why it dropped and which sectors got hit", t: "analyst" },
    ],
  },
  {
    text: "How do you feel about checking your portfolio?",
    opts: [
      { l: "Rarely — it stresses me out", t: "saver" },
      { l: "Monthly, to track progress toward a goal", t: "builder" },
      { l: "Occasionally, mostly to rebalance", t: "grower" },
      { l: "Often — I genuinely enjoy following the market", t: "analyst" },
    ],
  },
  {
    text: "Pick your ideal investment horizon for new money.",
    opts: [
      { l: "Under 2 years — I want quick access", t: "saver" },
      { l: "3–7 years, tied to a specific goal", t: "builder" },
      { l: "10+ years — I can ride out the ups and downs", t: "grower" },
      { l: "Depends entirely on the opportunity", t: "analyst" },
    ],
  },
  {
    text: "Which sentence sounds most like you?",
    opts: [
      { l: '"I just want my money safe and growing a little."', t: "saver" },
      { l: '"I want a plan to reach specific goals."', t: "builder" },
      { l: '"I\'m fine with ups and downs for bigger growth."', t: "grower" },
      { l: '"I like understanding exactly what I\'m investing in."', t: "analyst" },
    ],
  },
];

const RES = {
  saver: {
    icon: "🛡️",
    title: "The Cautious Saver",
    desc: "You value stability. Explore how an emergency fund and a budget can help you manage unexpected expenses.",
    links: [
      { s: "emergency-fund-planning-guide", l: "Emergency Fund Planning Guide" },
      { s: "tax-saving-india-guide", l: "Tax Saving in India: Beginner Guide" },
    ],
  },
  builder: {
    icon: "🎯",
    title: "The Steady Builder",
    desc: "You like to work towards specific goals. Explore how investment timelines and monthly contributions fit together.",
    links: [
      { s: "how-to-start-a-sip-in-india", l: "How to Start a SIP in India" },
      { s: "mutual-funds-for-beginners-complete-guide", l: "Mutual Funds for Beginners" },
    ],
  },
  grower: {
    icon: "🌱",
    title: "The Growth Seeker",
    desc: "You are comfortable exploring long-term growth and its risks. These guides cover how to assess companies and compare funds.",
    links: [
      { s: "fundamental-analysis-stock-market-india", l: "How to Analyse a Stock Before Buying" },
      { s: "mutual-funds-for-beginners-complete-guide", l: "Mutual Funds: Complete Guide" },
    ],
  },
  analyst: {
    icon: "📊",
    title: "The Hands-On Investor",
    desc: "You don't just want to invest — you want to understand what you're investing in. You'd enjoy going deeper into company analysis and market mechanics.",
    links: [
      { s: "fundamental-analysis-stock-market-india", l: "Fundamental Analysis: Beginner Guide" },
      { s: "tax-saving-india-guide", l: "Tax Saving: Complete Guide" },
    ],
  },
};

let ans = [];
let step = 0;

function quizStart() {
  ans = [];
  step = 0;
  document.getElementById("quiz-intro-view").style.display = "none";
  document.getElementById("quiz-result-view").style.display = "none";
  document.getElementById("quiz-question-view").style.display = "block";
  quizRender();
}
function quizRender() {
  const q = QS[step];
  get("quiz-progress").setAttribute("aria-label", "Question " + (step + 1) + " of " + QS.length);
  document.getElementById("quiz-progress").innerHTML = QS.map(
    (_, i) => `<div class="quiz-progress-dot ${i <= step ? "done" : ""}"></div>`
  ).join("");
  document.getElementById("quiz-question-text").textContent = q.text;
  document.getElementById("quiz-options").innerHTML = q.opts
    .map((o) => `<button class="quiz-option" onclick="quizAns('${o.t}')">${o.l}</button>`)
    .join("");
}
function quizAns(t) {
  ans.push(t);
  step++;
  if (step < QS.length) {
    quizRender();
  } else {
    const c = {};
    ans.forEach((t) => {
      c[t] = (c[t] || 0) + 1;
    });
    let w = ans[0];
    let m = 0;
    Object.keys(c).forEach((t) => {
      if (c[t] > m) {
        m = c[t];
        w = t;
      }
    });
    const r = RES[w];
    document.getElementById("quiz-question-view").style.display = "none";
    document.getElementById("quiz-result-view").style.display = "block";
    document.getElementById("quiz-result-icon").textContent = r.icon;
    document.getElementById("quiz-result-title").textContent = r.title;
    document.getElementById("quiz-result-desc").textContent = r.desc;
    document.getElementById("quiz-result-links").innerHTML = r.links
      .map((l) => `<a href="/articles/${l.s}">${l.l}</a>`)
      .join("");
  }
}

window.quizStart = quizStart;
window.quizAns = quizAns;

if(get('calculators')){
  const calculations={sip:calcSIP,emi:calcEMI,fd:calcFD,ci:calcCI,retire:calcRetire,tax:calcTax,goal:calcGoal};
  Object.assign(window,{calcSIP,calcEMI,calcFD,calcCI,calcRetire,calcTax,calcGoal,setGoalPreset});
  function activate(key){
    if(!Object.hasOwn(calculations,key))return;
    all('.calc-tab').forEach(t=>{
      const on=t.dataset.calc===key;
      t.setAttribute('aria-pressed',on);
      t.classList.toggle('active',on);
    });
    all('.calc-panel').forEach(p=>p.classList.toggle('active',p.id==='calc-'+key));
  }
  all('.calc-tab').forEach(t=>{
    t.setAttribute('aria-controls','calc-'+t.dataset.calc);
    t.onclick=()=>{
      activate(t.dataset.calc);
      history.replaceState(null,'','#calc-'+t.dataset.calc);
    };
  });
  all('.calc-result').forEach(r=>r.setAttribute('aria-live','polite'));
  all('#goal-amount,#goal-years').forEach(input=>input.addEventListener('input',()=>{
    all('.goal-preset-btn').forEach(b=>b.classList.toggle('active',b.dataset.amount===get('goal-amount').value&&b.dataset.years===get('goal-years').value));
  }));
  function fromHash(){
    if(location.hash.startsWith('#calc-')){
      activate(location.hash.slice(6));
      get('calculators').scrollIntoView({behavior:'instant'});
    }
  }
  Object.values(calculations).forEach(fn=>fn());
  activate('sip');
  fromHash();
  window.addEventListener('hashchange',fromHash);
  all('.submenu a[href*="#calc-"]').forEach(a=>a.addEventListener('click',e=>{
    e.preventDefault();
    history.pushState(null,'',a.hash);
    fromHash();
    document.querySelector('.calc-tab.active').focus({preventScroll:true});
  }));
}

// Load the supplied EmailJS client only when a visitor submits the form.
const contact=get('contact-form');
if(contact) contact.onsubmit=async e=>{
  e.preventDefault();
  const btn=get('submit-btn'), status=get('send-status');
  const val=id=>get('contact-'+id).value.trim();
  const name=val('name'), email=val('email'), subject=val('subject'), message=val('message');
  if(!name||!message){status.textContent='Please enter your name and a message.';return;}
  btn.disabled=true;
  btn.textContent='Sending…';
  status.textContent='';
  try{
    if(!window.emailjs)await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    });
    await window.emailjs.send('service_zrdijmu','template_eltvedk',{name,email,title:subject,subject,message,from_name:name,from_email:email},{publicKey:'UN1sJf3e19P82aMNe'});
    contact.reset();
    status.textContent='Message sent. Thank you for getting in touch.';
  }catch{
    const fallback=document.createElement('a');
    fallback.href='mailto:financehubindia2026@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message+'\n\n'+name);
    fallback.textContent='Open your email app to send it directly.';
    status.replaceChildren('Could not deliver the message. ',fallback);
  }finally{
    btn.disabled=false;
    btn.textContent='Send message';
  }
};

const placements=all('[data-placement]');
const preview=placements.length>0 && new URLSearchParams(location.search).get('ad-preview')==='1';

// These are local layout samples only. Never insert a Google tag in preview mode.
function showPlacements(){
  const labels={
    'home-hero':['Hero','Responsive banner'],
    'home-guides':['Featured guides','Horizontal display'],
    'home-calculators':['Calculators','Responsive banner'],
    'article-sidebar':['Sidebar','300 × 250 display'],
    'article-middle':['Middle','In-article'],
    'article-end':['End','Multiplex']
  };
  document.querySelector('meta[name="robots"]').content='noindex,follow';
  const home=document.body.classList.contains('homepage');
  const nav=document.createElement('nav');
  nav.className='placement-nav';
  nav.setAttribute('aria-label','Ad preview');
  function link(title,url){
    const a=document.createElement('a');
    a.textContent=title;
    a.href=url;
    nav.append(a);
  }
  const title=document.createElement('strong');
  title.textContent='Ad preview';
  nav.append(title);
  for(const [key,[position,format]] of Object.entries(labels)){
    const box=get('ad-'+key);
    if(!box)continue;
    link(position,'#'+box.id);
    const sample=document.createElement('div');
    sample.className='placement-sample';
    const type=document.createElement('b');
    type.textContent=format;
    sample.append(type,'Preview only');
    box.append(sample);
    box.hidden=false;
  }
  link(home?'Article preview':'Home preview',(home?'/articles/50-30-20-budget-rule':'/')+'?ad-preview=1');
  link('Exit preview',location.pathname);
  get('main-content').prepend(nav);
}
if(preview)showPlacements();

// Called once on the production site after consent and a successful script load.
function requestPlacements(client){
  for(const box of placements){
    if(!box.dataset.unit || !box.hidden)continue;
    const kind=box.dataset.placement;
    const unit=document.createElement('ins');
    unit.className='adsbygoogle';
    unit.dataset.adClient=client;
    unit.dataset.adSlot=box.dataset.unit;
    unit.style.display='block';
    if(kind==='article-sidebar'){
      unit.style.width='300px';
      unit.style.height='250px';
    }else if(kind==='article-middle'){
      unit.style.textAlign='center';
      unit.dataset.adLayout='in-article';
      unit.dataset.adFormat='fluid';
      unit.dataset.fullWidthResponsive='false';
    }else if(kind==='article-end'){
      unit.dataset.adFormat='autorelaxed';
    }else{
      unit.dataset.adFormat='horizontal';
      unit.dataset.fullWidthResponsive='true';
    }
    // Give responsive units real, visible dimensions before requesting an ad.
    box.hidden=false;
    if(box.clientWidth < (kind==='article-sidebar'?300:250)){
      box.hidden=true;
      continue;
    }
    box.append(unit);
    const observer=new MutationObserver(()=>{
      box.hidden=unit.dataset.adStatus==='unfilled';
    });
    observer.observe(unit,{attributes:true,attributeFilter:['data-ad-status']});
    try{
      (window.adsbygoogle=window.adsbygoogle||[]).push({});
      // A blocked or stalled library may never report a status. Leave rendered units alone.
      setTimeout(()=>{
        if(!unit.dataset.adStatus && !unit.childElementCount){
          observer.disconnect();
          box.hidden=true;
          unit.remove();
        }
      },20000);
    }catch{
      observer.disconnect();
      box.hidden=true;
      unit.remove();
    }
  }
}

// Keep publisher verification static. Load optional services only after the visitor opts in.
function privacyControls(){
  const box=get('privacy-options');
  const key='financehub:optional-services';
  let initial;
  try{initial=localStorage.getItem(key);}catch{}
  const production=location.hostname==='financehub-india.vercel.app';
  let enabled=false;
  function loadScript(src,external=false,onLoad){
    const script=document.createElement('script');
    script.async=true;
    if(external)script.crossOrigin='anonymous';
    if(onLoad)script.addEventListener('load',onLoad,{once:true});
    script.src=src;
    document.head.append(script);
  }
  function enable(){
    if(!production || preview || enabled) return;
    enabled=true;
    const measurement=document.body.dataset.measurement;
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('js',new Date());
    gtag('config',measurement);
    loadScript('https://www.googletagmanager.com/gtag/js?id='+measurement);
    if(document.body.dataset.adPage==='true'){
      const client=document.querySelector('meta[name="google-adsense-account"]').content;
      loadScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client,true,()=>{
        if(enabled)requestPlacements(client);
      });
    }
    loadScript('/_vercel/insights/script.js');
    loadScript('/_vercel/speed-insights/script.js');
  }
  function choose(value){
    try{localStorage.setItem(key,value);}catch{}
    box.hidden=true;
    if(value==='yes') enable();
    else if(enabled){
      enabled=false;
      location.reload();
    }
  }
  get('optional-yes').onclick=()=>choose('yes');
  get('optional-no').onclick=()=>choose('no');
  get('privacy-open').onclick=()=>{box.hidden=false;get('optional-no').focus({preventScroll:true});};
  if(initial==='yes')enable();
  else if(initial!=='no' && !preview)box.hidden=false;
}
privacyControls();

// Hands-on examples on corresponding guides. No worksheet inputs leave the page.
function showWorksheet(box){
  const examples={
    split:{
      title:'Try the 50/30/20 split',fields:[['Monthly take-home pay',50000],['Your essential spending',28000]],
      calculate([pay,bills]){
        const delta=bills-pay*.5;
        return 'With '+fmtS(pay)+' of take-home pay, the example split is '+fmtS(pay*.5)+' for needs, '+fmtS(pay*.3)+' for wants and '+fmtS(pay*.2)+' for saving. Your essentials are '+(delta===0?'exactly half your pay.':fmtS(Math.abs(delta))+(delta>0?' above':' below')+' the example allowance. This is a comparison, not a target you must meet.');
      }},
    reserve:{
      title:'How many months would your savings cover?',fields:[['Essential monthly costs',24000],['Accessible savings',90000]],
      calculate([bills,savings]){
        if(!bills)return 'Enter your monthly costs to estimate the number of months covered.';
        const delta=bills*6-savings;
        return 'Your savings cover '+(savings/bills).toFixed(1)+' months at this spending level. A six-month example would require '+fmtS(bills*6)+'. You are '+(delta===0?'at that amount.':fmtS(Math.abs(delta))+(delta>0?' below':' above')+' that amount.');
      }},
    room:{
      title:'Check your monthly headroom',fields:[['Monthly take-home pay',50000],['Living costs and bills',30000],['Existing loan payments',7500],['Planned contribution',5000]],
      calculate([income,costs,loans,plan]){
        const remaining=income-costs-loans-plan;
        return 'After bills and loans, your balance is '+fmtS(income-costs-loans)+'. Adding the planned contribution '+(remaining>=0?'leaves '+fmtS(remaining)+' for other expenses.':'creates a shortfall of '+fmtS(-remaining)+'.')+' Try including one-twelfth of annual bills in your monthly costs.';
      }},
    units:{
      title:'Compare two monthly purchases',fields:[['Amount invested each month',3000],['First NAV',50],['Second NAV',40]],
      calculate([deposit,a,b]){
        if(!a||!b||!deposit)return 'Enter positive values for both NAVs and the investment.';
        const units=deposit/a+deposit/b;
        return 'Month one buys '+(deposit/a).toFixed(3)+' units and month two buys '+(deposit/b).toFixed(3)+'. Divide the '+fmtS(2*deposit)+' invested by '+units.toFixed(3)+' total units to get an average cost of ₹'+(2*deposit/units).toFixed(2)+' per unit. This example excludes taxes and transaction charges.';
      }},
    gap:{
      title:'Put a monthly amount on your goal',fields:[['Goal amount',200000],['Already set aside',50000],['Months remaining',24]],
      calculate([goal,saved,months]){
        if(saved>=goal)return 'The savings entered already cover this goal.';
        if(!months||!Number.isInteger(months))return 'Enter a whole number of months greater than zero.';
        return 'The gap is '+fmtS(goal-saved)+'. Ignoring returns, that works out to '+fmtS(Math.ceil((goal-saved)/months))+' per month, rounded up. Allowing six more months would lower that to '+fmtS(Math.ceil((goal-saved)/(months+6)))+' per month.';
      }}
  };
  const example=examples[box.dataset.exercise];
  if(!example)return;
  box.hidden=false;
  const title=document.createElement('h2'),grid=document.createElement('div'),result=document.createElement('p');
  title.textContent=example.title;
  result.setAttribute('aria-live','polite');
  box.append(title,grid,result);
  const fields=example.fields.map(([caption,initial])=>{
    const label=document.createElement('label'),field=document.createElement('input');
    const months=caption.startsWith('Months');
    label.textContent=caption+(months?'':' (₹)');
    field.type='number';field.min='0';field.max=months?'1200':'10000000000';field.step=months?'1':'0.01';field.value=initial;
    label.append(field);grid.append(label);
    return field;
  });
  function render(){
    if(fields.some(f=>!f.value||!f.validity.valid)){result.textContent='Check each amount and enter a valid number in every field.';return;}
    result.textContent=example.calculate(fields.map(f=>Number(f.value)));
  }
  grid.oninput=render;
  render();
}
all('.worksheet').forEach(showWorksheet);
