import { useEffect, useRef, useState } from "react";

const INITIAL_META_URL =
  "https://auth.meta.com/?waterfall_id=d642cb87-9cb0-49b2-b9a5-03cbc753c690&redirect_uri=https://auth.meta.com/oidc/?app_id=1522763855472543&redirect_uri=https%3A%2F%2Fauth.meta.ai%2Fecto&response_type=code&scope=openid%2Blinking&state=eyJjc3JmX3Rva2VuIjoic0ZkbmR0QTRXRGx5TUR1THNvV2s1NTg5MzBqWGp4UXNHSXF3N1VUNnVTZyIsInJlZGlyZWN0X3RvIjoiaHR0cHM6Ly93d3cubWV0YS5haS9vaWRjL2NhbGxiYWNrIiwic3RhcnRlZF9hdCI6MTc5MjM1NDI0NTAyOCwid2F0ZXJmYWxsX2lkIjoiZDY0MmNiODctOWNiMC00OWIyLWI5YTUtMDNjYmM3NTNjNjkwIn0%3D&waterfall_id=d642cb87-9cb0-49b2-b9a5-03cbc753c690&code_challenge=oA4rUpITLXG3vn3S1vT71nwSXu84ulzZ6oVNv7T6u2k&code_challenge_method=S256&source_app_id=1522763855472543&force_reauth=0&rcs=ATqaLYJnNa3bS1wWGdrSEaGWSwn9-LQNzYYW0FExpcQLYTGOs-aL2YYW7Nu2u9xKSRZujwRhbSqo0aEwF2LwYN5gjdCV4hhN5zhW9d3WSXp9_4_zkb03fJ7W_BaTFF62GX0uFqzliFjWANQc_tpzOpQ5pHJrLaQixozHEV1PdXen92Na5llbky6nuKe83gePn5nVfzY_SVd1T1JJMnvIIRnBs5aLkA6mT3-NOYDLtLbC6x0JgWM3GlbQ0A47KIpQvHIic9JztudsRQ";

const META_ENTRY_URL = "https://www.meta.ai/";
const AUTH_ENTRY_URL = "https://www.meta.ai/";
const MUSE_URL = "https://muse.ai/#weblink";
const MAIL_API_KEY = "pub_nRn1hUwpdmZvxQNVWDfoXgKyF7dIm9nRIIIt1qDw";
const PROFILE_LIMIT = 24;

const DESKTOP_UAS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 11.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 Edg/128.0.0.0",
];

const ANDROID_UAS = [
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; OnePlus 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
];

const DEFAULT_SETTINGS = {
  targetUrl: META_ENTRY_URL,
  uploadMethod: "method5",
  method4Base: "method2",
  method5Base: "method2",
  profileCount: 4,
  pageWaitSeconds: 120,
  cookieAllow: true,
  clearOnStart: true,
  uaMode: "desktop",
  customUserAgent: "",
  rotateEnabled: false,
  rotateEvery: 25,
  defaultPassword: "Sunyleon@30",
  mailProvider: "Mail.cx API",
  mailDomain: "random",
  tempEmail: "",
  accountNumber: "",
  twoFaKey: "",
  hotmailAccountsText: "",
  hotmailUsed: "",
  countryCode: "+91",
  skipOptionalName: true,
  museOtpMode: "muse-login",
  selfieName: "",
  accountsExport: true,
  licenseName: "",
  licenseExpire: "",
  uaCounter: 0,
};

const SECTIONS = [
  { id: "automation", label: "Automation" },
  { id: "account", label: "Account" },
  { id: "browser", label: "Browser" },
  { id: "method5", label: "Method-5" },
  { id: "files", label: "Files" },
  { id: "advanced", label: "Advanced" },
];

const MAIL_PROVIDERS = [
  "Mail.cx API",
  "Mail.td API",
  "Fish Mail",
  "Guerrilla Mail",
  "MTempMail",
  "LinShiYou",
  "Hotmail / Outlook",
];

const NATIVE_PROFILE_METHODS = {
  startSession: "startSessionForProfile",
  loadUrl: "loadUrlForProfile",
  evaluateJs: "evaluateJsForProfile",
  applyUserAgent: "applyUserAgentForProfile",
  runJs: "runJsForProfile",
};

const inputCls =
  "w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-xs focus:outline-none focus:border-sky-400";

// --- injected JS helpers for the Meta / Muse WebView --------------------------

const jsWalker = `(function(){var out=[];function walk(root,depth){if(!root||depth>5)return;try{var nodes=root.querySelectorAll('*');for(var i=0;i<nodes.length;i++){var n=nodes[i];out.push(n);if(n.shadowRoot)walk(n.shadowRoot,depth+1);if(n.tagName==='IFRAME'){try{if(n.contentDocument)walk(n.contentDocument,depth+1);}catch(e){}}}}catch(e){}}walk(document,0);return out;})()`;

const jsHasText = (text) =>
  `(function(){var nodes=${jsWalker};var needle=${JSON.stringify(String(text))};try{for(var i=0;i<nodes.length;i++){var t=((nodes[i].innerText||nodes[i].textContent||'')+'');if(t.indexOf(needle)!==-1)return true;}}catch(e){}return false;})()`;

const jsHasAnyText = (texts) => {
  const arr = texts.map((item) => String(item).toLowerCase());
  return `(function(){var nodes=${jsWalker};var arr=${JSON.stringify(arr)};try{for(var i=0;i<nodes.length;i++){var t=(((nodes[i].innerText||nodes[i].textContent||'')+'')+'').toLowerCase();for(var j=0;j<arr.length;j++){if(t.indexOf(arr[j])!==-1)return true;}}}catch(e){}return false;})()`;
};

const jsHasVisibleTextInput = `(function(){var nodes=${jsWalker};var bad=['password','hidden','checkbox','radio','submit','button','file','search'];try{for(var i=0;i<nodes.length;i++){var e=nodes[i];if(e.tagName!=='INPUT')continue;var t=(e.type||'text').toLowerCase();if(bad.indexOf(t)!==-1)continue;var meta=((e.getAttribute('aria-label')||'')+' '+(e.placeholder||'')+' '+(e.name||'')).toLowerCase();if(/ask meta ai|send a message|message meta ai|write a message/.test(meta))continue;var r=e.getBoundingClientRect();if(r.width>=2&&r.height>=2)return true;}}catch(e){}return false;})()`;

const jsHasPasswordInput = `(function(){var nodes=${jsWalker};try{for(var i=0;i<nodes.length;i++){var e=nodes[i];if(e.tagName!=='INPUT'||(e.type||'').toLowerCase()!=='password')continue;var r=e.getBoundingClientRect();if(r.width>=2&&r.height>=2)return true;}}catch(e){}return false;})()`;

const jsClickAny = (texts) => {
  const arr = texts.map((t) => String(t).toLowerCase());
  return `(function(){var nodes=${jsWalker};var arr=${JSON.stringify(arr)};var interactive=null,iScore=1e18;for(var q=0;q<nodes.length;q++){var el=nodes[q];var tag=el.tagName;var role=(el.getAttribute('role')||'').toLowerCase();if(!(tag==='BUTTON'||tag==='A'||role==='button'||el.tabIndex>=0))continue;var txt=((el.innerText||el.value||'')+'').replace(/\\s+/g,' ').trim().toLowerCase();var hit=-1;for(var j=0;j<arr.length;j++){if(txt.indexOf(arr[j])!==-1){hit=j;break;}}if(hit<0)continue;var r=el.getBoundingClientRect();if(r.height<2)continue;var W=el.ownerDocument.defaultView||window;var cs=W.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)continue;var score=hit*1e15+txt.length*1e6+Math.max(0,r.height);if(score<iScore){interactive=el;iScore=score;}}if(interactive){try{interactive.scrollIntoView({block:'center',inline:'center'});}catch(e){}try{interactive.click();return true;}catch(e){}try{interactive.dispatchEvent(new (interactive.ownerDocument.defaultView||window).MouseEvent('click',{bubbles:true}));return true;}catch(e){}return false;}var best=null,bestScore=1e18;for(var i=0;i<nodes.length;i++){var el=nodes[i];var tag=el.tagName;var isTarget=tag==='BUTTON'||tag==='A'||tag==='INPUT'||tag==='DIV'||tag==='SPAN'||el.getAttribute('role')==='button';if(!isTarget)continue;var txt=((el.innerText||el.value||'')+'').replace(/\\s+/g,' ').trim().toLowerCase();var hit=-1;for(var j=0;j<arr.length;j++){if(txt.indexOf(arr[j])!==-1){hit=j;break;}}if(hit<0)continue;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;var W=el.ownerDocument.defaultView||window;var cs=W.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)continue;var role=el.getAttribute('role');var priority=(tag==='BUTTON'||tag==='A'||tag==='INPUT'||(tag==='DIV'&&role==='button'))?0:(tag==='DIV'?1:2);var exact=txt===arr[hit]?0:1;var score=priority*1e15+exact*1e12+txt.length*1e6+Math.max(0,r.width*r.height);if(score<bestScore){best=el;bestScore=score;}}if(!best)return false;try{best.scrollIntoView({block:'center',inline:'center'});}catch(e){}try{best.click();return true;}catch(e){}try{best.dispatchEvent(new (best.ownerDocument.defaultView||window).MouseEvent('click',{bubbles:true}));return true;}catch(e){}return false;})()`;
};

const jsClickNextContinue = `(function(){var nodes=${jsWalker};var best=null,bestScore=1e18;for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.disabled||el.getAttribute('aria-disabled')==='true')continue;var txt=((el.innerText||el.value||'')+'').replace(/\\s+/g,' ').trim().toLowerCase();var rank=99;if(txt==='next')rank=0;else if(txt==='continue')rank=1;else if(txt.indexOf('next')!==-1)rank=2;else if(txt.indexOf('continue')!==-1)rank=3;if(rank===99)continue;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;var W=el.ownerDocument.defaultView||window;var cs=W.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)continue;var role=(el.getAttribute('role')||'').toLowerCase();var interactive=(el.tagName==='BUTTON'||el.tagName==='A'||role==='button'||el.tabIndex>=0)?0:(el.tagName==='DIV'?1:2);var score=rank*1e15+interactive*1e12+txt.length*1e6+Math.max(0,r.width*r.height);if(score<bestScore){best=el;bestScore=score;}}if(!best)return false;try{best.scrollIntoView({block:'center',inline:'center'});}catch(e){}try{best.click();return true;}catch(e){}try{best.dispatchEvent(new (best.ownerDocument.defaultView||window).MouseEvent('click',{bubbles:true}));return true;}catch(e){}return false;})()`;

const jsMetaChooserTop = `(function(){var pageText=(document.body&&(document.body.innerText||document.body.textContent)||'').toLowerCase();var chooser=pageText.indexOf('log in with your meta account')!==-1||pageText.indexOf('choose an account')!==-1;if(!chooser)return 0;var nodes=${jsWalker};var best=null;for(var i=0;i<nodes.length;i++){var el=nodes[i];var txt=((el.innerText||el.textContent||'')+'').replace(/\\s+/g,' ').trim();var accountRow=txt.indexOf('@')!==-1||(chooser&&/muse|meta ai|and more/i.test(txt));if(!txt||!accountRow||txt.length>90)continue;if(/use another account|another account|log in with a different/i.test(txt))continue;var r=el.getBoundingClientRect();if(r.width<8||r.height<8)continue;var W=el.ownerDocument.defaultView||window;var cs=W.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)continue;var role=(el.getAttribute('role')||'').toLowerCase();var interactive=(el.tagName==='BUTTON'||el.tagName==='A'||role==='button'||el.tabIndex>=0)?0:1;if(!best||interactive<best.interactive||r.top<best.top-4||(Math.abs(r.top-best.top)<=4&&txt.length<best.txt.length))best={el:el,top:r.top,interactive:interactive,txt:txt};}if(!best)return -1;var el=best.el;for(var k=0;k<8&&el;k+=1){var role2=(el.getAttribute('role')||'').toLowerCase();if(el.tagName==='BUTTON'||el.tagName==='A'||role2==='button'||el.tabIndex>=0)break;el=el.parentElement;}if(!el)return -1;try{el.scrollIntoView({block:'center',inline:'center'});}catch(e){}try{el.click();return 1;}catch(e){}return -1;})()`;

const jsFillVisibleInput = (value) =>
  `(function(){var nodes=${jsWalker};var bad=['password','hidden','checkbox','radio','submit','button','file','search'];try{for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.tagName!=='INPUT')continue;var t=(el.type||'text').toLowerCase();if(bad.indexOf(t)!==-1)continue;var meta=((el.getAttribute('aria-label')||'')+' '+(el.placeholder||'')+' '+(el.name||'')).toLowerCase();if(/ask meta ai|send a message|message meta ai|write a message/.test(meta))continue;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;var W=el.ownerDocument.defaultView||window;var setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value').set;setter.call(el,${JSON.stringify(String(value))});el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));return true;}}catch(e){}return false;})()`;

const jsFillName = (value) =>
  `(function(){var nodes=${jsWalker};var value=${JSON.stringify(String(value))};function fill(el){if(!el||el.tagName!=='INPUT')return false;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;var W=el.ownerDocument.defaultView||window;var setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value').set;setter.call(el,value);el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));return true;}try{for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.tagName!=='LABEL')continue;var text=((el.innerText||el.textContent||'')+'').replace(/\\s+/g,' ').trim();if(!/^name(\\s*\\(optional\\))?$/i.test(text))continue;var id=el.getAttribute('for')||'';if(id&&fill(document.getElementById(id)))return true;var parent=el.parentElement;if(parent){var input=parent.querySelector('input[type=text]');if(fill(input))return true;}}var texts=[];for(var j=0;j<nodes.length;j++){var n=nodes[j];if(n.tagName!=='INPUT'||(n.type||'text').toLowerCase()!=='text')continue;var rect=n.getBoundingClientRect();if(rect.width>=2&&rect.height>=2)texts.push(n);}if(texts.length===1&&fill(texts[0]))return true;if(texts.length>1&&fill(texts[1]))return true;}catch(e){}return false;})()`;

const jsEnsureEmailInput = `(function(){var nodes=${jsWalker};var bad=['password','hidden','checkbox','radio','submit','button','file','search'];try{for(var i=0;i<nodes.length;i++){var e=nodes[i];if(e.tagName!=='INPUT')continue;var t=(e.type||'text').toLowerCase();if(bad.indexOf(t)!==-1)continue;var meta=((e.getAttribute('aria-label')||'')+' '+(e.placeholder||'')+' '+(e.name||'')).toLowerCase();if(/ask meta ai|send a message|message meta ai|write a message/.test(meta))continue;var r=e.getBoundingClientRect();if(r.width>=2&&r.height>=2)return true;}}catch(e){}return ${jsClickAny(["Use mobile number or email address"])};})()`;

const jsFillFullName = (first, last) =>
  `(function(){var nodes=${jsWalker};var first=${JSON.stringify(String(first))};var last=${JSON.stringify(String(last))};var done=0;function fill(el,val){if(!el||el.tagName!=='INPUT')return false;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;var W=el.ownerDocument.defaultView||window;var setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value').set;setter.call(el,val);el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));done+=1;return true;}try{for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.tagName!=='LABEL')continue;var text=((el.innerText||el.textContent||'')+'').replace(/\\s+/g,' ').trim().toLowerCase();var val=null;if(text.indexOf('first name')!==-1)val=first;else if(text.indexOf('surname')!==-1||text.indexOf('last name')!==-1)val=last;if(!val)continue;var id=el.getAttribute('for')||'';if(id&&fill(document.getElementById(id),val))continue;var parent=el.parentElement;if(parent)fill(parent.querySelector('input[type=text]'),val);}}catch(e){}return done>=2;})()`;

const jsFillPassword = (value) =>
  `(function(){var nodes=${jsWalker};try{for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.tagName!=='INPUT'||(el.type||'').toLowerCase()!=='password')continue;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;var W=el.ownerDocument.defaultView||window;var setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value').set;setter.call(el,${JSON.stringify(String(value))});el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));return true;}}catch(e){}return false;})()`;

const jsFillOtp = (code) => {
  const selector =
    "input[autocomplete='one-time-code'],input[aria-label='6-digit security code'],input[inputmode='numeric'][maxlength='6'],input[type='tel'],input[type='number']";
  return `(function(){var nodes=${jsWalker};var sel=${JSON.stringify(selector)};var picked=null;try{for(var i=0;i<nodes.length;i++){var el=nodes[i];if(el.tagName!=='INPUT')continue;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;try{if(el.matches(sel)){picked=el;break;}}catch(e){}if(!picked&&(el.type==='tel'||el.type==='number'||(el.getAttribute('inputmode')||'')==='numeric')){picked=el;break;}}if(!picked){for(var j=0;j<nodes.length;j++){var e2=nodes[j];if(e2.tagName!=='INPUT')continue;var r2=e2.getBoundingClientRect();if(r2.width>=2&&r2.height>=2){picked=e2;break;}}}if(!picked)return false;var W=picked.ownerDocument.defaultView||window;var setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value').set;setter.call(picked,${JSON.stringify(String(code))});picked.dispatchEvent(new W.Event('input',{bubbles:true}));picked.dispatchEvent(new W.Event('change',{bubbles:true}));return true;}catch(e){return false;}})()`;
};

const jsDobVisible = `(function(el){if(!el)return false;var W=el.ownerDocument.defaultView||window;for(var p=el;p;p=p.parentElement){var cs=W.getComputedStyle(p);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)return false;}return true;})`;

const jsDobOpen = (kind) =>
  `(function(){var label=${JSON.stringify(`Select ${kind}`)};var visible=${jsDobVisible};var combo=Array.from(document.querySelectorAll('[role=combobox]')).find(function(el){return ((el.getAttribute('aria-label')||'')+'').toLowerCase()===label.toLowerCase()&&visible(el);});if(!combo)return false;if(combo.getAttribute('aria-expanded')!=='true')combo.click();return true;})()`;

const jsDobPick = (kind) =>
  `(function(){var kind=${JSON.stringify(kind)};var visible=${jsDobVisible};var label='Select '+kind;var combo=Array.from(document.querySelectorAll('[role=combobox]')).find(function(el){return ((el.getAttribute('aria-label')||'')+'').toLowerCase()===label.toLowerCase()&&visible(el);});if(!combo)return 'no-combo';var id=combo.getAttribute('aria-controls');var list=id?document.getElementById(id):null;if(!list)list=Array.from(document.querySelectorAll('[role=listbox]')).find(visible);if(!list)return 'no-listbox';var opts=Array.from(list.querySelectorAll('[role=option]')).filter(visible);var texts=opts.map(function(o){return ((o.innerText||o.textContent||'')+'').trim();}).filter(Boolean);var pool=texts;if(kind==='day')pool=texts.filter(function(t){return /^\\d{1,2}$/.test(t)&&Number(t)>=1&&Number(t)<=28;});if(kind==='month')pool=texts.filter(function(t){return /^(January|February|March|April|May|June|July|August|September|October|November|December)$/i.test(t);});if(kind==='year')pool=texts.filter(function(t){return /^(19|20)\\d{2}$/.test(t)&&Number(t)>=1980&&Number(t)<=2005;});if(!pool.length)pool=texts;var current=((combo.innerText||combo.textContent||'')+'').replace(/\\s+/g,' ').trim();var fresh=pool.filter(function(t){return current.indexOf(t)===-1;});var use=fresh.length?fresh:pool;if(!use.length)return 'no-option';var target=use[Math.floor(Math.random()*use.length)];var option=opts.find(function(o){return ((o.innerText||o.textContent||'')+'').trim()===target;});if(!option)return 'no-option';option.click();return target;})()`;

const jsDobRead = `(function(){var visible=${jsDobVisible};var out={};['day','month','year'].forEach(function(kind){var combo=Array.from(document.querySelectorAll('[role=combobox]')).find(function(el){return ((el.getAttribute('aria-label')||'')+'').toLowerCase()===('select '+kind)&&visible(el);});out[kind]=combo?((combo.innerText||combo.textContent||'')+'').replace(/\\s+/g,' ').trim():'missing';});return JSON.stringify(out);})()`;

const jsAccessDenied = `(function(){function scan(root,depth){if(!root||depth>4)return false;try{var t=((root.innerText||root.textContent||'')+'').toLowerCase();if(t.indexOf('access denied')!==-1)return true;var nodes=root.querySelectorAll('*');for(var i=0;i<nodes.length;i++){var n=nodes[i];if(n.shadowRoot&&scan(n.shadowRoot,depth+1))return true;}}catch(e){}return false;}if(scan(document,0))return true;try{var frames=document.querySelectorAll('iframe');for(var i=0;i<frames.length;i++){try{var d=frames[i].contentDocument;if(d&&scan(d,0))return true;}catch(e){}}}catch(e){}return false;})()`;

const jsOtpState = (otpUrl) => {
  const okMarkers = [
    "join the waitlist for muse",
    "meet your users where they are",
    "finish creating your account",
    "welcome to muse",
    "confirm that you're human to use your account",
    "account created",
    "you're all set",
  ];
  const badMarkers = ["incorrect or has expired", "code is incorrect", "invalid code"];
  const otpSelector =
    "input[autocomplete='one-time-code'],input[aria-label='6-digit security code'],input[inputmode='numeric'][maxlength='6']";
  return `(function(){try{var nodes=${jsWalker};var body='';for(var i=0;i<nodes.length&&body.length<4000;i++){body+=((nodes[i].innerText||nodes[i].textContent||'')+'')+' ';}var low=body.toLowerCase();var ok=${JSON.stringify(okMarkers)};var bad=${JSON.stringify(badMarkers)};var success=false;for(var a=0;a<ok.length;a++){if(low.indexOf(ok[a])!==-1){success=true;break;}}var error=false;for(var b=0;b<bad.length;b++){if(low.indexOf(bad[b])!==-1){error=true;break;}}var url=location.href||'';var base=${JSON.stringify(String(otpUrl || ""))};function norm(u){u=u||'';while(u.length>1&&u.charAt(u.length-1)==='/')u=u.slice(0,-1);return u;}if(!success&&base&&norm(url)!==norm(base))success=true;var otp=false;var sel=${JSON.stringify(otpSelector)};for(var c=0;c<nodes.length;c++){var el=nodes[c];if(el.tagName==='INPUT'){try{if(el.matches(sel)){otp=true;break;}}catch(e){}}}return JSON.stringify({error:error,success:success,otpPage:otp,url:url,body:body.slice(0,500)});}catch(e){return JSON.stringify({error:false,success:false,otpPage:false,url:'',body:''});}})()`;
};

// --- small helpers ------------------------------------------------------------

const hasNative = () =>
  typeof window !== "undefined" && typeof window.NativeBrowser !== "undefined";

const nativeHas = (name) =>
  hasNative() && typeof window.NativeBrowser[name] === "function";

const nativeHasProfile = (name) => {
  const suffixed = NATIVE_PROFILE_METHODS[name];
  return nativeHas(name) || (!!suffixed && nativeHas(suffixed));
};

const callNative = (name, ...args) => {
  if (!nativeHas(name)) return false;
  try {
    window.NativeBrowser[name](...args);
    return true;
  } catch {
    return false;
  }
};

const callNativeProfile = (name, profile, ...args) => {
  const suffixed = NATIVE_PROFILE_METHODS[name];
  if (suffixed && nativeHas(suffixed) && callNative(suffixed, ...args, profile)) return true;
  return callNative(name, ...args);
};

const safeParse = (value) => {
  if (value && typeof value === "object") return value;
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const unquoteJs = (value) => {
  if (typeof value !== "string") return value == null ? "" : String(value);
  const parsed = safeParse(value);
  return parsed && typeof parsed === "string" ? parsed : value;
};

const clampProfileCount = (value) =>
  Math.min(PROFILE_LIMIT, Math.max(1, Math.round(Number(value) || 1)));

const readPrefsString = () => {
  if (nativeHas("getPrefs")) {
    try {
      return window.NativeBrowser.getPrefs() || "";
    } catch {
      return "";
    }
  }
  try {
    return localStorage.getItem("halo_settings") || "";
  } catch {
    return "";
  }
};

const savePrefsString = (json) => {
  if (nativeHas("setPrefs")) {
    try {
      window.NativeBrowser.setPrefs(json);
      return;
    } catch {
      /* fallback below */
    }
  }
  try {
    localStorage.setItem("halo_settings", json);
  } catch {
    /* storage unavailable */
  }
};

const readAccountsString = () => {
  if (nativeHas("getAccountsText")) {
    try {
      return window.NativeBrowser.getAccountsText() || "";
    } catch {
      return "";
    }
  }
  try {
    return localStorage.getItem("halo_accounts") || "";
  } catch {
    return "";
  }
};

const countAccountLines = (text) =>
  String(text || "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0).length;

const mergeSettings = (raw) => {
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_SETTINGS };
    const merged = { ...DEFAULT_SETTINGS, ...parsed };
    const savedUrl = String(merged.targetUrl || "");
    if (!savedUrl || savedUrl === INITIAL_META_URL || savedUrl.includes("auth.meta.com")) {
      merged.targetUrl = META_ENTRY_URL;
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

const normalizeProvider = (provider) => {
  const value = String(provider || "").toLowerCase();
  if (value.includes("mail.cx") || value.includes("mailcx")) return "mailcx";
  if (value.includes("mail.td") || value.includes("mailtd")) return "mailtd";
  if (value.includes("fish")) return "fish";
  if (value.includes("guerrilla")) return "guerrilla";
  if (value.includes("mtemp")) return "mtemp";
  if (value.includes("linshiyou")) return "linshiyou";
  if (value.includes("hotmail") || value.includes("outlook")) return "hotmail";
  return "mailcx";
};

const normalizeMethod = (method) => {
  const value = String(method || "").toLowerCase();
  if (value.includes("method5") || value.includes("method4")) return "method5";
  return "method1";
};

const randomIndex = (length) => {
  try {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % length;
  } catch {
    return Math.floor(Math.random() * length);
  }
};

const randomToken = (length, alphabet = "abcdefghijklmnopqrstuvwxyz0123456789") => {
  let out = "";
  for (let i = 0; i < length; i += 1) out += alphabet[randomIndex(alphabet.length)];
  return out;
};

const pickUserAgent = (mode, custom) => {
  if (mode === "custom") {
    const value = (custom || "").trim();
    return value || DESKTOP_UAS[0];
  }
  const pool = mode === "android" ? ANDROID_UAS : DESKTOP_UAS;
  return pool[randomIndex(pool.length)];
};

const randomName = () => {
  const first = ["Alex", "James", "David", "Michael", "Ethan", "Daniel", "Oliver", "Emily", "Sophia", "Olivia"];
  const last = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Taylor", "Anderson"];
  return `${first[randomIndex(first.length)]} ${last[randomIndex(last.length)]}`;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const decodeHtml = (value) =>
  String(value || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

const stripTags = (value) =>
  decodeHtml(String(value || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const extractCode = (body) => {
  if (!body) return null;
  const text = stripTags(body);

  const contextual = text.match(
    /(?:confirmation|verification|security|login|log\s*in)\s+(?:code\s+)?(?:is|are|:\s*)?\s*(\d{6,8})/i
  ) || text.match(/(\d{6,8})\s+(?:is\s+your|to\s+log\s+in|code\s+to)/i);
  if (contextual) return contextual[1];

  const standalone = text.match(/\b\d{6,8}\b/g) || [];
  for (const candidate of standalone) {
    const first4 = Number(candidate.slice(0, 4));
    if (first4 >= 1000 && first4 <= 2100 && candidate.length === 4) continue;
    return candidate;
  }

  const spaced = text.match(/(?:\d[\s-]?){6,8}/g) || [];
  for (const chunk of spaced) {
    const digits = chunk.replace(/\D/g, "");
    if ([6, 7, 8].includes(digits.length)) {
      const first4 = Number(digits.slice(0, 4));
      if (!(first4 >= 1000 && first4 <= 2100)) return digits;
    }
  }
  return null;
};

const isLoginEmail = (text) => /\b(log\s*in|login|muse|sign\s*in)\b/i.test(String(text || ""));

const mailcxHeaders = (clientId) => ({
  Accept: "application/json",
  Origin: "https://mail.cx",
  Referer: "https://mail.cx/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0",
  "X-Client-ID": String(clientId || ""),
});

const mailtdHeaders = (token) => {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    Origin: "https://mail.td",
    Referer: "https://mail.td/",
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const linshiyouHeaders = () => ({
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0",
  "accept-language": "zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6",
  "cache-control": "no-cache",
  dnt: "1",
  pragma: "no-cache",
  referer: "https://linshiyou.com/",
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "same-origin",
});

const pickDivText = (fragment, className) => {
  const re = /<div class="([^"]+)"[^>]*>([\s\S]*?)<\/div>/gi;
  let match;
  while ((match = re.exec(fragment || "")) !== null) {
    if (match[1] === className) return stripTags(match[2]);
  }
  return "";
};

const parseLinshiyouRows = (raw, _recipient) => {
  const rows = [];
  const segments = String(raw || "").split("<-----TMAILNEXTMAIL----->");
  for (const segment of segments) {
    if (!segment.trim()) continue;
    const parts = segment.split("<-----TMAILCHOPPER----->");
    const listPart = parts[0] || "";
    const bodyPart = parts[1] || "";
    const idMatch = listPart.match(/id="tmail-email-list-([a-f0-9]+)"/i);
    if (!idMatch) continue;
    const srcMatch = bodyPart.match(/\ssrcdoc="([^"]*)"/i);
    const htmlBody = srcMatch ? decodeHtml(srcMatch[1]) : "";
    rows.push({
      id: idMatch[1],
      subject: pickDivText(bodyPart, "tmail-email-title") || pickDivText(listPart, "subject"),
      from: pickDivText(bodyPart, "tmail-email-sender") || pickDivText(listPart, "name"),
      text: pickDivText(listPart, "body") || stripTags(htmlBody),
    });
  }
  return rows;
};

class AccessDeniedError extends Error {}
class WatchdogError extends Error {}

const initialProfileStates = () =>
  Array.from({ length: PROFILE_LIMIT }, () => ({ title: "Ready", sub: "Not started" }));

function SettingRow({ label, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-[11px] font-semibold text-slate-300">{label}</span>
      {children}
      {hint ? <span className="block text-[10px] text-slate-500">{hint}</span> : null}
    </label>
  );
}

function ToggleRow({ label, hint, checked, onChange, disabled }) {
  return (
    <label className="flex items-start gap-2.5 px-1 py-1.5">
      <input
        type="checkbox"
        checked={!!checked}
        disabled={!!disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
      />
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-slate-200">{label}</span>
        {hint ? <span className="block text-[10px] text-slate-500">{hint}</span> : null}
      </span>
    </label>
  );
}

export default function App() {
  const [settings, setSettings] = useState(() => mergeSettings(readPrefsString()));
  const [draft, setDraft] = useState(null);
  const [activeSection, setActiveSection] = useState("automation");
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [activeProfile, setActiveProfile] = useState(0);
  const [profileStates, setProfileStates] = useState(initialProfileStates);
  const [accountsCount, setAccountsCount] = useState(() =>
    countAccountLines(readAccountsString())
  );

  const boxRef = useRef(null);
  const visibleRef = useRef(false);
  const runningRef = useRef(false);
  const runTokensRef = useRef(Array(PROFILE_LIMIT).fill(0));
  const tokenSeqRef = useRef(0);
  const pendingRef = useRef(new Map());
  const sharedRef = useRef({
    usedHotmail: new Set(
      String(mergeSettings(readPrefsString()).hotmailUsed || "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean)
    ),
  });

  const profileCount = clampProfileCount(settings.profileCount);
  const visibleProfile = Math.min(activeProfile, Math.max(0, profileCount - 1));
  const currentStatus = profileStates[visibleProfile] || { title: "Ready", sub: "" };

  const profileMethod = (profile) => {
    if (profileCount >= 4) {
      return Math.floor(profile / 2) % 2 === 0 ? "method5" : "method1";
    }
    return normalizeMethod(settings.uploadMethod);
  };

  const profileMethodLabel = (profile) =>
    profileMethod(profile) === "method1" ? "M1" : "M5";

  const baseMethod = (profile) => {
    if (profileMethod(profile) === "method1") return "method1";
    const raw = profileMethod(profile) === "method5" ? settings.method5Base : settings.method4Base;
    const value = String(raw || "").toLowerCase();
    return value.includes("method2") || value === "2" || value.includes("m2")
      ? "method2"
      : "method1";
  };

  const baseMethodLabel = (profile) =>
    baseMethod(profile) === "method2" ? "Base M2" : "Base M1";

  // Log panel removed from UI; keep a no-op so engine call sites stay intact.
  const addLog = () => {};

  const logP = () => {};

  const setProfileStatus = (profile, title, sub) => {
    setProfileStates((prev) =>
      prev.map((state, index) => (index === profile ? { title, sub } : state))
    );
  };

  const bridgeRequest = (name, args, timeoutMs = 45000) =>
    new Promise((resolve) => {
      if (!nativeHas(name)) {
        resolve(null);
        return;
      }
      const id = `br_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const timer = setTimeout(() => {
        pendingRef.current.delete(id);
        resolve(null);
      }, timeoutMs);
      pendingRef.current.set(id, (value) => {
        clearTimeout(timer);
        resolve(value);
      });
      callNative(name, ...args, id);
    });

  useEffect(() => {
    window.__nativeJsResult = (id, value) => {
      const resolve = pendingRef.current.get(id);
      if (!resolve) return;
      pendingRef.current.delete(id);
      resolve(value);
    };
    return () => {
      delete window.__nativeJsResult;
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!hasNative()) return;
      callNativeProfile("loadUrl", 0, AUTH_ENTRY_URL);
      callNative("showProfile", 0);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const syncBox = () => {
    if (!nativeHas("setupBox") || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    callNative("setupBox", rect.left, rect.top, rect.width, rect.height);
  };

  useEffect(() => {
    const onResize = () => syncBox();
    window.addEventListener("resize", onResize);
    const t = setTimeout(syncBox, 250);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      syncBox();
      callNative("showProfile", visibleProfile);
    }, 0);
    return () => clearTimeout(t);
  }, [visibleProfile]);

  const evalJsFor = (js, profile, timeoutMs = 6000) =>
    new Promise((resolve) => {
      if (!nativeHasProfile("evaluateJs")) {
        resolve(null);
        return;
      }
      const id = `cb_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const timer = setTimeout(() => {
        pendingRef.current.delete(id);
        resolve(null);
      }, timeoutMs);
      pendingRef.current.set(id, (value) => {
        clearTimeout(timer);
        resolve(value);
      });
      callNativeProfile("evaluateJs", profile, js, id);
    });

  const httpRequest = async (method, url, headers = {}, body = null) => {
    const payload = body == null ? "" : typeof body === "string" ? body : JSON.stringify(body);
    const nativeResult = await bridgeRequest("httpRequest", [
      method,
      url,
      JSON.stringify(headers || {}),
      payload,
    ]);
    const parsedNative = safeParse(nativeResult);
    if (parsedNative && typeof parsedNative.status !== "undefined") {
      return { ...parsedNative, json: safeParse(parsedNative.body) };
    }

    try {
      const response = await fetch(url, {
        method,
        headers: headers || {},
        body: method === "GET" || method === "HEAD" ? undefined : payload,
      });
      const text = await response.text();
      return {
        ok: response.ok,
        status: response.status,
        body: text,
        headers: {},
        json: safeParse(text),
      };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        body: String(error && error.message ? error.message : error),
        headers: {},
        json: null,
      };
    }
  };

  const active = (token, profile) =>
    runningRef.current && runTokensRef.current[profile] === token;

  const checkAccessDenied = async (state, token, profile) => {
    if (!active(token, profile)) return;
    const detected = await evalJsFor(jsAccessDenied, profile);
    if (detected !== true && detected !== "true") return;

    state.denyCount += 1;
    logP(profile, `Access Denied popup detected (${state.denyCount}/3) - OK clicked`, "warning");
    await evalJsFor(jsClickAny(["OK", "Okay"]), profile);
    await sleep(60);
    if (state.denyCount >= 3) throw new AccessDeniedError("Access Denied 3 bar");
  };

  const waitOptional = async (
    _label,
    predicate,
    timeoutMs,
    state,
    token,
    profile,
    breakWhen
  ) => {
    const end = Date.now() + timeoutMs;
    let tick = 0;
    while (active(token, profile)) {
      if (tick % 8 === 0) await checkAccessDenied(state, token, profile);
      if (breakWhen && (await breakWhen())) return null;
      const value = await predicate();
      if (value) return value;
      if (Date.now() >= end) return null;
      tick += 1;
      await sleep(20);
    }
    return null;
  };

  const waitRequired = async (label, predicate, timeoutMs, state, token, profile) => {
    const value = await waitOptional(label, predicate, timeoutMs, state, token, profile);
    if (value) return value;
    if (!active(token, profile)) return null;
    logP(profile, `Watchdog: ${label} ${Math.round(timeoutMs / 1000)}s-e aslo na`, "error");
    throw new WatchdogError(label);
  };

  const clickNextAndVerify = async (label, state, token, profile) => {
    const clicked = await evalJsFor(jsClickNextContinue, profile);
    if (!clicked && clicked !== "true") {
      logP(profile, `${label}: Next/Continue button paoa gelo na`, "warning");
      return false;
    }
    return true;
  };

  const setDobAll = async (state, token, profile) => {
    const parts = [];
    for (let attempt = 0; attempt < 30 && active(token, profile); attempt += 1) {
      const ready = safeParse(unquoteJs(await evalJsFor(jsDobRead, profile)));
      if (ready && ["day", "month", "year"].every((kind) => ready[kind] && ready[kind] !== "missing")) break;
      await sleep(60);
    }
    for (const kind of ["day", "month", "year"]) {
      if (!active(token, profile)) break;
      const opened = unquoteJs(await evalJsFor(jsDobOpen(kind), profile));
      if (!opened || opened === "false") {
        parts.push(`${kind}:open-fail`);
        continue;
      }
      await sleep(60);
      const picked = unquoteJs(await evalJsFor(jsDobPick(kind), profile));
      parts.push(`${kind}:${picked || "fail"}`);
      await sleep(60);
    }
    const raw = unquoteJs(await evalJsFor(jsDobRead, profile));
    return raw || parts.join(" ");
  };

  const restartWithNewUa = (state, reason, token, profile) => {
    state.restarts += 1;
    if (state.restarts > 3) {
      logP(profile, `Restart limit reached (${reason}). This profile stopped.`, "error");
      runTokensRef.current[profile] = 0;
      setProfileStatus(profile, "Stopped", "Restart limit");
      return false;
    }
    const ua = pickUserAgent(settings.uaMode, settings.customUserAgent);
    logP(profile, `${reason} - profile clear + new UA + restart (${state.restarts}/3)`, "warning");
    callNative("clearProfileData", profile);
    callNativeProfile("startSession", profile, AUTH_ENTRY_URL, ua, false);
    return true;
  };

  const enterMetaLogin = async (token, state, profile) => {
    const stepTimeout = Math.max(15000, Number(settings.pageWaitSeconds) * 1000 || 120000);
    setProfileStatus(profile, "Opening Meta", "www.meta.ai");

    const current = unquoteJs(await evalJsFor("(location.href||'')", profile)).toLowerCase();
    if (!current.includes("meta.ai") && !current.includes("meta.com")) {
      logP(profile, "Fast entry: loading www.meta.ai", "info");
      callNativeProfile("loadUrl", profile, META_ENTRY_URL);
    }

    const ready = await waitRequired(
      "meta.ai email login",
      async () => {
        const input = await evalJsFor(jsHasVisibleTextInput, profile);
        if (input === true || input === "true") return true;

        const hasEmailOption = await evalJsFor(
          jsHasAnyText(["Use mobile number or email address"]),
          profile
        );
        if (hasEmailOption === true || hasEmailOption === "true") {
          await evalJsFor(jsClickAny(["Use mobile number or email address"]), profile);
          return false;
        }

        const hasLogin = await evalJsFor(jsHasAnyText(["Log in", "Log In"]), profile);
        if (hasLogin === true || hasLogin === "true") {
          await evalJsFor(jsClickAny(["Log in", "Log In"]), profile);
        }
        return false;
      },
      stepTimeout,
      state,
      token,
      profile
    );

    if (!ready) return false;
    logP(profile, "Fast entry complete: email login open", "success");
    setProfileStatus(profile, "Login ready", "email login open");
    return true;
  };

  const generateMail = async (token, state, profile) => {
    const provider = normalizeProvider(settings.mailProvider);
    const preferredDomain = String(settings.mailDomain || "").trim().replace(/^@/, "");
    const log = (text, type = "info") => {
      if (active(token, profile)) logP(profile, text, type);
    };

    if (provider === "hotmail") {
      const lines = String(settings.hotmailAccountsText || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"));
      const pick = lines.find((line) => {
        const email = String(line.split("|")[0] || "").trim().toLowerCase();
        return email && !state.usedHotmail.has(email);
      });
      if (!pick) {
        log("Hotmail/Outlook: kono unused account paoa gelo na (Settings -> Account)", "error");
        return null;
      }
      const email = String(pick.split("|")[0] || "").trim();
      state.usedHotmail.add(email.toLowerCase());
      setSettings((prev) => {
        const next = { ...prev, hotmailUsed: Array.from(state.usedHotmail).join(",") };
        savePrefsString(JSON.stringify(next));
        return next;
      });
      log(`Hotmail account selected: ${email}`, "success");
      return { email, secret: pick, provider };
    }

    if (provider === "guerrilla") {
      const response = await httpRequest(
        "GET",
        "https://api.guerrillamail.com/ajax.php?f=get_email_address"
      );
      const email = response.json && response.json.email_addr;
      const secret = response.json && response.json.sid_token;
      if (!email || !secret) {
        log("Guerrilla Mail generate fail", "error");
        return null;
      }
      return { email, secret, provider };
    }

    if (provider === "fish") {
      const response = await httpRequest(
        "POST",
        "https://api.tempmail.fish/emails/new-email",
        { Accept: "application/json" },
        ""
      );
      const email = response.json && response.json.email;
      const secret = response.json && response.json.authKey;
      if (!email || !secret) {
        log("Fish Mail generate fail", "error");
        return null;
      }
      return { email, secret, provider };
    }

    if (provider === "mailcx") {
      const clientId = `tempmail-sdk-${randomToken(16)}`;
      const config = await httpRequest(
        "GET",
        "https://mail.cx/v1/config",
        mailcxHeaders(clientId)
      );
      const domains = ((config.json && config.json.system_domains) || [])
        .map((item) => item && item.domain)
        .filter(Boolean)
        .map(String);
      if (!domains.length) {
        log(`Mail.cx config fail (HTTP ${config.status})`, "error");
        return null;
      }
      const domain = domains.includes(preferredDomain)
        ? preferredDomain
        : domains[randomIndex(domains.length)];
      const email = `${randomToken(12)}@${domain}`;
      return { email, secret: clientId, provider };
    }

    if (provider === "mailtd") {
      const config = await httpRequest("GET", "https://api.mail.td/api/domains", mailtdHeaders());
      const domains = ((config.json && config.json.domains) || [])
        .filter((item) => item && item.domain && !item.pro_only)
        .map((item) => String(item.domain));
      if (!domains.length) domains.push("qabq.com");
      const domain = domains.includes(preferredDomain) ? preferredDomain : domains[0];
      const address = `${randomToken(10)}@${domain}`;
      const authKey = randomToken(64, "0123456789abcdef");
      let difficulty = 15;
      let powToken = null;

      for (let attempt = 0; attempt < 6; attempt += 1) {
        const ts = Math.floor(Date.now() / 1000);
        const powResult = safeParse(await bridgeRequest("mailtdPow", [address, ts, difficulty]));
        const nonce = powResult && powResult.nonce;
        if (!nonce) {
          log("Mail.td PoW bridge unavailable", "error");
          return null;
        }
        const pow = { t: ts, n: nonce, d: difficulty };
        if (powToken) pow.token = powToken;
        const response = await httpRequest("POST", "https://api.mail.td/api/accounts", mailtdHeaders(), {
          address,
          auth_key: authKey,
          pow,
        });
        if (response.status === 429) {
          await sleep(2000);
          continue;
        }
        if (!response.ok) {
          log(`Mail.td create fail (HTTP ${response.status})`, "error");
          return null;
        }
        const data = response.json || {};
        if (data.status === "retry") {
          difficulty = Math.max(1, Number(data.required_difficulty) || difficulty);
          powToken = data.token || powToken;
          continue;
        }
        if (data.token && data.id) {
          return {
            email: data.address || address,
            secret: `${data.token}|${data.id}|${authKey}`,
            provider,
          };
        }
        return null;
      }
      log("Mail.td create retry limit reached", "error");
      return null;
    }

    if (provider === "mtemp") {
      const response = await httpRequest(
        "POST",
        `https://mtempmail.com/api/emails/${MAIL_API_KEY}`,
        {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
        },
        {}
      );
      const data = (response.json && response.json.data) || {};
      if (!data.email) {
        log("MTempMail generate fail", "error");
        return null;
      }
      return { email: data.email, secret: data.email_token || "", provider };
    }

    if (provider === "linshiyou") {
      const response = await httpRequest(
        "GET",
        "https://linshiyou.com/api/user?user",
        linshiyouHeaders()
      );
      const email = String(response.body || "").trim();
      const cookies = String((response.headers && response.headers["set-cookie"]) || "");
      const match = cookies.match(/NEXUS_TOKEN=([^;]+)/i);
      if (!email.includes("@") || !match) {
        log("LinShiYou generate fail", "error");
        return null;
      }
      return {
        email,
        secret: `NEXUS_TOKEN=${match[1]}; tmail-emails=${email}`,
        provider,
      };
    }

    log(`Unsupported mail provider: ${settings.mailProvider}`, "error");
    return null;
  };

  const fetchMailRows = async (provider, secret, email, wrap) => {
    if (provider === "guerrilla") {
      const response = await httpRequest(
        "GET",
        `https://api.guerrillamail.com/ajax.php?f=check_email&sid_token=${encodeURIComponent(
          secret
        )}&seq=${wrap.lastId}`
      );
      const list = (response.json && response.json.list) || [];
      const rows = [];
      for (const mail of list) {
        const id = Number(mail && mail.mail_id ? mail.mail_id : 0);
        if (!id || id <= wrap.lastId) continue;
        wrap.lastId = Math.max(wrap.lastId, id);
        const subject = String(mail.mail_subject || "");
        if (subject.includes("Welcome to Guerrilla Mail")) continue;
        const detail = await httpRequest(
          "GET",
          `https://api.guerrillamail.com/ajax.php?f=fetch_email&sid_token=${encodeURIComponent(
            secret
          )}&email_id=${id}`
        );
        rows.push({
          id: String(id),
          subject: String((detail.json && detail.json.mail_subject) || subject),
          text: String((detail.json && detail.json.mail_body) || ""),
        });
      }
      return rows;
    }

    if (provider === "fish") {
      const response = await httpRequest(
        "GET",
        `https://api.tempmail.fish/emails/emails?emailAddress=${encodeURIComponent(email)}`,
        { Authorization: String(secret || "") }
      );
      const list = Array.isArray(response.json) ? response.json : [];
      return list.map((item) => {
        const keys = ["textBody", "htmlBody", "html", "text", "body", "raw", "snippet"];
        const body = keys.map((key) => item && item[key]).find((value) => typeof value === "string" && value.trim()) || "";
        return {
          id: String((item && (item.id || item._id)) || ""),
          subject: String((item && item.subject) || ""),
          text: String(body),
        };
      });
    }

    if (provider === "mailcx") {
      const headers = mailcxHeaders(secret);
      const response = await httpRequest(
        "GET",
        `https://mail.cx/v1/inbox/${encodeURIComponent(email)}`,
        headers
      );
      if (response.status === 204 || !response.ok) return [];
      const list = (response.json && response.json.emails) || [];
      const rows = [];
      for (const item of list) {
        const id = item && item.id;
        if (!id) continue;
        let body = item.text_body || item.html_body || item.preview_text || "";
        const detail = await httpRequest(
          "GET",
          `https://mail.cx/v1/email/${encodeURIComponent(String(id))}`,
          headers
        );
        if (detail.json) {
          body = detail.json.text_body || detail.json.html_body || detail.json.preview_text || body;
        }
        rows.push({
          id: String(id),
          subject: String(item.subject || ""),
          text: String(body || ""),
        });
      }
      return rows;
    }

    if (provider === "mailtd") {
      const parts = String(secret || "").split("|");
      const token = parts[0] || "";
      const accountId = parts[1] || "";
      if (!token || !accountId) return [];
      const base = `https://api.mail.td/api/accounts/${encodeURIComponent(accountId)}`;
      const response = await httpRequest(
        "GET",
        `${base}/messages?page=1`,
        mailtdHeaders(token)
      );
      const list = (response.json && response.json.messages) || [];
      const rows = [];
      for (const item of list) {
        const id = item && item.id;
        if (!id) continue;
        let body = item.preview_text || item.text_body || "";
        const detail = await httpRequest(
          "GET",
          `${base}/messages/${encodeURIComponent(String(id))}`,
          mailtdHeaders(token)
        );
        if (detail.json) {
          body = detail.json.text_body || detail.json.html_body || body;
        }
        rows.push({
          id: String(id),
          subject: String(item.subject || ""),
          text: String(body || ""),
        });
      }
      return rows;
    }

    if (provider === "mtemp") {
      const response = await httpRequest(
        "GET",
        `https://mtempmail.com/api/messages/${MAIL_API_KEY}/${encodeURIComponent(email)}`,
        { Accept: "application/json" }
      );
      const list = (response.json && response.json.messages) || [];
      return list.map((item) => {
        const parts = Array.isArray(item && item.body) ? item.body : [];
        const text = parts
          .map((part) => part && part.value)
          .filter(Boolean)
          .join("\n");
        const html = parts.find((part) => part && part.content_type === "text/html");
        return {
          id: String((item && item.id) || ""),
          subject: String((item && item.subject) || ""),
          text: `${text} ${html && html.value ? html.value : ""}`.trim(),
        };
      });
    }

    if (provider === "linshiyou") {
      const headers = { ...linshiyouHeaders(), Cookie: String(secret || ""), "x-requested-with": "XMLHttpRequest" };
      const response = await httpRequest("GET", "https://linshiyou.com/api/mail?unseen=1", headers);
      return parseLinshiyouRows(response.body, email);
    }

    if (provider === "hotmail") {
      const parts = String(secret || "").split("|").map((part) => String(part || "").trim());
      if (parts.length < 4) return [];
      const payload = {
        email: parts[0],
        password: parts[1],
        refresh_token: parts[2],
        token: parts[2],
        client_id: parts[3],
      };
      if (parts[4]) payload.recovery_email = parts[4];
      const response = await httpRequest(
        "POST",
        "https://code.yamin.bd/api.php?action=fetch",
        {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
        payload
      );
      const data = response.json || {};
      const rows = [];
      const messages = Array.isArray(data.messages) ? data.messages : [];
      for (const message of messages) {
        if (!message || typeof message !== "object") continue;
        rows.push({
          id: String(message.id || message.subject || ""),
          subject: String(message.subject || ""),
          text: String(message.message || ""),
          code: String(message.code || ""),
        });
      }
      if (data.code) rows.push({ id: `direct-${data.code}`, subject: "Hotmail", text: "", code: String(data.code) });
      if (!rows.length) rows.push({ id: "raw", subject: "Hotmail", text: String(response.body || "") });
      return rows;
    }

    return [];
  };

  const fetchMailCode = async (secret, provider, email, options) => {
    const {
      token,
      profile,
      loginOnly = false,
      excludeCodes = [],
      maxAttempts = 20,
      delayMs = 2500,
      onProgress = () => {},
    } = options;
    const excluded = new Set(excludeCodes.map((code) => String(code).trim()).filter(Boolean));
    const wrap = { lastId: 0, seen: new Set() };

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      if (!active(token, profile)) return null;
      const rows = await fetchMailRows(provider, secret, email, wrap);
      for (const row of rows) {
        if (!active(token, profile)) return null;
        const id = String(row.id || "");
        if (id && wrap.seen.has(id)) continue;
        if (id) wrap.seen.add(id);

        const combined = `${row.subject || ""} ${row.text || ""}`;
        if (loginOnly && !isLoginEmail(combined)) continue;
        const code = String(row.code || "").trim() || extractCode(combined);
        if (code && !excluded.has(code)) {
          onProgress(`Email received: '${row.subject || "mail"}' - code ${code}`);
          return code;
        }
      }

      if (attempt < maxAttempts) {
        onProgress(
          `Waiting for ${loginOnly ? "Muse login" : "Meta confirmation"} OTP (${attempt}/${maxAttempts})...`
        );
        await sleep(delayMs);
      }
    }
    return null;
  };

  const persistAccount = (email, profile) => {
    if (!settings.accountsExport) {
      logP(profile, "Accounts export OFF - line save korlo na", "warning");
      return;
    }
    const number = String(settings.accountNumber || "").replace(/\D/g, "");
    const country = String(settings.countryCode || "").replace(/\D/g, "");
    const key = String(settings.twoFaKey || "").trim();
    const password = String(settings.defaultPassword || "");
    const line = number
      ? `${number}|${password}|${key}`
      : `${email}|+${country}|${password}|${key}`;

    if (nativeHas("appendAccount")) {
      callNative("appendAccount", line);
    } else {
      try {
        const current = localStorage.getItem("halo_accounts") || "";
        localStorage.setItem("halo_accounts", `${current}${line}\n`);
      } catch {
        /* storage unavailable */
      }
    }
    setAccountsCount((count) => count + 1);
    logP(profile, `Account saved: ${number || email}`, "success");
  };

  const runMetaCreationPassBase2 = async (token, state, mail, profile) => {
    const stepTimeout = Math.max(5000, Number(settings.pageWaitSeconds) * 1000 || 120000);
    const method = profileMethod(profile);
    logP(profile, `Meta creation pass shuru (${method} · ${settings.mailProvider})`, "info");

    if (settings.cookieAllow) {
      const clicked = await waitOptional(
        "cookie allow",
        async () => {
          const done = await evalJsFor(
            jsClickAny(["Allow all cookies", "Allow cookies", "Allow cookies and data"]),
            profile
          );
          return done === true || done === "true";
        },
        4000,
        state,
        token,
        profile,
        async () => {
          const ready = await evalJsFor(jsHasVisibleTextInput, profile);
          return ready === true || ready === "true";
        }
      );
      if (clicked) logP(profile, "Cookie allow clicked", "success");
    }

    await waitRequired(
      "login entry",
      async () => {
        const ready = await evalJsFor(jsEnsureEmailInput, profile);
        return ready === true || ready === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    const emailFilled = await evalJsFor(jsFillVisibleInput(mail.email), profile);
    logP(
      profile,
      emailFilled ? `Email entered: ${mail.email}` : "Email input fill fail",
      emailFilled ? "success" : "error"
    );
    await clickNextAndVerify("Continue after email", state, token, profile);
    await waitOptional(
      "get started on Meta AI",
      async () => {
        const clicked = await evalJsFor(
          jsClickAny(["Get started on Meta AI", "Create new account", "Get started", "Create account"]),
          profile
        );
        return clicked === true || clicked === "true";
      },
      3000,
      state,
      token,
      profile,
      async () => {
        const dob = safeParse(unquoteJs(await evalJsFor(jsDobRead, profile)));
        return !!(
          dob &&
          ["day", "month", "year"].some((kind) => dob[kind] && dob[kind] !== "missing")
        );
      }
    );
    const fullName = randomName().split("_");
    await waitOptional(
      "recovery name page",
      async () => {
        const seen = await evalJsFor(jsHasAnyText(["What's your name?"], profile));
        if (seen !== true && seen !== "true") return false;
        const filled = await evalJsFor(
          jsFillFullName(fullName[0] || "Meta", fullName[1] || fullName[0] || "User"),
          profile
        );
        logP(profile, filled ? "Recovery name filled" : "Recovery name fill fail", filled ? "success" : "warning");
        return true;
      },
      15000,
      state,
      token,
      profile,
      async () => {
        const dob = safeParse(unquoteJs(await evalJsFor(jsDobRead, profile)));
        return !!(
          dob &&
          ["day", "month", "year"].some((kind) => dob[kind] && dob[kind] !== "missing")
        );
      }
    );
    await clickNextAndVerify("Next after recovery name", state, token, profile);
    await waitOptional(
      "Meta account chooser after email",
      async () => {
        const raw = await evalJsFor(jsMetaChooserTop, profile);
        const value = unquoteJs(raw);
        return value === 1 || value === "1";
      },
      3000,
      state,
      token,
      profile,
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText(["Get started on Meta AI", "Date of Birth", "date of birth", "password"]),
          profile
        );
        return seen === true || seen === "true";
      }
    );

    const dobSeen = await waitOptional(
      "DOB page",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText(["Get started on Meta AI", "Date of Birth", "date of birth"]),
          profile
        );
        return seen === true || seen === "true";
      },
      15000,
      state,
      token,
      profile
    );
    if (dobSeen) {
      const dob = await setDobAll(state, token, profile);
      logP(
        profile,
        `DOB set: ${dob}`,
        dob && dob.indexOf("missing") === -1 ? "success" : "warning"
      );
      await clickNextAndVerify("Continue after DOB", state, token, profile);
    }

    const passwordSeen = await waitOptional(
      "password page",
      async () => {
        const seen = await evalJsFor(jsHasPasswordInput, profile);
        return seen === true || seen === "true";
      },
      15000,
      state,
      token,
      profile
    );
    if (passwordSeen) {
      const filled = await evalJsFor(jsFillPassword(settings.defaultPassword), profile);
      logP(profile, filled ? "Password entered" : "Password fill fail", filled ? "success" : "error");
      await clickNextAndVerify("Continue after password", state, token, profile);
      await waitOptional(
        "Meta account chooser after password",
        async () => {
          const raw = await evalJsFor(jsMetaChooserTop, profile);
          const value = unquoteJs(raw);
          return value === 1 || value === "1";
        },
        3000,
        state,
        token,
        profile,
        async () => {
          const seen = await evalJsFor(
            jsHasAnyText([
              "Edit your Meta AI details",
              "Name (optional)",
              "Confirm your account",
              "Enter the confirmation code",
            ]),
            profile
          );
          return seen === true || seen === "true";
        }
      );
    }

    const detailsName = randomName();
    const detailsDone = await waitOptional(
      "Meta AI details",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText(["Edit your Meta AI details", "Name (optional)"]),
          profile
        );
        if (seen !== true && seen !== "true") return false;
        const named = await evalJsFor(jsFillName(detailsName), profile);
        logP(
          profile,
          named ? `Name entered: ${detailsName}` : "Name fill fail",
          named ? "success" : "warning"
        );
        return true;
      },
      8000,
      state,
      token,
      profile
    );
    if (detailsDone) {
      const confirmed = await evalJsFor(jsClickAny(["Confirm", "Continue"]), profile);
      logP(
        profile,
        confirmed ? "Confirm/Continue clicked" : "Confirm button not found",
        confirmed ? "success" : "warning"
      );
    } else {
      logP(profile, "Edit your Meta AI details page paoa gelo na", "warning");
    }

    await waitRequired(
      "confirmation page",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText([
            "Confirm your account",
            "Enter the confirmation code",
            "Enter your code to sign up",
            "enter the 6-digit code",
          ]),
          profile
        );
        return seen === true || seen === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    setProfileStatus(
      profile,
      "Confirmation reached",
      method === "method1" ? "Meta email OTP..." : "Muse login OTP..."
    );
    logP(profile, "Confirmation page reached", "success");
    return mail;
  };

  const runMetaCreationPassBase1 = async (token, state, mail, profile) => {
    const stepTimeout = Math.max(5000, Number(settings.pageWaitSeconds) * 1000 || 120000);
    const method = profileMethod(profile);
    logP(profile, `Meta creation pass shuru (${method} · base Method-1 · ${settings.mailProvider})`, "info");

    if (settings.cookieAllow) {
      const clicked = await waitOptional(
        "cookie allow",
        async () => {
          const done = await evalJsFor(
            jsClickAny(["Allow all cookies", "Allow cookies", "Allow cookies and data"]),
            profile
          );
          return done === true || done === "true";
        },
        4000,
        state,
        token,
        profile,
        async () => {
          const ready = await evalJsFor(jsHasVisibleTextInput, profile);
          return ready === true || ready === "true";
        }
      );
      if (clicked) logP(profile, "Cookie allow clicked", "success");
    }

    await waitRequired(
      "login entry",
      async () => {
        const ready = await evalJsFor(jsEnsureEmailInput, profile);
        return ready === true || ready === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    const emailFilled = await evalJsFor(jsFillVisibleInput(mail.email), profile);
    logP(
      profile,
      emailFilled ? `Email entered: ${mail.email}` : "Email input fill fail",
      emailFilled ? "success" : "error"
    );
    await clickNextAndVerify("Continue after email", state, token, profile);

    await waitOptional(
      "create / get started",
      async () => {
        const clicked = await evalJsFor(
          jsClickAny(["Create new account", "Create account", "Get started", "Get started on Meta AI"]),
          profile
        );
        return clicked === true || clicked === "true";
      },
      3000,
      state,
      token,
      profile,
      async () => {
        const dob = safeParse(unquoteJs(await evalJsFor(jsDobRead, profile)));
        return !!(
          dob &&
          ["day", "month", "year"].some((kind) => dob[kind] && dob[kind] !== "missing")
        );
      }
    );

    const fullName = randomName().split("_");
    await waitOptional(
      "recovery name page",
      async () => {
        const seen = await evalJsFor(jsHasAnyText(["What's your name?"], profile));
        if (seen !== true && seen !== "true") return false;
        const filled = await evalJsFor(
          jsFillFullName(fullName[0] || "Meta", fullName[1] || fullName[0] || "User"),
          profile
        );
        logP(profile, filled ? "Recovery name filled" : "Recovery name fill fail", filled ? "success" : "warning");
        return true;
      },
      15000,
      state,
      token,
      profile,
      async () => {
        const dob = safeParse(unquoteJs(await evalJsFor(jsDobRead, profile)));
        return !!(
          dob &&
          ["day", "month", "year"].some((kind) => dob[kind] && dob[kind] !== "missing")
        );
      }
    );
    await clickNextAndVerify("Next after recovery name", state, token, profile);

    const name = randomName();
    const named = await evalJsFor(jsFillName(name), profile);
    logP(profile, named ? `Name entered: ${name}` : "Name input fill fail", named ? "success" : "warning");

    const dobSeen = await waitOptional(
      "DOB page",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText(["Get started on Meta AI", "Date of Birth", "date of birth"]),
          profile
        );
        return seen === true || seen === "true";
      },
      15000,
      state,
      token,
      profile
    );
    if (dobSeen) {
      const dob = await setDobAll(state, token, profile);
      logP(profile, `DOB set: ${dob}`, dob && dob.indexOf("missing") === -1 ? "success" : "warning");
      await clickNextAndVerify("Continue after DOB", state, token, profile);
    }

    await waitRequired(
      "password page",
      async () => {
        const seen = await evalJsFor(jsHasPasswordInput, profile);
        return seen === true || seen === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );
    const passwordFilled = await evalJsFor(jsFillPassword(settings.defaultPassword), profile);
    logP(profile, passwordFilled ? "Password entered" : "Password fill fail", passwordFilled ? "success" : "error");
    await clickNextAndVerify("Continue after password", state, token, profile);

    await waitOptional(
      "save login info",
      async () => {
        const clicked = await evalJsFor(jsClickAny(["Not now", "No thanks"]), profile);
        return clicked === true || clicked === "true";
      },
      15000,
      state,
      token,
      profile
    );
    await waitOptional(
      "terms",
      async () => {
        const clicked = await evalJsFor(jsClickAny(["Accept", "Agree", "I agree"]), profile);
        return clicked === true || clicked === "true";
      },
      15000,
      state,
      token,
      profile
    );
    await waitOptional(
      "finish creating account",
      async () => {
        const clicked = await evalJsFor(
          jsClickAny(["Finish creating your account", "Create account"]),
          profile
        );
        return clicked === true || clicked === "true";
      },
      15000,
      state,
      token,
      profile
    );

    await waitRequired(
      "confirmation page",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText([
            "Confirm your account",
            "Enter the confirmation code",
            "Enter your code to sign up",
            "enter the 6-digit code",
          ]),
          profile
        );
        return seen === true || seen === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    setProfileStatus(
      profile,
      "Confirmation reached",
      method === "method1" ? "Meta email OTP..." : "Muse login OTP..."
    );
    logP(profile, "Confirmation page reached (base Method-1)", "success");
    return mail;
  };

  const runMetaCreationPass = async (token, state, mail, profile) => {
    if (baseMethod(profile) === "method2") {
      return await runMetaCreationPassBase2(token, state, mail, profile);
    }
    return await runMetaCreationPassBase1(token, state, mail, profile);
  };

  const runMuseFlow = async (token, state, mail, profile) => {
    const stepTimeout = Math.max(5000, Number(settings.pageWaitSeconds) * 1000 || 120000);
    setProfileStatus(profile, "Muse login", "Muse login email থেকে OTP আসছে...");
    callNativeProfile("loadUrl", profile, MUSE_URL);
    logP(profile, "Muse weblink opened", "info");

    await waitRequired(
      "Muse email page",
      async () => {
        const ready = await evalJsFor(jsHasVisibleTextInput, profile);
        return ready === true || ready === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    const filled = await evalJsFor(jsFillVisibleInput(mail.email), profile);
    if (!filled && filled !== "true") throw new WatchdogError("Muse email fill");
    logP(profile, `Muse email entered: ${mail.email}`, "success");

    await clickNextAndVerify("Continue after Muse email", state, token, profile);

    await waitRequired(
      "Muse code input",
      async () => {
        const ready = await evalJsFor(jsHasVisibleTextInput, profile);
        return ready === true || ready === "true";
      },
      stepTimeout,
      state,
      token,
      profile
    );

    const otpUrl = unquoteJs(await evalJsFor("(location.href||'')", profile));
    const usedCodes = [];

    for (let round = 0; round < 3; round += 1) {
      const code = await fetchMailCode(mail.secret, mail.provider, mail.email, {
        token,
        profile,
        loginOnly: true,
        excludeCodes: usedCodes,
        maxAttempts: round === 0 ? 8 : 6,
        delayMs: 2000,
        onProgress: (text) => {
          if (active(token, profile)) logP(profile, text, "info");
        },
      });
      if (!code) throw new WatchdogError("Muse login OTP");
      usedCodes.push(code);
      logP(profile, `Muse login OTP received: ${code}`, "success");

      const otpFilled = await evalJsFor(jsFillOtp(code), profile);
      if (!otpFilled && otpFilled !== "true") logP(profile, "OTP input fill fail", "warning");

      const confirmed = await evalJsFor(jsClickAny(["Confirm"]), profile);
      if (!confirmed && confirmed !== "true") await evalJsFor(jsClickNextContinue, profile);

      const result = await waitOptional(
        "Muse OTP result",
        async () => {
          const raw = await evalJsFor(jsOtpState(otpUrl), profile);
          const parsed = safeParse(unquoteJs(raw));
          if (parsed && (parsed.success || parsed.error)) return parsed;
          return null;
        },
        20000,
        state,
        token,
        profile
      );

      if (result && result.success) {
        logP(profile, "Muse OTP correct - next page reached", "success");
        break;
      }
      if (result && result.error && round < 2) {
        logP(profile, "Muse OTP incorrect/expired - Resend code clicked", "warning");
        await evalJsFor(jsClickAny(["Resend code", "Resend"]), profile);
        await sleep(200);
        continue;
      }
      if (!result) logP(profile, "Muse OTP result not detected - continuing", "warning");
      break;
    }

    for (let i = 0; i < 30 && active(token, profile); i += 1) {
      const success = await evalJsFor(
        jsHasAnyText([
          "Join the waitlist for Muse",
          "Welcome to Muse",
          "Meet your users where they are",
          "Confirm that you're human to use your account",
        ]),
        profile
      );
      if (success === true || success === "true") break;

      const finishPage = await evalJsFor(jsHasText("Finish creating your account"), profile);
      if (finishPage === true || finishPage === "true") {
        const name = randomName();
        await evalJsFor(jsFillName(name), profile);
        await setDobAll(state, token, profile);
        await evalJsFor(jsClickAny(["Confirm", "Continue"]), profile);
        logP(profile, `Muse finish page handled (${name})`, "success");
        await sleep(60);
        continue;
      }

      const terms = await evalJsFor(jsHasAnyText(["Terms of Service", "Accept"]), profile);
      if (terms === true || terms === "true") {
        await evalJsFor(jsClickAny(["Accept", "Agree", "I agree"]), profile);
      }
      await sleep(60);
    }
  };

  const runMethod1Finish = async (token, state, mail, profile) => {
    setProfileStatus(profile, "Meta OTP", "Confirmation email থেকে code আনছে...");
    const code = await fetchMailCode(mail.secret, mail.provider, mail.email, {
      token,
      profile,
      loginOnly: false,
      excludeCodes: [],
      maxAttempts: 12,
      delayMs: 2500,
      onProgress: (text) => {
        if (active(token, profile)) logP(profile, text, "info");
      },
    });
    if (!code) throw new WatchdogError("Meta confirmation OTP");
    logP(profile, `Meta confirmation OTP: ${code}`, "success");

    const filled = await evalJsFor(jsFillOtp(code), profile);
    if (!filled && filled !== "true") logP(profile, "OTP input fill fail", "warning");

    const confirmed = await evalJsFor(jsClickAny(["Confirm", "Continue"]), profile);
    if (!confirmed && confirmed !== "true") await evalJsFor(jsClickNextContinue, profile);

    await waitOptional(
      "Meta OTP result",
      async () => {
        const seen = await evalJsFor(
          jsHasAnyText([
            "Language",
            "Welcome",
            "Account created",
            "You're all set",
            "Confirm that you're human",
          ]),
          profile
        );
        return seen === true || seen === "true";
      },
      20000,
      state,
      token,
      profile
    );
    setProfileStatus(profile, "Method-1 done", "Account created");
  };

  const runEngine = async (token, profile) => {
    const method = profileMethod(profile);
    const state = { denyCount: 0, restarts: 0, cycle: 0, usedHotmail: sharedRef.current.usedHotmail };

    while (active(token, profile)) {
      try {
        const mail = await generateMail(token, state, profile);
        if (!mail || !active(token, profile)) {
          logP(profile, "Mail account generate fail - profile stopped", "error");
          break;
        }
        logP(profile, `Fresh mail: ${mail.email}`, "success");
        const methodLabel = method === "method1" ? "Method-1" : "Method-5";
        setProfileStatus(profile, "Running", `${methodLabel} · ${baseMethodLabel(profile)} cycle ${state.cycle + 1}`);

        const entryOk = await enterMetaLogin(token, state, profile);
        if (!entryOk) throw new WatchdogError("meta.ai login entry");
        await runMetaCreationPass(token, state, mail, profile);
        if (method === "method1") {
          await runMethod1Finish(token, state, mail, profile);
        } else {
          await runMuseFlow(token, state, mail, profile);
        }
        persistAccount(mail.email, profile);

        state.cycle += 1;
        setProfileStatus(profile, `Cycle ${state.cycle} complete`, "10s পরে নতুন cycle");
        logP(profile, `Cycle ${state.cycle} complete. Next cycle in 10s...`, "system");
        await sleep(10000);
      } catch (error) {
        if (!active(token, profile)) break;
        if (error instanceof AccessDeniedError || error instanceof WatchdogError) {
          if (!restartWithNewUa(state, error.message, token, profile)) break;
          state.denyCount = 0;
          continue;
        }
        logP(profile, `Engine error: ${error && error.message ? error.message : error}`, "error");
        break;
      }
    }
  };

  const handleStart = () => {
    if (runningRef.current) {
      addLog("Start already running.", "warning");
      return;
    }

    const count = profileCount;
    const nextCounter = (Number(settings.uaCounter) || 0) + count;
    const next = { ...settings, uaCounter: nextCounter };
    setSettings(next);
    savePrefsString(JSON.stringify(next));

    runningRef.current = true;
    setIsRunning(true);
    visibleRef.current = true;
    setActiveProfile(0);
    setProfileStates(
      Array.from({ length: PROFILE_LIMIT }, (_, index) =>
        index < count
          ? { title: "Starting...", sub: `P${index + 1} · ${profileMethodLabel(index)}` }
          : { title: "Off", sub: "not started" }
      )
    );
    addLog(`Start - ${count} profile(s) concurrent`, "success");

    if (!hasNative()) {
      runningRef.current = false;
      setIsRunning(false);
      addLog("Browser preview: Native WebView unavailable; engine skipped.", "warning");
      return;
    }

    syncBox();
    callNative("showProfile", 0);
    if (settings.clearOnStart) {
      callNative("clearBrowserData");
      addLog("Fresh session: browser data cleared before load.", "info");
    }

    for (let profile = 0; profile < count; profile += 1) {
      const token = ++tokenSeqRef.current;
      runTokensRef.current[profile] = token;
      const ua = pickUserAgent(settings.uaMode, settings.customUserAgent);
      logP(profile, `Start · ${profileMethodLabel(profile)} · UA generated`, "success");
      callNativeProfile("startSession", profile, AUTH_ENTRY_URL, ua, false);
      runEngine(token, profile).catch((error) =>
        logP(profile, `Engine error: ${error && error.message ? error.message : error}`, "error")
      );
    }
  };

  const handleStop = () => {
    runningRef.current = false;
    runTokensRef.current = Array(PROFILE_LIMIT).fill(0);
    setIsRunning(false);
    visibleRef.current = false;
    setProfileStates(
      Array.from({ length: PROFILE_LIMIT }, (_, index) =>
        index < profileCount
          ? { title: "Stopped", sub: "Ready" }
          : { title: "Off", sub: "not started" }
      )
    );
    addLog(`Stop - ${profileCount} profile(s) stopped`, "warning");

    if (hasNative()) {
      callNative("stop");
      addLog("Stop - cookies / storage / cache / form data cleared.", "warning");
    } else {
      addLog("Browser preview: native clear skipped.", "warning");
    }
  };

  const openSetting = () => {
    setDraft({ ...settings });
    setActiveSection("automation");
    setIsSettingOpen(true);
    callNative("hide");
  };

  const closeSetting = () => {
    setIsSettingOpen(false);
    setDraft(null);
    if (hasNative() && visibleRef.current) {
      setTimeout(() => {
        syncBox();
        callNative("showProfile", visibleProfile);
      }, 0);
    }
  };

  const saveSetting = () => {
    if (!draft) return;
    const cleaned = (draft.targetUrl || "").trim();
    let targetUrl = cleaned
      ? cleaned.startsWith("http")
        ? cleaned
        : `https://${cleaned}`
      : settings.targetUrl;
    if (!targetUrl || targetUrl === INITIAL_META_URL || targetUrl.includes("auth.meta.com")) {
      targetUrl = META_ENTRY_URL;
    }

    const next = {
      ...DEFAULT_SETTINGS,
      ...draft,
      targetUrl,
      cookieAllow: true,
      profileCount: clampProfileCount(draft.profileCount),
      pageWaitSeconds: Math.max(5, Number(draft.pageWaitSeconds) || 120),
      rotateEvery: Math.max(1, Number(draft.rotateEvery) || 25),
    };

    setSettings(next);
    savePrefsString(JSON.stringify(next));
    addLog("Settings saved. Native SharedPreferences-এ লেখা হয়েছে।", "success");
    closeSetting();
  };

  const resetDraft = () => {
    setDraft({ ...DEFAULT_SETTINGS });
    addLog("Draft reset to defaults (still needs Save).", "warning");
  };

  const focusProfile = (profile) => {
    const target = Math.min(profile, profileCount - 1);
    setActiveProfile(target);
    callNative("showProfile", target);
  };

  const handleReload = (profile) => {
    if (!hasNative()) {
      addLog("Browser preview: Reload skipped (native WebView unavailable).", "warning");
      return;
    }

    const target = Math.min(profile, profileCount - 1);
    const nextCounter = (Number(settings.uaCounter) || 0) + 1;
    const next = { ...settings, uaCounter: nextCounter };
    setSettings(next);
    savePrefsString(JSON.stringify(next));

    runTokensRef.current[target] = 0;
    runningRef.current = true;
    setIsRunning(true);
    visibleRef.current = true;

    const ua = pickUserAgent(settings.uaMode, settings.customUserAgent);
    setActiveProfile(target);
    setProfileStatus(target, "Reloading...", `${profileMethodLabel(target)} · clear + new UA`);
    logP(target, "Reload: profile data cleared, new UA generated", "warning");

    syncBox();
    callNative("showProfile", target);
    callNative("clearProfileData", target);
    callNativeProfile("startSession", target, AUTH_ENTRY_URL, ua, false);

    const token = ++tokenSeqRef.current;
    runTokensRef.current[target] = token;
    runEngine(token, target).catch((error) =>
      logP(target, `Engine error: ${error && error.message ? error.message : error}`, "error")
    );
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-[radial-gradient(circle_at_top,#12284c_0%,#060b16_70%)] text-white flex flex-col items-center px-3.5 py-3 select-none">
      <header className="w-full max-w-[440px] text-center py-2.5 px-4 rounded-2xl bg-[#0a162c]/90 border border-sky-400/50 shadow-[0_0_18px_rgba(14,165,233,0.28)]">
        <h1 className="text-[22px] font-bold tracking-wide text-white">Halo World</h1>
        <p className="text-[10px] text-slate-400 mt-0.5">
          {profileCount} profiles · {accountsCount} account
          {accountsCount === 1 ? "" : "s"} created
        </p>
      </header>

      <main className="w-full max-w-[440px] my-1.5 p-2 rounded-[22px] bg-white/15 border border-slate-300/35 flex flex-1 min-h-0 flex-col gap-1.5 shadow-xl">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/80 border border-slate-700/60 px-3 py-1.5">
          <p className="truncate text-sm font-bold text-white">{currentStatus.title}</p>
          <span
            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isRunning ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"
            }`}
          >
            {isRunning ? "RUNNING" : "IDLE"}
          </span>
        </div>
        <p className="px-1 text-[11px] text-slate-400">{currentStatus.sub}</p>

        <div className="flex w-full gap-1.5" aria-label="Profile selector">
          {Array.from({ length: profileCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Show profile ${index + 1}`}
              aria-pressed={visibleProfile === index}
              onClick={() => focusProfile(index)}
              className={`h-8 flex-1 rounded-lg text-[11px] font-bold transition active:scale-95 ${
                visibleProfile === index
                  ? "bg-sky-400 text-slate-900 ring-1 ring-sky-200"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div
          className="relative min-h-[96px] flex-1 w-full overflow-hidden rounded-[12px] border border-sky-400/80 bg-slate-100 ring-1 ring-sky-400/40"
          aria-label={`Profile ${visibleProfile + 1} view`}
        >
          <div ref={boxRef} className="absolute inset-0" />
          <button
            type="button"
            aria-label={`Reload profile ${visibleProfile + 1}`}
            title={`Profile ${visibleProfile + 1}: clear data + new UA + restart`}
            onClick={() => handleReload(visibleProfile)}
            className="absolute right-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-slate-900/85 text-[11px] font-bold text-rose-300 transition hover:bg-rose-950/80 hover:text-rose-200 active:scale-95"
          >
            ↻
          </button>
        </div>
      </main>

      <footer className="w-full max-w-[440px] px-3.5 py-1.5 rounded-2xl bg-slate-900/90 border border-slate-400/30 flex items-stretch gap-2 shadow-lg">
        <button
          type="button"
          onClick={handleStart}
          disabled={isRunning}
          className="flex-1 py-2 rounded-xl font-bold text-sm text-white bg-gradient-to-b from-green-500 to-green-700 shadow-[0_0_14px_rgba(34,197,94,0.45)] active:scale-95 transition disabled:opacity-45 disabled:active:scale-100"
        >
          Start
        </button>

        <button
          type="button"
          onClick={handleStop}
          className="flex-1 py-2 rounded-xl font-bold text-sm text-white bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_14px_rgba(239,68,68,0.4)] active:scale-95 transition"
        >
          Stop
        </button>

        <button
          type="button"
          onClick={openSetting}
          className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 flex items-center justify-center gap-1 active:scale-95 transition"
        >
          <span className="text-base leading-none">⚙</span>
          <span className="text-[11px] font-bold">Setting</span>
        </button>
      </footer>

      {isSettingOpen && draft ? (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-[520px] max-h-[92svh] bg-slate-900 border border-slate-400/35 rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white">All Settings</h2>
                <p className="text-[10px] text-slate-500">Desktop dashboard-এর মতোই কনফিগ</p>
              </div>
              <button
                type="button"
                onClick={closeSetting}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 px-3 py-2 border-b border-slate-800">
              {SECTIONS.map((sec, i) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`min-w-0 rounded-xl px-1 py-2 text-center text-[11px] font-semibold transition ${
                    activeSection === sec.id
                      ? "bg-sky-600 text-white shadow-[0_0_10px_rgba(14,165,233,0.35)]"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  <span className="block text-[9px] font-bold opacity-60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="block truncate">{sec.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 pb-5 space-y-3">
              {activeSection === "automation" ? (
                <>
                  <SettingRow label="Target Link">
                    <input
                      type="url"
                      value={draft.targetUrl}
                      onChange={(e) => setDraft({ ...draft, targetUrl: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Upload Method" hint="Method-5 / Method-4 বাছাই করলে নিচে sub method দেখাবে।">
                    <select
                      value={draft.uploadMethod}
                      onChange={(e) => setDraft({ ...draft, uploadMethod: e.target.value })}
                      className={inputCls}
                    >
                      <option value="method5">Method-5</option>
                      <option value="method4">Method-4</option>
                      <option value="method2">Method-2</option>
                      <option value="method1">Method-1</option>
                    </select>
                  </SettingRow>
                  {draft.uploadMethod === "method4" ? (
                    <SettingRow label="Method-4 Sub Method" hint="Method-4-এর নিচে Method-1 / Method-2 ব্যবহার হবে।">
                      <select
                        value={draft.method4Base}
                        onChange={(e) => setDraft({ ...draft, method4Base: e.target.value })}
                        className={inputCls}
                      >
                        <option value="method1">Method-1</option>
                        <option value="method2">Method-2</option>
                      </select>
                    </SettingRow>
                  ) : null}
                  {draft.uploadMethod === "method5" ? (
                    <SettingRow label="Method-5 Sub Method" hint="Method-5-এর নিচে Method-1 / Method-2 ব্যবহার হবে।">
                      <select
                        value={draft.method5Base}
                        onChange={(e) => setDraft({ ...draft, method5Base: e.target.value })}
                        className={inputCls}
                      >
                        <option value="method1">Method-1</option>
                        <option value="method2">Method-2</option>
                      </select>
                    </SettingRow>
                  ) : null}
                  <SettingRow
                    label="Profile Count"
                    hint={`Start-এ ${PROFILE_LIMIT} পর্যন্ত concurrent চলবে। জোড়া অনুযায়ী Method-5 / Method-1।`}
                  >
                    <input
                      type="number"
                      min="1"
                      max={PROFILE_LIMIT}
                      value={draft.profileCount}
                      onChange={(e) => setDraft({ ...draft, profileCount: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Page Wait (seconds)" hint="Global stuck watchdog — ডেস্কটপের মতোই।">
                    <input
                      type="number"
                      min="5"
                      value={draft.pageWaitSeconds}
                      onChange={(e) => setDraft({ ...draft, pageWaitSeconds: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <ToggleRow
                    label="Allow all cookies"
                    hint="সবসময় ON — বদলানো যাবে না।"
                    checked={true}
                    disabled={true}
                    onChange={() => {}}
                  />
                </>
              ) : null}

              {activeSection === "account" ? (
                <>
                  <SettingRow label="Default Password">
                    <input
                      type="text"
                      value={draft.defaultPassword}
                      onChange={(e) => setDraft({ ...draft, defaultPassword: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Mail Provider" hint="Real API — প্রতি profile/cycle-এ নতুন mailbox।">
                    <select
                      value={draft.mailProvider}
                      onChange={(e) => setDraft({ ...draft, mailProvider: e.target.value })}
                      className={inputCls}
                    >
                      {MAIL_PROVIDERS.map((provider) => (
                        <option key={provider} value={provider}>{provider}</option>
                      ))}
                    </select>
                  </SettingRow>
                  {["mailcx", "mailtd"].includes(normalizeProvider(draft.mailProvider)) ? (
                    <SettingRow label="Mail Domain" hint="Mail.cx / Mail.td-এ preferred domain; 'random' দিলে API domain।">
                      <input
                        type="text"
                        value={draft.mailDomain}
                        onChange={(e) => setDraft({ ...draft, mailDomain: e.target.value })}
                        className={inputCls}
                      />
                    </SettingRow>
                  ) : null}
                  <SettingRow label="Temp Email" hint="API provider-এ নতুন email বানানো হয়; Hotmail-এ account list ব্যবহৃত হয়।">
                    <input
                      type="text"
                      value={draft.tempEmail}
                      onChange={(e) => setDraft({ ...draft, tempEmail: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  {normalizeProvider(draft.mailProvider) === "hotmail" ? (
                    <SettingRow
                      label="Hotmail Accounts"
                      hint="একটি লাইনে: email|password|refresh_token|client_id (|recovery_email)"
                    >
                      <textarea
                        rows={4}
                        value={draft.hotmailAccountsText || ""}
                        onChange={(e) => setDraft({ ...draft, hotmailAccountsText: e.target.value })}
                        className={inputCls}
                      />
                    </SettingRow>
                  ) : null}
                  <SettingRow label="Account Number" hint="থাকলে save: number|password|2FA key; না থাকলে email|+country|password|key।">
                    <input
                      type="text"
                      value={draft.accountNumber || ""}
                      onChange={(e) => setDraft({ ...draft, accountNumber: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="2FA Key">
                    <input
                      type="text"
                      value={draft.twoFaKey || ""}
                      onChange={(e) => setDraft({ ...draft, twoFaKey: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <ToggleRow
                    label="Accounts export"
                    hint="Native storage-এ save করে (browser clear-এ যায় না)।"
                    checked={draft.accountsExport}
                    onChange={(v) => setDraft({ ...draft, accountsExport: v })}
                  />
                </>
              ) : null}

              {activeSection === "browser" ? (
                <>
                  <SettingRow label="User-Agent Mode">
                    <select
                      value={draft.uaMode}
                      onChange={(e) => setDraft({ ...draft, uaMode: e.target.value })}
                      className={inputCls}
                    >
                      <option value="desktop">Desktop-like (recommended)</option>
                      <option value="android">Android random</option>
                      <option value="custom">Custom</option>
                    </select>
                  </SettingRow>
                  {draft.uaMode === "custom" ? (
                    <SettingRow label="Custom User-Agent">
                      <textarea
                        rows={3}
                        value={draft.customUserAgent}
                        onChange={(e) => setDraft({ ...draft, customUserAgent: e.target.value })}
                        className={inputCls}
                      />
                    </SettingRow>
                  ) : null}
                  <ToggleRow
                    label="Rotate UA every N cycles"
                    checked={draft.rotateEnabled}
                    onChange={(v) => setDraft({ ...draft, rotateEnabled: v })}
                  />
                  {draft.rotateEnabled ? (
                    <SettingRow label="Rotate every (cycles)">
                      <input
                        type="number"
                        min="1"
                        value={draft.rotateEvery}
                        onChange={(e) => setDraft({ ...draft, rotateEvery: e.target.value })}
                        className={inputCls}
                      />
                    </SettingRow>
                  ) : null}
                  <ToggleRow
                    label="Clear browser data on Start"
                    hint="Start-এ নতুন UA-এর সাথে fresh session।"
                    checked={draft.clearOnStart}
                    onChange={(v) => setDraft({ ...draft, clearOnStart: v })}
                  />
                  <div className="px-1 py-1.5 text-[10px] text-slate-500">
                    Stop সবসময় cookies / storage / cache / form data ক্লিয়ার করবে — বন্ধ করা যাবে না।
                  </div>
                </>
              ) : null}

              {activeSection === "method5" ? (
                <>
                  <SettingRow label="Country / Demo Code" hint="Searchable dropdown পরের ধাপে।">
                    <input
                      type="text"
                      value={draft.countryCode}
                      onChange={(e) => setDraft({ ...draft, countryCode: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Muse OTP Source" hint="Meta confirmation email নয় — Muse login email।">
                    <select
                      value={draft.museOtpMode}
                      onChange={(e) => setDraft({ ...draft, museOtpMode: e.target.value })}
                      className={inputCls}
                    >
                      <option value="muse-login">Muse login email (“Use code ... to log in”)</option>
                    </select>
                  </SettingRow>
                </>
              ) : null}

              {activeSection === "files" ? (
                <>
                  <SettingRow label="Selfie" hint="মোবাইলে gallery picker পরের ধাপে।">
                    <input
                      type="text"
                      placeholder="No selfie selected"
                      value={draft.selfieName}
                      onChange={(e) => setDraft({ ...draft, selfieName: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Saved Accounts" hint="Native storage — browser data clear করলেও থাকবে।">
                    <input type="text" readOnly value={`${accountsCount} saved`} className={inputCls} />
                  </SettingRow>
                  <SettingRow label="Save Format">
                    <input type="text" readOnly value="number|password|2FA key" className={inputCls} />
                  </SettingRow>
                  <SettingRow label="Fallback Save Format">
                    <input type="text" readOnly value="temp_email|+number|password|2FA key" className={inputCls} />
                  </SettingRow>
                </>
              ) : null}

              {activeSection === "advanced" ? (
                <>
                  <SettingRow label="License Name">
                    <input
                      type="text"
                      value={draft.licenseName}
                      onChange={(e) => setDraft({ ...draft, licenseName: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="License Expire">
                    <input
                      type="text"
                      value={draft.licenseExpire}
                      onChange={(e) => setDraft({ ...draft, licenseExpire: e.target.value })}
                      className={inputCls}
                    />
                  </SettingRow>
                  <SettingRow label="Stored Config (read-only)">
                    <pre className="max-h-40 overflow-auto rounded-xl bg-slate-950 p-2 text-[9px] text-slate-400">
{JSON.stringify(settings, null, 2)}
                    </pre>
                  </SettingRow>
                </>
              ) : null}
            </div>

            <div className="flex gap-2 px-3.5 py-3 border-t border-slate-800 bg-slate-900">
              <button
                type="button"
                onClick={saveSetting}
                className="flex-[2] py-3 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-xs text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={resetDraft}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-xs text-slate-300"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={closeSetting}
                className="flex-1 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 font-semibold text-xs text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
