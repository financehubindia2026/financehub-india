import assert from 'node:assert/strict';
import fs from 'node:fs';
import {load} from 'cheerio';
import {SITE_URL} from '../scripts/lib/config.js';
const read = file=>fs.readFileSync(file,'utf8');
const files=fs.readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync('dist/'+f).isFile());
const routes=new Map(files.map(f=>['/'+f.replace(/(?:^|\/)index\.html$/,'').replace(/\.html$/,''),f]));
const idMap=new Map(), links=new Set(), indexable=new Set(), content=new Set();
const pub=read('ads.txt').match(/pub-\d{16}/)[0];
const units=JSON.parse(read('theme/placements.json'));
assert.equal(read('dist/ads.txt'),read('ads.txt'));
assert.match(read('dist/ads.txt'),/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\s*$/);
assert.match(read('dist/robots.txt'),/Allow: \/\n/);
let worksheets=0,placements=0;
for(const [route,f] of routes){
  if(!f.endsWith('.html'))continue;
  const raw=read('dist/'+f);
  assert(!/chatgpt\.site|\{\{|YOUR_PUBLISHER/.test(raw),f);
  const $=load(raw);
  assert.equal($('h1').length,1,f);
  assert.equal($('title').length,1,f);
  assert.equal($('link[rel=canonical]').attr('href'),SITE_URL+route,f);
  assert.equal($('meta[name=google-adsense-account]').attr('content'),'ca-'+pub,f);
  const expected=route==='/'?['home-hero','home-guides','home-calculators']:
    route.startsWith('/articles/')?['article-middle','article-end','article-sidebar']:[];
  assert.equal($('body').attr('data-ad-page'),String(expected.length>0),f);
  assert.equal($('ins.adsbygoogle,script[src*="adsbygoogle"]').length,0,f);
  assert.deepEqual($('[data-placement]').toArray().map(el=>$(el).attr('data-placement')),expected,f);
  for(const name of expected){
    const el=$('#ad-'+name);
    assert(el.is('[hidden]') && el.find('.placement-label').text()==='Advertisement',f);
    assert.equal(el.attr('data-unit')||'',units[name],f);
    placements++;
  }
  if(route==='/'){
    for(const selector of ['.intro + #ad-home-hero + #categories','#articles + #ad-home-guides + #calculators','#calculators + #ad-home-calculators + #quiz']){
      assert.equal($(selector).length,1,selector);
    }
  }
  const ids=$('[id]').toArray().map(el=>el.attribs.id);
  idMap.set(route,new Set(ids));
  assert.equal(ids.length,idMap.get(route).size,f);
  if($('meta[name=robots]').attr('content').startsWith('index,'))indexable.add(SITE_URL+route);
  if(/^\/(tag|archive)(\/|$)/.test(route))assert(!indexable.has(SITE_URL+route));
  if(route.startsWith('/articles/')){
    assert.equal($('article.article-prose').length,1,f);
    const before=load(read(f));
    assert.equal($('aside.sidebar > #ad-article-sidebar').length,1,f);
    assert.equal($('.article-prose > #ad-article-middle + h2').length,1,f);
    assert.equal($('.author-box + #ad-article-end').length,1,f);
    assert($('.article-prose a[href^="https://"]').length>0,'Missing external references in '+f);
    assert.equal($('.faq-section').length,1,f);
    assert.equal($('.article-prose h2').filter((_,el)=>/^frequently asked questions$/i.test($(el).text())).length,0,f);
    const prose=$('article.article-prose').clone();
    prose.find('[data-placement]').remove();
    assert.equal(prose.text(),before('article.article-prose').text(),f);
    content.add(route);
    worksheets+=$('.worksheet').length;
  }
  $('script[type="application/ld+json"]').each((_,el)=>JSON.parse($(el).text()));
  $('a[href],link[href],script[src],img[src],form[action]').each((_,el)=>{
    const raw=el.attribs.href||el.attribs.src||el.attribs.action;
    if(!raw) return;
    const link=new URL(raw,SITE_URL+route);
    if(link.origin!==SITE_URL)return;
    assert(routes.has(link.pathname),'Missing link '+link.href+' from '+f);
    links.add(link.pathname+link.hash);
  });
}
for(const u of links){
  const [route,anchor]=u.split('#');
  if(anchor) assert(idMap.get(route)?.has(decodeURIComponent(anchor)),u);
}
const rules=JSON.parse(read('vercel.json')).redirects;
const sources=new Set();
for(const {source,destination,permanent} of rules){
  assert(!sources.has(source) && !routes.has(source) && permanent,source);
  assert(content.has(destination),'Redirect target is not an article: '+destination);
  sources.add(source);
}
for(const name of ['rss.xml','sitemap.xml','search.json'])assert.equal(read('dist/'+name),read(name),name);
const xml=load(read('dist/sitemap.xml'),{xml:true});
const urls=xml('loc').toArray().map(el=>xml(el).text());
assert.deepEqual(new Set(urls),indexable);
assert.equal(indexable.size,urls.length);
assert.deepEqual(new Set(JSON.parse(read('dist/search.json')).map(it=>it.url)),content);
assert.equal(content.size,fs.readdirSync('articles').filter(f=>f.endsWith('.html')).length);
const rss=load(read('dist/rss.xml'),{xml:true});
rss('item link').each((_,el)=>assert(content.has(new URL(rss(el).text()).pathname)));
console.log('Checked',idMap.size,'pages,',links.size,'unique local targets,',content.size,'complete articles,',worksheets,'worksheets,',placements,'ad placements and',urls.length,'sitemap URLs.');
