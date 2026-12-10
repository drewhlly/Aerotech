import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const jsUrl = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
const tsUrl = code => jsUrl(stripTypeScriptTypes(code));
const seoUrl = tsUrl(read('src/lib/seo.ts'));
const insightsUrl = tsUrl(read('src/lib/insights.ts'));
const rewriteImports = source => source.replaceAll('@/lib/seo', seoUrl).replaceAll('@/lib/insights', insightsUrl);
const {siteUrl,pageMetadata} = await import(seoUrl);
const {insights} = await import(insightsUrl);
const {default:sitemap} = await import(tsUrl(rewriteImports(read('src/app/sitemap.ts'))));
const {default:robots} = await import(tsUrl(rewriteImports(read('src/app/robots.ts'))));

test('root defaults are non-indexable without a homepage canonical', async () => {
  const source=read('src/app/layout.tsx');
  const declaration=source.match(/^export const metadata.*$/m)?.[0];
  assert.ok(declaration, 'root metadata declaration missing');
  const {metadata}=await import(tsUrl("import {siteUrl} from '"+seoUrl+"';"+declaration));
  assert.equal(metadata.metadataBase.href,new URL(siteUrl).href);
  assert.equal(metadata.robots.index,false);
  assert.equal(metadata.robots.googleBot.index,false);
  assert.equal(metadata.alternates?.canonical,undefined);
  assert.equal(metadata.openGraph?.url,undefined);
});

test('public pages keep distinct canonical URLs and opt in to indexing', () => {
  const paths=['about','careers','contact','cookies','install','privacy','solutions','terms','insights','locations'];
  for(const [file,path] of [['(public)/page.tsx','/'],['(public)/pricing/layout.tsx','/pricing'],['support/page.tsx','/support'],...paths.map(slug=>['(public)/'+slug+'/page.tsx','/'+slug])]){
    const metadata=read('src/app/'+file).match(/^export const metadata=pageMetadata\(.*\);$/m)?.[0];
    assert.ok(metadata?.endsWith(",'"+path+"');"),path);
    const details=pageMetadata('Public title','Public description',path);
    assert.equal(details.alternates.canonical,new URL(path,siteUrl).href);
    assert.equal(details.robots.index,true);
  }
});

test('sitemap retains current marketing URLs and adds Insights, all articles and Locations without duplicates', () => {
  const actual=sitemap().map(({url})=>url);
  const expected=['/','/careers','/pricing','/solutions','/about','/contact','/privacy','/terms','/cookies','/support','/install','/locations','/insights',...insights.map(({slug})=>'/insights/'+slug)];
  assert.deepEqual(new Set(actual),new Set(expected.map(path=>new URL(path,siteUrl).href)));
  assert.equal(new Set(actual).size,actual.length);
  assert.equal(sitemap().find(x=>x.url===new URL('/careers',siteUrl).href).changeFrequency,'daily');
});

const extractMetadata = source => source.match(/^export async function generateMetadata[\s\S]+?(?=^export default)/m)?.[0];

test('unavailable articles and jobs are noindex and have no substitute canonical', async () => {
  const prefix = "import {pageMetadata} from '"+seoUrl+"';";
  const insightDeclaration=extractMetadata(read('src/app/(public)/insights/[slug]/page.tsx'));
  assert.ok(insightDeclaration);
  const article=await import(tsUrl(prefix+"import {insights} from '"+insightsUrl+"';"+insightDeclaration));
  const jobDeclaration=extractMetadata(read('src/app/(public)/careers/[id]/page.tsx'));
  assert.ok(jobDeclaration);
  const job=await import(tsUrl(prefix+"const findPublicJob=async id=>id==='known'?{id:'known',title:'Engineer',company_name:'Example',description:'Public description'}:null;const jobSlug=()=> 'engineer-known';"+jobDeclaration));
  for(const missing of [await article.generateMetadata({params:{slug:'missing'}}),await job.generateMetadata({params:{id:'missing'}})]){
    assert.equal(missing.robots.index,false);
    assert.equal(missing.alternates?.canonical,undefined);
  }
  const slug=insights[0].slug;
  const currentArticle=await article.generateMetadata({params:{slug}});
  const currentJob=await job.generateMetadata({params:{id:'known'}});
  assert.equal(currentArticle.alternates.canonical,new URL('/insights/'+slug,siteUrl).href);
  assert.equal(currentJob.alternates.canonical,new URL('/careers/engineer-known',siteUrl).href);
  assert.equal(currentArticle.robots.index,true);
  assert.equal(currentJob.robots.index,true);
});

test('private and transactional routes stay outside the sitemap and keep existing metadata safeguards', () => {
  const privatePaths=['/api/','/auth/','/dashboard/','/employee','/applicant','/admin','/support-console','/billing','/meet','/aerochat'];
  for(const path of privatePaths) assert.ok(robots().rules.disallow.includes(path),path);
  for(const {url} of sitemap()) assert.ok(!privatePaths.some(path=>new URL(url).pathname.startsWith(path)),url);
  assert.ok(!sitemap().some(({url})=>new URL(url).pathname==='/pricing/checkout'));
  assert.match(read('src/app/(public)/pricing/checkout/page.tsx'),/['"]\/pricing\/checkout['"],false\)/);
  assert.match(read('src/lib/route-metadata.ts'),/pageMetadata\([\s\S]*?,false\)/);
});
