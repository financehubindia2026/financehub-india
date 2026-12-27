// Build a standalone public directory from the repository's existing editorial outputs.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {ROOT,SITE_URL} from '../scripts/lib/config.js';

process.chdir(ROOT);
const read = file => fs.readFileSync(file,'utf8');
const tpl = name => read('theme/'+name+'.tpl');
const out = (name,content) => {
  assert(!name.includes('..') && !path.isAbsolute(name));
  fs.mkdirSync(path.dirname('dist/'+name),{recursive:true});
  fs.writeFileSync('dist/'+name,content);
};
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const clean = s=>s.replace(/\/index\.html(?=$|[?#])/g,'/').replace(/\.html(?=$|[?#])/g,'').replace(/\/$/,'')||'/';
const parts = read('partials/head.html');
const publisher=parts.match(/ca-pub-\d{16}/)?.[0];
const ga=parts.match(/G-[A-Z0-9]{10}/)?.[0];
assert(publisher && ga && read('ads.txt').includes(publisher.slice(3)), 'Check the Google publisher ID in ads.txt and partials/head.html');
const units=JSON.parse(read('theme/placements.json'));
function placement(name){
  const id=units[name];
  assert(typeof id==='string' && (id==='' || /^\d{1,12}$/.test(id)), 'Expected an empty string or a numeric AdSense unit ID for '+name);
  return `<div hidden id="ad-${name}" class="placement" data-placement="${name}"${id?' data-unit="'+id+'"':''} role="region" aria-label="Advertisement"><span class="placement-label" aria-hidden="true">Advertisement</span></div>`;
}

// Break at the section boundary nearest the midpoint, never inside a paragraph, table or list.
function placeArticleAds($,content){
  const children=content.find('article.article-prose').children().toArray();
  const lengths=children.map(el=>$(el).text().trim().length);
  const half=lengths.reduce((n,count)=>n+count,0)/2;
  let best, distance=Infinity, offset=0;
  children.forEach((el,i)=>{
    if(i>0 && el.name==='h2' && !/^h[1-6]$/.test(children[i-1].name) && Math.abs(offset-half)<distance){
      best=el;
      distance=Math.abs(offset-half);
    }
    offset+=lengths[i];
  });
  assert(best,'Article needs a section break for the in-article placement');
  $(best).before(placement('article-middle'));
  content.find('.article-body-col > .author-box').after(placement('article-end'));
  content.find('aside.sidebar').append(placement('article-sidebar'));
}
fs.rmSync('dist',{recursive:true,force:true});
for(const file of ['ads.txt','favicon.ico','apple-touch-icon.png','icon-192.png','icon-512.png','logo.png','og-image.png','css/style.css','theme/growth.webp','theme/growth-night.webp','theme/guides.webp','theme/inter.woff2','theme/inter-license.txt','theme/site.css','theme/site.js','theme/site.webmanifest']){
  out(path.basename(file),fs.readFileSync(file));
}

const items = JSON.parse(read('search.json')).map(entry=>{
  assert(/^\/articles\/[a-z0-9-]+\.html$/.test(entry.url));
  assert(fs.existsSync(entry.url.slice(1)),entry.url);
  return {...entry,url:clean(entry.url)};
});
const byPath = new Map(items.map(it=>[it.url,it]));
assert.equal(byPath.size,items.length);
const header=tpl('header').replaceAll('{{count}}',items.length);
const footer=tpl('footer');
const topicDOM=load(tpl('topics'),null,false);
const categories=new Map();
topicDOM('.topic').each((_,el)=>{
  const a=topicDOM(el);
  const category=a.find('b').text();
  const matches=items.filter(it=>it.category===category);
  a.find('small').text(matches.length+' guides');
  categories.set(category,{url:a.attr('href'),symbol:topicDOM.html(a.find('.symbol')),matches});
});
const topics=topicDOM.html();
const list=[];
const publisherMeta='<meta name="google-adsense-account" content="'+publisher+'">';
function render(file,{title,desc,body,current='',index=true,article=false,schema=[],ads=false}){
  const url=SITE_URL+clean('/'+file);
  if(index)list.push(url);
  const html=`<!doctype html>
<html lang="en-IN" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Kalyan Kumar R">
<meta name="theme-color" content="#155eec">
<meta name="robots" content="${index?'index':'noindex'},follow">
${publisherMeta}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/og-image.png">
<meta property="og:type" content="${article?'article':'website'}">
<meta property="og:site_name" content="FinanceHub India">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="FinanceHub India" href="/rss.xml">
<link rel="preload" as="font" type="font/woff2" href="/inter.woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/site.css">
${schema.map(record=>'<script type="application/ld+json">'+JSON.stringify(record).replaceAll('<','\\u003c')+'</script>').join('\n')}
<script>try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>
</head>
<body class="${file==='index.html'?'homepage':'innerpage'}" data-measurement="${ga}" data-ad-page="${ads}">
${header.replace('{{current}}',current)}
<main id="main-content">${body}</main>
${footer}
</body></html>\n`;
  out(file,html);
}
const home=tpl('home').replace('{{topics}}',topics).replaceAll('{{count}}',items.length)
  .replace(/{{(home-[a-z]+)}}/g,(_,name)=>placement(name));
render('index.html',{title:'FinanceHub India – Personal Finance Guides & Calculators',desc:'Browse '+items.length+' guides on money in India. Compare SIPs, calculate loan payments, plan savings and explore your investing style.',current:'home',body:home,ads:true,
  schema:[{'@context':'https://schema.org','@type':'WebSite',name:'FinanceHub India',url:SITE_URL+'/',inLanguage:'en-IN'}]});
render('about.html',{title:'About FinanceHub India',desc:'Meet Kalyan Kumar R and read how FinanceHub India prepares its guides, handles corrections and explains calculator assumptions.',body:tpl('about'),current:'about'});
render('archive/market-june-2026.html',{title:'Market overview, 26 June 2026 | FinanceHub India',desc:'A historical snapshot from June 2026.',body:tpl('market'),index:false,current:'guides'});
const searchIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>';
const filters=`<div class="filters"><label class="search-field">${searchIcon}<input type="search" id="filter" aria-label="Search all guides" placeholder="Search by topic or keyword"></label><select id="category-filter" aria-label="Category"><option value="">All categories</option>${[...categories.keys()].map(c=>'<option>'+esc(c)+'</option>').join('')}</select></div>`;
function cards(file,title,matches,desc,extra='',index=false){
  assert(matches.length>0,file);
  const body=`<section class="list-intro"><div class="wrap"><div class="breadcrumbs"><a href="/">Home</a> / <a href="/guides">Guides</a></div>
  <h1>${esc(title)}</h1>${extra}</div></section>
  <section class="wrap library"><div class="directory-head"><div class="guide-count" role="status">${matches.length} guide${matches.length===1?'':'s'}</div><button id="clear" hidden>Clear filters</button></div>
  <div class="readcards">${matches.map(it=>`<a class="readcard" data-group="${esc(it.category)}" href="${it.url}"><div>${categories.get(it.category).symbol}${esc(it.category)}</div><h2>${esc(it.title)}</h2><p>${esc(it.description)}</p></a>`).join('')}</div></section>
  <section class="wrap band"><div class="section-head"><h2>Explore by category</h2></div>${topics}</section>`;
  render(file,{title:title+' | FinanceHub India',desc,body,current:'guides',index});
}
cards('guides.html','All finance guides',items,'Search the FinanceHub India guide library by topic, or narrow your results by category.',filters,true);
const intros={
  'Mutual Funds':['Mutual fund guides','What happens after you set up a monthly investment? Start with how a fund prices its units, then compare fees and see how your time horizon changes the result.','how-mutual-fund-nav-works','How fund units work','sip','Try the SIP calculator'],
  'Stock Market':['Stock market guides','Follow a share from the day a company lists it to the day an investor sells it. Learn to read a company’s accounts and compare its performance with an index.','what-is-share-market-india','Start with the share market','ci','Explore compound growth'],
  'Personal Finance':['Personal finance guides','Plan a month around your take-home pay. Sort bills, day-to-day spending and savings, then see how an unexpected expense would change the plan.','50-30-20-budget-rule','Try a monthly budget','emi','Check loan payments'],
  'Tax Saving':['Tax saving guides','Compare two salary calculations with the same gross pay. Check which deductions you can actually claim and keep the tax year in view when reading older examples.','old-tax-regime-vs-new-tax-regime','Compare the regimes','tax','Estimate salary tax'],
  'Banking':['Banking guides','Choose a payment method for a transfer, understand how deposits earn interest and work out which account features matter for the way you bank.','neft-vs-rtgs-vs-imps-vs-upi','Compare transfer methods','fd','Estimate a fixed deposit'],
  'Insurance':['Insurance guides','Read a policy from the point of view of a claim. Look for who is covered, what is excluded and which documents you would need to submit.','insurance-claim-process-guide','Walk through a claim'],
  'Financial Planning':['Financial planning guides','Give a savings goal a date and an amount. Compare what you can set aside each month with what the goal would require, and see how an extra year changes the calculation.','smart-financial-goals-guide','Define a measurable goal','goal','Use the goal planner']
};
for(const [category,c] of categories){
  const [heading,desc,slug,label,tool,toolLabel]=intros[category];
  cards(c.url.slice(1)+'.html',heading,c.matches,desc,`<p class="category-intro">${esc(desc)}</p><div class="start-reading"><a href="/articles/${slug}">${label}</a>${tool?`<a href="/#calc-${tool}">${toolLabel}</a>`:''}</div>`,true);
}
// Tag pages remain reachable from the reading experience, but do not compete with guides for indexing.
for(const name of fs.readdirSync('tag').filter(f=>f.endsWith('.html'))){
  const $=load(read('tag/'+name));
  const links=$('.pillar-card h3 a').toArray().map(el=>clean(new URL($(el).attr('href'),SITE_URL+'/tag/'+name).pathname));
  cards('tag/'+name,$('h1').first().text(),links.map(link=>byPath.get(link)),'FinanceHub India guides on '+$('h1').text().replace('#','')+'.');
}
const yearGroups=new Map();
for(const it of items){ const y=it.date.slice(0,4); if(!yearGroups.has(y))yearGroups.set(y,[]); yearGroups.get(y).push(it); }
for(const [year,group] of yearGroups)cards('archive/'+year+'.html',year+' archive',group,'Finance guides published in '+year+'.');
cards('archive/index.html','Article archive',items,'Previously published guides and market notes.','<div class="start-reading">'+[...yearGroups.keys()].map(y=>'<a href="/archive/'+y+'">'+y+' guides</a>').join('')+'<a href="/archive/market-june-2026">Market overview from 26 June 2026</a></div>');

// Preserve the editorial body, FAQ answers and original dates. Replace only the old page shell.
function articlePage(file, article){
  const $=load(read(file));
  const hero=$('body > section.article-hero');
  const content=$('body > div.container');
  assert.equal(content.find('.article-prose').length,1,file);
  const schema=$('script[type="application/ld+json"]').toArray().map(el=>{
    const data=JSON.parse($(el).text().replace(/\.html(?=")/g,''));
    if(data['@type']==='Article') data.author={'@type':'Person',name:'Kalyan Kumar R',url:SITE_URL+'/about'};
    return data;
  });
  $('.article-hero-tag, .sidebar-widget:has(.ad-placeholder), .ad-placeholder').remove();
  $('details.toc-widget').removeAttr('open');
  $('.article-hero-meta span').each((_,el)=>$(el).text($(el).text().replace(/📅 |⏱ ?|✍️ /gu,'').replace(/^Financehub India$/i,'Kalyan Kumar R')));
  $('.author-box > div > div:first-child').text('Kalyan Kumar R');
  $('.author-box > div:first-child').text('KK');
  content.find('[id="main-content"]').removeAttr('id');
  $('a[href]').each((_,el)=>{
    const a=$(el), href=a.attr('href');
    if(href.startsWith('#')||href.startsWith('mailto:')) return;
    const u = new URL(href,SITE_URL+'/'+file);
    if(u.origin===SITE_URL) a.attr('href',clean(u.pathname)+u.search+u.hash);
    else if(a.closest('.share-buttons').length) a.attr('href',href.replaceAll('.html&','&').replace(/\.html$/,''));
    if(a.hasClass('btn'))a.text(a.text().replace(/^←\s*|\s*→$/g,''));
  });
  if(file==='privacy-policy.html'){
    hero.find('.article-hero-meta span:first-child').text('Updated December 2026');
    $('#information-we-collect + p').text('The calculators and investor quiz run in your browser. When you send us a message, EmailJS processes the contact details, topic and text you enter so we can respond. Please keep financial account details out of your message.');
    $('#how-we-use-cookies + p').text('We use local storage to remember your theme and privacy choices. Optional Google Analytics and advertising scripts run only if you choose Allow. You can change your choice in the footer or clear stored browser data.');
    $('#third-party-services + p').text('Vercel hosts the website and may process technical information when serving pages. With your permission, we use Google Analytics to measure how readers use this site and Vercel’s analytics and performance tools to understand how pages load.');
    $('#advertising + p').text('If you choose Allow, we may load Google AdSense on the homepage and individual finance guides. Google and its advertising partners may use cookies and identifiers to personalise ads. Choose Decline to browse without those optional scripts.');
    $('#data-security + p').text('We use the contact information you supply to respond to your question. Do not include passwords, account numbers, card details or sensitive personal documents.');
  }
  const title=$('title').first().text(),desc=$('meta[name="description"]').attr('content');
  if(article){
    placeArticleAds($,content);
    const slug=path.basename(file,'.html');
    const worksheets={
      '50-30-20-budget-rule':'split', 'personal-budget-guide':'split',
      'emergency-fund-planning-guide':'reserve', 'how-much-invest-in-sip-every-month':'room',
      'how-to-start-a-sip-in-india':'units','how-mutual-fund-nav-works':'units',
      'debt-management-strategies':'room','debt-free-living-guide':'room',
      'goal-based-investing-guide':'gap','smart-financial-goals-guide':'gap',
      'what-is-recurring-deposit-rd':'gap','best-saving-habits':'gap'
    };
    if(worksheets[slug]) content.find('.article-prose').before('<section class="worksheet" data-exercise="'+worksheets[slug]+'" hidden></section>');
  }
  render(file,{title,desc,body:$.html(hero)+$.html(content),current:article?'guides':'',article,schema,ads:article});
}
for(const it of items)articlePage(it.url.slice(1)+'.html',true);
for(const file of ['privacy-policy.html','terms-of-use.html','disclaimer.html'])articlePage(file,false);
out('search.json',JSON.stringify(items));
out('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+SITE_URL+'/sitemap.xml\n');
out('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+list.sort().map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>\n');
out('rss.xml',read('rss.xml').replace(/\.html(?=<)/g,'').replace('personal finance guides, market data, and calculators','personal finance guides and calculators').replace('Personal finance guides, market data, and calculators','Personal finance guides and calculators'));
console.log('Built '+items.length+' articles and '+categories.size+' categories. '+list.length+' canonical URLs in sitemap.');
