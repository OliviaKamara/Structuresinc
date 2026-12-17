'use strict';
// Structures, Inc. GA4: consent-gated analytics. No third-party tag until opt-in.
(() => {
  const script = document.currentScript;
  if (!script) return;
  const stylesheet = new URL('./structures-analytics.css', script.src);
  const ID = 'G-G79KE9JWFS';
  const KEY = 'structures_analytics_consent_v1';
  const production = location.protocol === 'https:' &&
    ['www.mystructures.com', 'mystructures.com'].includes(location.hostname);
  const servicePages = new Map([
    ['/rubberstone-vuba-stone.html','resurfacing'],
    ['/structural-jacking-leveling.html','structural_leveling'],
    ['/deck-waterproofing.html','deck_waterproofing'],
    ['/kitchen-baths.html','kitchen_bath_remodeling'],
    ['/metal-flat-roof-coatings.html','roof_coatings'],
    ['/plans-designs.html','plans_designs']
  ]);
  const publicPaths = new Set([
    '/', '/index.html', '/about.html', '/services.html', '/contact.html',
    ...servicePages.keys()
  ]);
  // Local preview allows a WebStorm project directory prefix; no GA4 requests.
  const candidate = production ? location.pathname :
    '/' + location.pathname.split('/').pop();
  if (!publicPaths.has(candidate)) return;
  const pagePath = candidate === '/index.html' ? '/' : candidate;
  const currentService = servicePages.get(pagePath);
  const DENIED = {analytics_storage:'denied',ad_storage:'denied',
    ad_user_data:'denied',ad_personalization:'denied'};
  let choice = null, initialized = false, pageSent = false, scrolled = false;
  let banner, settings, allow, decline;
  function readChoice() {
    try {
      const saved = localStorage.getItem(KEY);
      return ['allowed','declined'].includes(saved) ? saved : null;
    } catch (_) { return null; }
  }
  function writeChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (_) {}
  }
  function cleanReferrer() {
    try {
      const url = new URL(document.referrer);
      if (!['https:','http:'].includes(url.protocol)) return '';
      if (['www.mystructures.com','mystructures.com'].includes(url.hostname) &&
          publicPaths.has(url.pathname)) return url.origin + url.pathname;
      return url.origin + '/';
    } catch (_) { return ''; }
  }
  const pageLocation = location.origin + pagePath;
  const pageReferrer = cleanReferrer();
  function active() { return production && choice === 'allowed' && initialized; }
  function track(name, parameters = {}) {
    if (!active()) return;
    window.gtag('event', name, {...parameters, page_location:pageLocation,
      page_referrer:pageReferrer, send_to:ID});
  }
  function aiSource() {
    try {
      const host = new URL(pageReferrer).hostname.toLowerCase();
      const hosts = {
        'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt',
        'perplexity.ai':'perplexity','www.perplexity.ai':'perplexity',
        'gemini.google.com':'gemini','copilot.microsoft.com':'copilot',
        'claude.ai':'claude','www.meta.ai':'meta_ai','meta.ai':'meta_ai',
        'grok.com':'grok','www.grok.com':'grok'
      };
      return Object.prototype.hasOwnProperty.call(hosts,host) ? hosts[host] : '';
    } catch (_) { return ''; }
  }
  function start() {
    if (!production || choice !== 'allowed') return;
    window['ga-disable-' + ID] = false;
    if (!initialized) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(){ window.dataLayer.push(arguments); };
      window.gtag('consent','default',DENIED);
      window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});
      window.gtag('js',new Date());
      window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,
        allow_ad_personalization_signals:false,page_location:pageLocation,
        page_referrer:pageReferrer,page_title:document.title});
      initialized = true;
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.append(tag);
    } else {
      window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});
    }
    if (!pageSent) {
      pageSent = true;
      track('page_view',{page_title:document.title});
      const source = aiSource();
      if (source) track('structures_ai_referral',{ai_source:source});
      if (currentService) track('structures_service_view',{service_interest:currentService});
      if (pagePath === '/contact.html') track('structures_contact_view');
    }
    checkScroll();
  }
  function clearCookies() {
    // Remove this property's first-party GA cookies on the current host/root domain.
    const names = ['_ga', '_ga_' + ID.slice(2)];
    try {
      for (const name of names) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=mystructures.com; SameSite=Lax; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' +
          location.hostname + '; SameSite=Lax; Secure';
      }
    } catch (_) {}
  }
  function stop() {
    if (!production) return;
    window['ga-disable-' + ID] = true;
    if (initialized) window.gtag('consent','update',DENIED);
    clearCookies();
  }
  function choose(value) {
    choice = value;
    writeChoice(value);
    if (value === 'allowed') start(); else stop();
    if (banner) banner.hidden = true;
    if (settings) settings.setAttribute('aria-expanded','false');
    if (settings && document.activeElement &&
        banner?.contains(document.activeElement)) {
      // Don't leave keyboard focus in a hidden panel.
      settings.focus({preventScroll:true});
    }
  }
  function checkScroll() {
    if (!active() || scrolled) return;
    const height = document.documentElement.scrollHeight;
    if (height > window.innerHeight + 50 &&
        (window.scrollY + window.innerHeight) / height >= 0.90) {
      scrolled = true;
      track('structures_scroll_90');
    }
  }
  function listen() {
    document.addEventListener('click', event => {
      if (!active()) return;
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      let url;
      try { url = new URL(link.href,location.href); } catch (_) { return; }
      const context = currentService ? {service_interest:currentService} : {};
      if (url.protocol === 'tel:' &&
          ['7704036300','17704036300'].includes(url.pathname.replace(/[^0-9]/g,''))) {
        track('structures_phone_click',context);
      } else if (url.protocol === 'mailto:' &&
          url.pathname.toLowerCase() === 'david@mystructures.com') {
        track('structures_email_click',context);
      } else if (url.origin === location.origin && servicePages.has(url.pathname)) {
        track('structures_service_click',{service_interest:servicePages.get(url.pathname)});
      } else if (url.origin === location.origin && url.pathname === '/contact.html') {
        track('structures_contact_click',context);
      } else if (url.origin === location.origin && url.pathname === '/services.html') {
        track('structures_services_click');
      } else if (url.protocol === 'https:' &&
          ['facebook.com','www.facebook.com'].includes(url.hostname)) {
        track('structures_social_click',{channel:'facebook'});
      } else if (url.protocol === 'https:' && url.hostname === 'share.google' && url.pathname === '/R4Dpy3dp3D06ywYU4') {
        track('structures_review_click');
      } else if (url.protocol === 'https:' && url.hostname === 'www.google.com' &&
          url.pathname.startsWith('/maps/')) {
        track('structures_directions_click');
      }
    });
    window.addEventListener('scroll',checkScroll,{passive:true});
    window.addEventListener('resize',checkScroll,{passive:true});
    window.addEventListener('storage',event => {
      if (event.key !== KEY) return;
      choice = readChoice();
      if (choice === 'allowed') start(); else stop();
      if (banner) banner.hidden = choice !== null;
      settings?.setAttribute('aria-expanded',String(choice === null));
    });
  }
  function buildConsent() {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = stylesheet.href;
    document.head.append(css);
    banner = document.createElement('section');
    banner.id = 'structures-analytics-consent';
    banner.className = 'structures-consent';
    banner.setAttribute('aria-labelledby','structures-consent-title');
    banner.hidden = true;
    const title = document.createElement('h2');
    title.id = 'structures-consent-title';
    title.textContent = 'Analytics preferences';
    const copy = document.createElement('p');
    copy.textContent = 'With your permission, Structures, Inc. uses Google Analytics to understand website usage and improve the client experience. Analytics cookies are optional. The website works either way.';
    const actions = document.createElement('div');
    actions.className = 'structures-consent-actions';
    allow = document.createElement('button');
    allow.type = 'button';
    allow.textContent = 'Allow analytics';
    decline = document.createElement('button');
    decline.type = 'button';
    decline.textContent = 'Decline';
    allow.addEventListener('click',() => choose('allowed'));
    decline.addEventListener('click',() => choose('declined'));
    actions.append(allow,decline);
    const note = document.createElement('p');
    note.className = 'structures-consent-note';
    note.textContent = production ?
      'Change your choice anytime in Analytics preferences at the bottom of the site. ' :
      'Local preview: analytics data is not transmitted. ';
    const privacy = document.createElement('a');
    privacy.href = 'https://policies.google.com/technologies/partner-sites';
    privacy.target = '_blank';
    privacy.rel = 'noopener noreferrer';
    privacy.textContent = 'How Google uses data';
    note.append(privacy);
    banner.append(title,copy,actions,note);
    document.body.append(banner);
    settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'structures-consent-settings';
    settings.textContent = 'Analytics preferences';
    settings.setAttribute('aria-controls',banner.id);
    settings.setAttribute('aria-expanded','false');
    settings.addEventListener('click',() => {
      banner.hidden = !banner.hidden;
      settings.setAttribute('aria-expanded',String(!banner.hidden));
      if (!banner.hidden) allow.focus({preventScroll:true});
    });
    (document.querySelector('footer') || document.querySelector('[role=contentinfo]') || document.body).append(settings);
    banner.addEventListener('keydown',event => {
      if (event.key === 'Escape' && choice !== null) {
        banner.hidden = true;
        settings.setAttribute('aria-expanded','false');
        settings.focus({preventScroll:true});
      }
    });
    choice = readChoice();
    banner.hidden = choice !== null;
    settings.setAttribute('aria-expanded',String(choice === null));
    listen();
    if (choice === 'allowed') start();
    else if (choice === 'declined') stop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',buildConsent,{once:true});
  else buildConsent();
})();
