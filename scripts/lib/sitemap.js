// List only public, canonical, indexable routes. Tag and archive pages use noindex.
import fs from 'node:fs';
import { PATHS, SITE_URL } from './config.js';

export function generateSitemap({articles, categories}) {
  const routes = new Map(['/', '/guides', '/about', '/disclaimer', '/privacy-policy', '/terms-of-use'].map(url=>[url,null]));
  for (const category of categories) routes.set('/category/'+category.slug,null);
  for (const article of articles) routes.set('/articles/'+article.slug,article.updated || article.date);
  const entries = [...routes.keys()].sort().map(url=>{
    const date=routes.get(url);
    return '<url><loc>'+SITE_URL+url+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>';
  });
  fs.writeFileSync(PATHS.sitemap, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.join('\n')+'\n</urlset>\n');
  return entries.length;
}
