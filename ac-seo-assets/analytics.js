/* HENDRO AC — shared GA4, consent-first, no form or WhatsApp message contents */
(function () {
  'use strict';
  const ID = 'G-19HLF2L8MV';
  const KEY = 'hendro_analytics_consent_v1';
  if (window.hendroAnalyticsReady) return;
  window.hendroAnalyticsReady = true;
  let allowed = false, loaded = false;
  const storage = { get: function(){try{return localStorage.getItem(KEY);}catch(e){return null;}}, set: function(v){try{localStorage.setItem(KEY,v);}catch(e){}} };
  const cleanPage = location.origin + location.pathname;
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch(e) {}
  function start() {
    allowed = true;
    window['ga-disable-' + ID] = false;
    if (loaded) { window.gtag('consent','update',{analytics_storage:'granted'}); return; }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:cleanPage,page_referrer:referrer});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }
  function stop() {
    allowed = false;
    window['ga-disable-' + ID] = true;
    if (loaded) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    ['_ga','_ga_19HLF2L8MV'].forEach(function(k){
      document.cookie = k+'=; Max-Age=0; path=/';
      document.cookie = k+'=; Max-Age=0; path=/; domain='+location.hostname;
      document.cookie = k+'=; Max-Age=0; path=/; domain=.hendroac.shop';
    });
  }
  const sources = ['floating_whatsapp','mobile_bar','footer','header','beranda','layanan','pesan-teknisi','harga','tentang','area-layanan','blog','faq','kontak','booking_form','whatsapp_link','article','link'];
  function emit(name, source, extra, done) {
    if (!allowed || !loaded) { if(done) done(); return; }
    const params = Object.assign({send_to:ID,click_source:sources.includes(source)?source:'link',page_location:cleanPage,page_referrer:referrer},extra||{});
    if (done) {
      let finished=false;
      const proceed=function(){if(!finished){finished=true;done();}};
      params.event_callback=proceed; params.event_timeout=600;
      setTimeout(proceed,650);
    }
    window.gtag('event',name,params);
  }
  window.hendroTrackWA = function(source,done) {
    if(source==='booking_form') emit('booking_submit','booking_form');
    emit('click_wa',source,null,done);
  };
  function clickSource(a) {
    const section=a.closest('section[id]');
    if(a.classList.contains('floating-wa')) return 'floating_whatsapp';
    if(a.closest('.mobile-actions')) return 'mobile_bar';
    if(a.closest('footer')) return 'footer';
    if(a.closest('header')) return 'header';
    if(section && sources.includes(section.id)) return section.id;
    return location.pathname.startsWith('/blog/')?'article':'link';
  }
  document.addEventListener('click',function(e) {
    const a=e.target instanceof Element?e.target.closest('a[href]'):null;
    if(!a || !allowed) return;
    let u; try{u=new URL(a.getAttribute('href'),document.baseURI);}catch(err){return;}
    const source=clickSource(a);
    if (u.protocol==='tel:') {emit('click_phone',source); return;}
    if (u.protocol==='https:' && ['wa.me','api.whatsapp.com','web.whatsapp.com','whatsapp.com'].includes(u.hostname)) {window.hendroTrackWA(source); return;}
    if(u.origin===location.origin) {
      if(u.hash==='#pesan-teknisi') emit('click_booking',source);
      if(u.pathname.startsWith('/cuci-ac-medan')) emit('click_service',source,{service_type:'cuci_ac'});
      else if(u.pathname.startsWith('/jasa-service-ac-medan')) emit('click_service',source,{service_type:'service_ac'});
      else if(u.pathname.startsWith('/blog/') && u.pathname!==location.pathname) emit('click_blog',source);
    } else if(['http:','https:'].includes(u.protocol)) {
      // Fixed categories only: never submit destination URLs, queries or link text.
      const kind=/^(www\.)?(google\.[a-z.]+|maps\.app\.goo\.gl)$/.test(u.hostname)?'google':/^(www\.)?(facebook|instagram)\.com$/.test(u.hostname)?'social':'other';
      emit('click_outbound',source,{destination_type:kind});
    }
  },true);
  function privacyUI() {
    let panel;
    const style=document.createElement('style');
    style.textContent='#hendro-privacy-panel{position:fixed;z-index:9999;left:16px;bottom:90px;max-width:360px;width:calc(100% - 32px);padding:16px;background:#fff;color:#122339;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 6px 28px #0b223033;font:14px/1.5 system-ui,sans-serif}#hendro-privacy-panel p{margin:0 0 12px}#hendro-privacy-panel button{font:inherit;font-weight:700;cursor:pointer;border-radius:8px;padding:8px 14px;border:1px solid #1263a1;background:#fff;color:#1263a1}#hendro-privacy-panel button:first-child{background:#1263a1;color:white}#hendro-privacy-panel div{display:flex;gap:8px}#hendro-privacy-settings{font:12px system-ui,sans-serif;text-decoration:underline;border:0;background:transparent;color:inherit;cursor:pointer;margin:8px 0;padding:6px}';
    document.head.appendChild(style);
    const settings=document.createElement('button');settings.id='hendro-privacy-settings';settings.type='button';settings.textContent='Pengaturan privasi Analytics';
    const footer=document.querySelector('footer')||document.body;footer.appendChild(settings);
    function show(){
      if(panel){panel.remove();panel=null;}
      panel=document.createElement('section');panel.id='hendro-privacy-panel';panel.setAttribute('role','region');panel.setAttribute('aria-label','Pengaturan analitik');
      const text=document.createElement('p');text.textContent='Izinkan analitik untuk membantu HENDRO AC memahami kunjungan dan klik layanan. Nama, nomor HP, alamat dan isi pesan WhatsApp tidak dikirim ke Analytics.';panel.appendChild(text);
      const actions=document.createElement('div');
      ['Izinkan','Tolak'].forEach(function(label){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',function(){if(label==='Izinkan'){storage.set('yes');start();}else{storage.set('no');stop();}panel.remove();panel=null;});actions.appendChild(b);});
      panel.appendChild(actions);document.body.appendChild(panel);
    }
    settings.addEventListener('click',show);
    if(!['yes','no'].includes(storage.get())) show();
  }
  if(storage.get()==='yes') start();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',privacyUI,{once:true}); else privacyUI();
})();
