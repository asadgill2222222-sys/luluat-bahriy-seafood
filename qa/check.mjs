import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { dependency } from './dependencies.mjs';
import { inspectContrast } from './contrast-render.mjs';
const { chromium } = (await dependency('playwright-core')).default;
import { pages, root, serve, mobile, executablePath, decodeHero } from './server.mjs';

const files = [...pages, '404.html'];
const read = file => readFile(path.join(root, file), 'utf8');
const home = await read('index.html');
const site = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).origin;
const robots = await read('robots.txt');
const sitemap = await read('sitemap.xml');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!/^https?:\/\//.test(site) || !/^User-agent: \*$/m.test(robots) || !/^Allow: \/$/m.test(robots) ||
    /^Disallow:[ \t]*\S/mi.test(robots) || robots.match(/^Sitemap: (\S+)$/m)?.[1] !== site + '/sitemap.xml' ||
    pages.length !== 12 || new Set(pages).size !== 12 || locations.length !== pages.length ||
    pages.some(file => !locations.includes(site + '/' + (file === 'index.html' ? '' : file)))) {
  throw Error('Inconsistent page inventory, robots rules or sitemap origin');
}
if ((await stat(path.join(root, 'images/whatsapp-preview.jpg'))).size >= 300000) throw Error('Oversized preview');

const terms = [
  'AED', 'per day', 'daily rate', 'monthly rate', 'same day', 'same-day', '24/7',
  'licensed', 'licence', 'license', 'permit', 'certified', 'accredited', 'guarantee',
  'warranty', 'award', 'No\\. 1', 'best in', 'leading', 'our work', 'ves' + 'age',
  'halal', 'fresh daily', 'caught today', 'free delivery', 'talabat', 'deliveroo',
  'careem', 'noon food', 'zomato', 'healthy', 'nutrition', 'calories?', 'organic',
  'lobsters?', 'crabs?', 'midnight', 'minutes', 'dhs', 'egyptian', 'alexandria',
  'mega fish', 'iftar', 'species', 'tiktok', 'threads'
];
const banned = new RegExp('\\b(?:' + terms.join('|') + ')\\b', 'i');
const reviewCount = /(?:\d[\d,.]*\s*[kKmM]?\s*(?:Google\s+)?reviews?\b|\breviews?\s*[:(]?\s*\d|reviewCount|ratingCount)/i;
const hours = /\b(?:[01]?\d|2[0-3])(?::[0-5]\d(?:\s*[ap]\.?m\.?)?|\s*[ap]\.?m\.?)\b|openingHours|open\s+24\s+hours/i;
const rating = /(?:\b[0-5][.,]\d+\s*(?:\/\s*5|stars?|on Google)|\b4[.,]8\b|aggregateRating|ratingValue)/i;
function checkCopy(file, source, publicText = false) {
  const text = source.normalize('NFKC').replace(/\s+/g,' ');
  for (const pattern of [banned, reviewCount, hours]) {
    const match = text.match(pattern);
    if (match) throw Error(file + ' contains restricted text: ' + match[0]);
  }
  if (publicText && rating.test(text)) throw Error(file + ' contains a rating outside the closing text');
}
const urlAttribute = /\s(?:href|src|srcset|imagesrcset)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
for (const file of [...files, 'site.js', 'site.css']) {
  const source = await read(file);
  if (/mailto:|<form\b/i.test(source)) throw Error('Unexpected form or email on ' + file);
  checkCopy(file, source.replace(urlAttribute, ''), !file.endsWith('.html'));
}
const descriptions = new Set();

// Also check decoded text and attributes. Include collapsed questions and dialogs.
function pageCopy() {
  const body = document.body.cloneNode(true);
  body.querySelectorAll('script,style,svg').forEach(node => node.remove());
  const closing = body.querySelector('.closing .places');
  const scores = [...closing.querySelectorAll('span')].filter(el => el.textContent === '4.8 on Google');
  if (scores.length !== 1 || scores[0].children.length || scores[0].closest('a,button,[aria-hidden=true]')) {
    throw Error('Missing plain closing rating');
  }
  scores[0].remove();
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const content = [];
  for (let node; (node = walker.nextNode());) content.push(node.nodeValue);
  const attributes = [...document.querySelectorAll('*')].flatMap(el => [...el.attributes]
    .filter(a => /^(?:alt|title|aria-.*|data-.*alt|content)$/i.test(a.name)).map(a => a.value));
  const scripts = [...document.scripts].map(el => el.textContent);
  return { text: content.join(' '), metadata: [document.title, ...attributes, ...scripts].join('\n') };
}

const widths = [360,390,430];
const {server, origin} = await serve();
const issues = [];
let browser;

function inspectLayout() {
  const errors = [];
  const scope = document.querySelector('dialog[open]') || document.body;
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth ||
      scope.scrollWidth > scope.clientWidth) errors.push('Horizontal overflow');
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target ' + rect.width + '×' + rect.height + ' ' + el.outerHTML.slice(0,120));
  }
  const evening = document.querySelector('.closing picture');
  const photo = evening.querySelector('img');
  if (evening.hasAttribute('data-frame') || getComputedStyle(photo).objectFit !== 'cover' ||
      photo.offsetWidth !== evening.offsetWidth || photo.offsetHeight !== evening.offsetHeight)
    errors.push('Closing photo does not fit its frame');
  const footer = document.querySelector('footer');
  for (const summary of footer.querySelectorAll('summary')) {
    if (summary.getBoundingClientRect().height < 56) errors.push('Small footer summary');
  }
  for (const link of footer.querySelectorAll('a')) {
    if (link.checkVisibility() && (link.scrollWidth>link.offsetWidth+1 || link.getBoundingClientRect().right>innerWidth || link.offsetHeight>55)) errors.push('Wrapped or clipped footer link');
    if (getComputedStyle(link).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  }
  if (getComputedStyle(document.documentElement).overflowX!=='clip' || getComputedStyle(document.body).overflowX!=='clip') errors.push('Overflow policy');
  if (footer.querySelector('.big').scrollWidth > footer.querySelector('.big').clientWidth + 1) errors.push('Wordmark overflow');
  return errors;
}

async function inspectReferences({servicePage, site, pages}) {
  const errors = [];
  const urls = new Set();
  const missing = location.pathname === '/404.html';
  const canonical = site + (location.pathname === '/index.html' ? '/' : location.pathname);
  const links = document.querySelectorAll('link[rel=canonical]');
  if (links.length !== 1 || links[0].getAttribute('href') !== canonical) errors.push('Wrong canonical');
  if (missing !== !!document.querySelector('meta[name=robots][content*=noindex]')) errors.push('Indexing directive');
  if (missing && !document.querySelector('.hero a[href="/"]')) errors.push('Missing home link');
  function meta(key, expected) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const tags = document.querySelectorAll('meta[' + attr + '="' + key + '"]');
    const value = tags[0]?.content;
    if (tags.length !== 1 || !value?.trim() || (expected !== undefined && value !== expected)) errors.push('Invalid ' + key);
    return value;
  }
  const description = meta('description');
  meta('theme-color', getComputedStyle(document.documentElement).getPropertyValue('--limestone').trim());
  meta('og:type', 'website');
  meta('og:site_name', 'Luluat Bahriy Seafood Restaurant');
  meta('og:url', canonical);
  meta('og:image:width', '1200');
  meta('og:image:height', '630');
  meta('og:image:alt');
  meta('twitter:card', 'summary_large_image');
  for (const name of ['og:', 'twitter:']) {
    meta(name + 'title', document.title);
    meta(name + 'description', description);
    meta(name + 'image', site + '/images/whatsapp-preview.jpg');
  }
  const tel = 'tel:+971543747097';
  const pins = ['https://www.google.com/maps/search/?api=1&query=Luluat%20Bahriy%20Seafood%20Restaurant%20Old%20Market%20Ras%20Al%20Khaimah'];
  const account = 'https://www.instagram.com/luluatbahriy/';
  const route = location.pathname.slice(1).replace(/\.html$/, '') || 'index';
  const other = {'tel:+971503009875':'050 300 9875','tel:+97172367763':'07 236 7763'};
  const numbers = {[tel]:'054 374 7097',...route==='contact'?other:{}};
  const topic = {
    '404':"I have a question about your Home page.",
    index:"I have a question about your Home page.",
    menu:"I'd like to ask about the Menu.",
    'old-market':"I'd like to ask about a table.",
    delivery:"I'd like to order for delivery.",
    'style-inspiration':"I'd like to ask about Style inspiration.",
    about:"I'd like to ask about the story on your About page.",
    faq:"I have a question about FAQ & ordering.",
    contact:"I'd like to check the directions on your Contact page."
  }[route];
  const heading = document.querySelector('h1').textContent;
  const message = "Hello Luluat Bahriy, " + (servicePage ? "I'd like to order the " + heading + "." : topic);
  const chat = 'https://wa.me/971543747097?text='+encodeURIComponent(message).replaceAll("'",'%27');
  const allowed=[...pins,...Object.keys(numbers),account,chat];
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (url.protocol === 'tel:' && !Object.hasOwn(numbers, url.href)) errors.push('Invalid phone ' + value);
    if (/wa\.me/i.test(value) && url.href !== chat) errors.push('Invalid WhatsApp link ' + value);
    if (/instagram\.com/i.test(value) && url.href !== account) errors.push('Invalid Instagram link ' + value);
    if (url.origin === site) url = new URL(url.pathname + url.search + url.hash, location.origin);
    if (isLink && url.origin !== location.origin && !allowed.includes(url.href)) errors.push('Unverified link '+value);
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:image"],meta[property="og:url"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) {
        if (missing && !/^(?:\/|https?:\/\/|tel:)/.test(item)) errors.push('Relative 404 URL ' + item);
        checkReference(item, document.baseURI, el.tagName === 'A');
      }
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  for(const el of missing ? [] : document.querySelectorAll('.hero-copy,.hero-copy *:not(svg,path),header,header a,header button.toggle')){
    const style=getComputedStyle(el);
    if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none' || style.boxShadow!=='none' || style.borderStyle!=='none') errors.push('Box behind '+el.tagName);
  }
  const floating = document.querySelector('a.float[hidden][inert]');
  const closing = document.querySelector('.closing');
  const primary = closing.querySelector('a.primary');
  if (!floating || floating.tagName!=='A' || document.querySelectorAll('.float').length!==1 ||
      floating.getAttribute('aria-label')!=='Chat with Luluat Bahriy on WhatsApp' ||
      !floating.querySelector('svg path') || floating.querySelector('button') ||
      floating.getAttribute('href')!==chat || floating.href!==primary?.href) errors.push('Floating WhatsApp anchor');
  const chats=[...document.querySelectorAll('a[href^="https://wa.me/"]')];
  if(chats.length<3 || chats.some(a=>a.href!==chat || new URL(a.href).searchParams.get('text')!==message)) errors.push('Wrong WhatsApp prefill');
  const calls=[...document.querySelectorAll('a[href^="tel:"]')];
  if (calls.filter(a=>a.href===tel).length<3 || calls.some(a=>!numbers[a.href]||!a.textContent.includes(numbers[a.href]))) errors.push('Unexpected telephone');
  for(const [href,number] of Object.entries(other)){
    const list=calls.filter(a=>a.href===href);
    if(list.length!==Number(route==='contact')||list.some(a=>!a.closest('main .contact'))||
       (route!=='contact' && document.body.textContent.includes(number))) errors.push('Extra number placement');
  }
  const arabic=[...document.querySelectorAll('span[lang=ar][dir=rtl]')];
  const name='مطعم لؤلؤة بحري';
  if(arabic.length!==1+Number(route==='contact') || !document.querySelector('footer .signature span[lang=ar]') ||
      document.body.textContent.split(name).length-1!==arabic.length ||
      /[\u0600-\u06ff]/.test(document.body.textContent.replaceAll(name,'')) ||
      (route==='contact' && !document.querySelector('main .contact span[lang=ar]'))) errors.push('Arabic name placement');
  const loaded=await document.fonts.load('500 22px "Noto Naskh Arabic"',name);
  for(const el of arabic) {
    const style=getComputedStyle(el);
    if(el.textContent!==name || style.direction!=='rtl' || !style.fontFamily.includes('Noto Naskh Arabic') ||
       !loaded.length || loaded[0].status!=='loaded' || style.letterSpacing!=='normal') errors.push('Arabic font and direction');
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.direction='rtl';ctx.font='500 40px "Noto Naskh Arabic"';
    const joined=ctx.measureText(name).width, separated=ctx.measureText([...name].join('\u200c')).width;
    if(Math.abs(joined-separated)<1 || el.scrollWidth>el.clientWidth+1)errors.push('Arabic text appears disconnected or clipped');
  }
  if(document.querySelector('form'))errors.push('Unexpected form');
  const accounts=[...document.querySelectorAll('a[href*="instagram.com"]')];
  if(accounts.length!==(route==='contact'?3:2) || accounts.some(a=>a.href!==account || (!a.closest('footer') && !a.closest('main .contact')))) errors.push('Unexpected Instagram link');
  if(primary?.href!==chat || closing.querySelector('.phone')?.href!==tel ||
     !closing.innerText.includes('Opening times are confirmed on WhatsApp.')) errors.push('Incomplete closing section');
  if (!document.querySelector('footer .footbar a[href="tel:+971543747097"]')) errors.push('Footer number');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  const sources = [...document.querySelectorAll('.hero source,.hero img')];
  if (preloads.length !== sources.length ||
      preloads.filter(link => matchMedia(link.media || 'all').matches).length !== (missing ? 0 : 1)) {
    errors.push('Wrong number of active hero preloads');
  }
  for (const source of sources) {
    if (!preloads.some(link => link.type === 'image/webp' && link.fetchPriority === 'high' &&
        link.imageSrcset === source.srcset && link.imageSizes === source.sizes &&
        (!source.media || link.media === source.media))) errors.push('Hero preload mismatch');
  }
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font][type="font/woff2"][crossorigin]')];
  if (fonts.length !== 3 || !['display','body','arabic'].every(face =>
      fonts.some(link => link.href === location.origin + '/fonts/' + face + '.woff2')) ||
      [...document.fonts].some(font => font.display !== 'swap' || font.status !== 'loaded')) errors.push('Font loading');
  if (document.styleSheets.length !== 1 || !document.querySelector('link[rel=stylesheet][href$="site.css"]') ||
      !document.querySelector('script[defer][src$="site.js"]') || document.querySelector('script[src]:not([defer])')) {
    errors.push('Unexpected CSS or script loading');
  }
  if (document.querySelector('.hero :is(button,.primary,a[href^="tel:"],a[href^="https:"])')) errors.push('Unexpected hero action');
  if (document.querySelectorAll('.hero h1').length!==1 || document.querySelectorAll('.hero p').length!==1) errors.push('Hero structure');
  if (!document.querySelector('button.toggle[aria-controls="menu"][aria-expanded="false"][aria-label="Open menu"]') || !document.querySelector('dialog#menu')) errors.push('Menu contract');
  if (route==='delivery' && document.querySelectorAll('.step').length!==8) errors.push('Delivery sequence');
  if (route==='faq' && document.querySelectorAll('main details').length!==9) errors.push('Missing questions');
  const ratings = [...document.body.textContent.matchAll(/\d\.\d on Google/g)];
  if (ratings.length!==1 || !closing.textContent.includes('4.8 on Google')) errors.push('Misplaced rating');
  const mapLinks = [...closing.querySelectorAll('.pin')];
  if (mapLinks.length!==2 || mapLinks.some((a,i)=>a.href!==pins[0] || a.textContent!==(i===1?'Read our reviews on Google':'Open in Google Maps'))) errors.push('Missing contact details');
  const localPins=[...document.querySelectorAll('main > section:not(.closing) .pin')].map(a=>a.href);
  const expectedPins=['contact','old-market'].includes(route)?pins:[];
  if(localPins.join()!==expectedPins.join()) errors.push('Incorrect market directions');
  if(route==='contact' && document.querySelector('.location address')?.textContent!=='City – The Old Market, next to Antiquities & Museums and the fish market, 48 Sheikh Mohamed Bin Salem Rd, Ras Al Khaimah') errors.push('Contact address');
  if(!closing.textContent.includes('The Old Market, Ras Al Khaimah')) errors.push('Dining area');
  for(const el of document.querySelectorAll('footer summary')) if(el.getBoundingClientRect().height<44) errors.push('Small footer summary');
  for(const el of document.querySelectorAll('footer a')) if(getComputedStyle(el).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  if(!document.querySelector('footer .big[aria-hidden="true"]')) errors.push('Missing decorative wordmark');
  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = pages.map(p => missing && p === 'index.html' ? '/' : '/' + p);
  if(menuRoutes.join()!==order.join()) errors.push('Menu routes');
  for (const source of document.querySelectorAll('picture source,img')) {
    if (!source.sizes || /\bauto\b/.test(source.sizes) || !source.srcset ||
        !source.srcset.split(',').every(item => /\.webp\s+\d+w$/.test(item.trim())) ||
        !(+source.getAttribute('width') > 0 && +source.getAttribute('height') > 0)) errors.push('Invalid image candidates');
  }
  for(const image of document.images){
    const hero=!!image.closest('.hero');
    if(!image.closest('picture') || !image.alt.trim() || !image.src.endsWith('.webp')) errors.push('Incomplete image metadata');
    if(hero ? image.loading==='lazy'||image.fetchPriority!=='high' : image.loading!=='lazy'||image.decoding!=='async') errors.push('Image loading');
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(el.closest('.step').querySelector('.caption').getBoundingClientRect().top < r.bottom-1) errors.push('Portrait must precede step copy');
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (servicePage) {
    for (const selector of ['.story','.included','.journey','.finishing','.audience','.faq-section','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (document.querySelectorAll('.step').length !== (route==='menu/grilled-fish'?4:3) || document.querySelectorAll('main details').length !== 5) errors.push('Incomplete service sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const action = document.querySelector('.enquiry a');
    if (action?.href!==chat) errors.push('Dish order link');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      if (/\.(?:webp|jpg)$/.test(url.pathname)) {
        const image = new Image();
        image.src = href;
        await image.decode();
        if (url.pathname.endsWith('.jpg') && (image.naturalWidth !== 1200 || image.naturalHeight !== 630)) errors.push('Preview size');
        return;
      }
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, servicePage) {
  const details = await page.locator('details').all();
  if (servicePage && !details.length) report('Missing service FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

try {
  for (const [route, file, status] of [['/','index.html',200],['/menu/missing/page/','404.html',404]]) {
    const response = await fetch(origin + route);
    if (response.status !== status || await response.text() !== await read(file)) issues.push('Wrong response for ' + route);
  }
  browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  // Exercise the actual 404 response as well as the template's direct URL.
  const nested = await browser.newPage(mobile(390));
  nested.on('pageerror', error => issues.push('Nested 404 ' + error.message));
  nested.on('response', response => {
    if (!response.request().isNavigationRequest() && !response.ok()) issues.push('Nested 404 resource ' + response.url());
  });
  const response = await nested.goto(origin + '/menu/missing/page/');
  if (response.status() !== 404 || !await nested.locator('.missing .hero a[href="/"]').isVisible()) {
    issues.push('Incorrect nested 404 response');
  }
  await nested.evaluate(async () => {
    for (const img of document.images) img.loading = 'eager';
    await Promise.all([document.fonts.ready, ...[...document.images].map(img => img.decode())]);
  });
  await nested.locator('.toggle').click();
  await nested.locator('#menu[open] nav a[href="/"]').click();
  if (nested.url() !== origin + '/' || !await nested.locator('.hero.home').isVisible()) issues.push('Nested 404 return link');
  await nested.close();
  for (const file of files) {
    const route = '/' + file;
    const servicePage = file.startsWith('menu/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
      page.on('requestfailed', req => report('Failed request ' + req.url() + ' ' + req.failure()?.errorText));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (file !== '404.html') await page.evaluate(decodeHero);
      const { text, metadata } = await page.evaluate(pageCopy);
      checkCopy(file, text, true);
      checkCopy(file, metadata, true);
      // The four-digit groups at the ends of the three phone numbers are not dates.
      if (/\b\d{4}\b/.test(text.replace(/\b(?:054 374 7097|050 300 9875|07 236 7763)\b/g,''))) report('Year in page text');
      if (width === widths[0]) {
        const description = await page.locator('meta[name=description]').getAttribute('content');
        if (descriptions.has(description)) report('Duplicate description');
        descriptions.add(description);
      }
      const coverDownloads=await page.evaluate(()=>{
        const picture=document.querySelector('.hero picture');
        if (!picture) return null;
        const selected=picture.querySelector('img').currentSrc;
        const names=[picture.dataset.image,picture.querySelector('img').dataset.wideImage].filter(Boolean);
        const requests=performance.getEntriesByType('resource')
          .filter(item=>names.some(slug=>item.name.includes('/images/'+slug+'-')) && item.transferSize>0);
        return {selected,files:requests.map(item=>item.name)};
      });
      if(file !== '404.html' && (coverDownloads?.files.length!==1 || coverDownloads.files[0]!==coverDownloads.selected)) {
        report('Unexpected cover transfer '+JSON.stringify(coverDownloads));
      }
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectReferences, {servicePage,site,pages})).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      {
        for(const disclosure of await page.locator('details').all()) {
          await disclosure.evaluate(el=>el.open=true);
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await disclosure.evaluate(el=>el.open=false);
        }
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      if (file==='index.html') {
        await page.locator('.hero a[href="#story"]').click();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        if (!(await floating.isVisible()) || !await page.locator('header.past-hero').count()) report('Story link left hero in view');
      }
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - 18));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Link active before hero fully out');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 10));
      await floating.waitFor({state:'visible'});
      if (await floating.evaluate(el => el.inert || el.tagName!=='A' || el.offsetWidth < 44 || el.offsetHeight < 44 || !document.querySelector('header.past-hero') || !el.href.startsWith('https://wa.me/971543747097?text=') || el.href!==document.querySelector('.closing .primary').href || el.getBoundingClientRect().bottom>innerHeight-12 || el.getBoundingClientRect().right>innerWidth-12)) report('Invalid floating link or header after hero');
      (await page.evaluate(inspectContrast)).forEach(report);
      if (width===390) {
        await page.emulateMedia({reducedMotion:'reduce'});
        if(['index.html','menu.html'].includes(file)) {
          const entries=await page.locator('main .routes a.entry').evaluateAll(items=>items.map(a=>a.pathname.slice(1)));
          if(entries.join()!==pages.filter(file => file.startsWith('menu/')).join()) report('Unexpected dish links');
        }
        if (file==='style-inspiration.html') {
          const zoom=page.getByRole('button',{name:'Enlarge image 1'});
          await zoom.click();
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await page.keyboard.press('ArrowRight');
          if (await page.locator('#album picture').getAttribute('data-image')!=='detail-1') report('Album arrow');
          await page.getByRole('button',{name:'Previous image'}).click();
          if (await page.locator('#album picture').getAttribute('data-image')!=='pearl-detail') report('Album button');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelectorAll('.gallery > figure picture').length===4 && document.activeElement===document.querySelector('.zoom'));
        }
      }
      if (servicePage && width===390) {
        await page.getByRole('button',{name:'Next detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft>100);
        await page.getByRole('button',{name:'Previous detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft<2);
      }
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      if (!await floating.evaluate(el=>el.inert)) report('Floating link not inert on return');
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      await inspectDetails(page, report, servicePage);
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      // Measure settled hit boxes after the directory's entrance transform.
      await page.locator('#menu').evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      await page.close();
    }
    for(const width of [768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.goto(origin + route);
      await page.evaluate(()=>document.fonts.ready);
      if (file !== '404.html') await page.evaluate(decodeHero);
      const errors = await page.evaluate(()=>{
        const failures=[];
        if (document.documentElement.scrollWidth>innerWidth) failures.push('Overflow');
        const visible = document.querySelector('footer .columns');
        if (document.querySelector('footer .big').scrollWidth>document.querySelector('footer .big').clientWidth+1) failures.push('Desktop wordmark width');
        if (visible.querySelectorAll(':scope > div').length!==3 || !visible.offsetHeight || document.querySelector('footer .compact').offsetHeight) failures.push('Desktop footer');
        for(const a of visible.querySelectorAll('a')) if(a.offsetHeight<44 || a.offsetWidth<44 || a.getBoundingClientRect().right>innerWidth+1 || getComputedStyle(a).textDecorationLine!=='none' || a.scrollWidth>a.offsetWidth+1) failures.push('Footer links');
        for(const [i,step] of [...document.querySelectorAll('.step')].entries()) {
          const img = step.querySelector('picture').getBoundingClientRect();
          const label = step.querySelector('.caption').getBoundingClientRect();
          if (Math.abs(img.width/img.height-.8)>.015 || (img.left<label.left)!==(i%2===0)) failures.push('Step layout');
        }
        return failures;
      });
      if(width===1280 && ['index.html','menu.html'].includes(file)) {
        const entries=await page.locator('.routes a.entry').all();
        if(entries.length!==4) errors.push('Dish links');
        for(const entry of entries){
          await entry.focus();
          if(!await entry.evaluate(el=>el.matches(':focus') && el.querySelector('picture') && el.pathname.startsWith('/menu/'))) errors.push('Dish destination');
        }
      }
      issues.push(...errors.map(e=>route+' '+width+': '+e));
      await page.close();
    }
    if (servicePage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on all ' + files.length + ' URLs including the 404. Verified copy, metadata, layout, contrast, menu focus, footer, Arabic joining, contacts, assets and links.');
process.exitCode = issues.length ? 1 : 0;
