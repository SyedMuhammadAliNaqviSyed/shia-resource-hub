const esc=(s='')=>s.replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#039;'}[c]));
const safeUrl=(value='')=>{try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
const DATA_PATHS=['data/resources.json','data/additional-resources.json','data/research-resources.json','data/urdu-south-asia-resources.json','data/expansion-batch-01.json','data/expansion-batch-02.json','data/expansion-batch-03.json','data/expansion-batch-04-iran.json'];
const QUALITY_PATH='data/quality.json';
const LAST_KEY='srh-last-resource';
const resourceReportUrl=r=>{const params=new URLSearchParams({template:'resource-review.md',title:'Resource review: '+(r.name||r.id),body:'Resource ID: '+r.id+'\nResource URL: '+r.url+'\n\nWhat needs review?\n\nEvidence or suggested correction:\n'});return 'https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/issues/new?'+params.toString()};
const quality=r=>{const b=[];if(r.free)b.push('<span class="quality-badge free">Listed as free</span>');if(r.official&&r.officialEvidenceUrl&&r.officialCheckedAt)b.push('<span class="quality-badge official">Official source</span>');return b.join('')};
async function getResources(){const [sets,qualityData]=await Promise.all([Promise.all(DATA_PATHS.map(async p=>{const response=await fetch(p);if(!response.ok)throw new Error(`${p} returned ${response.status}`);const data=await response.json();if(!Array.isArray(data))throw new Error(`${p} did not contain a resource list`);return data})),fetch(QUALITY_PATH).then(r=>r.ok?r.json():[]).catch(()=>[])]);const qualityMap=new Map(qualityData.map(x=>[x.id,x]));const seen=new Set();return sets.flat().filter(r=>{if(!r?.id||seen.has(r.id))return false;seen.add(r.id);return true}).map(r=>({...r,...(qualityMap.get(r.id)||{})}))}
const words=r=>[r.name,r.description,r.type,...(r.categories||[]),...(r.audience||[]),...(r.tags||[]),...(r.languages||[])].join(' ').toLowerCase();
const guidance=r=>{
  const text=words(r);
  const purpose=[];
  if(/quran|قرآن|qur'an/.test(text))purpose.push('Quran learning and study');
  if(/hadith|حدیث/.test(text))purpose.push('Hadith learning and reference');
  if(/dua|duas|supplication|دعا|ziyarat|ziyarah/.test(text))purpose.push('Duas and devotional practice');
  if(/prayer|namaz|salah|نماز/.test(text))purpose.push('Prayer learning and practice');
  if(/book|books|library|کتاب/.test(text))purpose.push('Finding books and deeper reading');
  if(/video|lecture|documentary|media/.test(text))purpose.push('Learning through video and media');
  if(/audio|recitation|latmiyat|noha|نوحہ/.test(text))purpose.push('Learning through audio');
  if(/history|karbala|histor/.test(text))purpose.push('Islamic history and context');
  if(/question|answer|qa|guidance/.test(text))purpose.push('Finding answers and guidance');
  if(/research|academic|encyclopedia/.test(text))purpose.push('Research and deeper study');
  if(!purpose.length)purpose.push('General Islamic learning and discovery');
  let age=[];
  if(Array.isArray(r.ageRange)&&r.ageRange.length){
    age=r.ageRange.slice(0,5);
  }else{
    const aud=(r.audience||[]).map(x=>String(x).toLowerCase());
    const kids=aud.some(a=>/child|kid|parent|famil/.test(a))||/\b(kids|children|child)\b/.test(text);
    const youth=aud.some(a=>/youth|teen|student/.test(a))||/\b(youth|teen|student)\b/.test(text);
    const research=aud.some(a=>/research|scholar/.test(a))||/\b(research|scholar|academic)\b/.test(text);
    if(kids&&!research)age.push('3–5','6–8','9–12');
    if(youth)age.push('13–17');
    if(research||aud.some(a=>/general|adult/.test(a))||!age.length)age.push('18+');
    if(aud.some(a=>/parent|famil/.test(a)))age=[...new Set([...age,'Parents / families'])];
  }
  const who=age.length?age:(r.audience||['General']);
  return {purpose:[...new Set(purpose)].slice(0,4),age:[...new Set(who)].slice(0,5)};
};
const scoreRelated=(a,b)=>{const aa=new Set([...(a.categories||[]),...(a.tags||[]),...(a.languages||[]),...(a.audience||[])].map(x=>String(x).toLowerCase()));const bb=[...(b.categories||[]),...(b.tags||[]),...(b.languages||[]),...(b.audience||[])].map(x=>String(x).toLowerCase());return bb.reduce((n,x)=>n+(aa.has(x)?2:0),0)+(a.type===b.type?1:0)+(a.featured===b.featured?0.5:0)};
function setMeta(r){
  document.title=`${r.name} — Shia Resource Hub`;
  const desc=r.description||'A curated resource in the Shia Resource Hub directory.';
  let meta=document.querySelector('meta[name="description"]');
  if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta)}
  meta.content=desc.slice(0,160);
  const ensure=(prop,content)=>{let el=document.querySelector(`meta[property="${prop}"]`);if(!el){el=document.createElement('meta');el.setAttribute('property',prop);document.head.appendChild(el)}el.content=content};
  ensure('og:title',`${r.name} — Shia Resource Hub`);
  ensure('og:description',desc.slice(0,160));
  ensure('og:type','website');
  ensure('og:url',location.href);
}
function remember(r){
  try{localStorage.setItem(LAST_KEY,JSON.stringify({id:r.id,name:r.name,at:Date.now()}))}catch{}
}
async function copyPageLink(btn){
  const url=location.href;
  try{
    if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
    else {
      const ta=document.createElement('textarea');ta.value=url;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
    }
    const prev=btn.textContent;btn.textContent='Copied!';btn.disabled=true;setTimeout(()=>{btn.textContent=prev;btn.disabled=false},1600);
  }catch{
    btn.textContent='Copy failed';setTimeout(()=>{btn.textContent='Copy link'},1600);
  }
}
async function sharePage(r){
  const data={title:r.name,text:r.description||'Found on Shia Resource Hub',url:location.href};
  if(navigator.share){
    try{await navigator.share(data)}catch{}
  }else{
    const btn=document.getElementById('copyLinkBtn');if(btn)copyPageLink(btn);
  }
}
document.addEventListener('DOMContentLoaded',async()=>{
  const backLink=document.querySelector('.back-link');
  if(backLink&&document.referrer){
    try{
      const previous=new URL(document.referrer);
      if(previous.origin===location.origin&&/\/resources\.html$/.test(previous.pathname)){
        backLink.href=previous.href;
        backLink.textContent='← Back to results';
      }
    }catch{}
  }
  const box=document.querySelector('#resourceDetail');
  if(!box)return;
  try{const resources=await getResources();const id=new URLSearchParams(location.search).get('id');const r=resources.find(x=>x.id===id);if(!r){box.innerHTML='<div class="empty"><h2>Resource not found</h2><p>It may have been moved or removed from the directory. Newer batches load from multiple files — try browsing the full directory.</p><a class="button" href="resources.html">Browse resources</a></div>';return}setMeta(r);remember(r);const dateLines=[r.addedAt?`<p class="detail-updated">Added to directory: ${esc(r.addedAt)}</p>`:'',r.updatedAt?`<p class="detail-updated">Resource record updated: ${esc(r.updatedAt)}</p>`:'',r.providerUpdatedAt?`<p class="detail-updated">Provider listing last updated: ${esc(r.providerUpdatedAt)}</p>`:''].filter(Boolean).join(''),url=safeUrl(r.url),reportUrl=resourceReportUrl(r),g=guidance(r);const related=resources.filter(x=>x.id!==r.id).map(x=>({r:x,s:scoreRelated(r,x)})).filter(x=>x.s>1).sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.r);const tagList=(items=[])=>items.map(x=>`<span class="tag">${esc(x)}</span>`).join('');box.innerHTML=`<p class="eyebrow">${esc(r.type)}</p><h1>${esc(r.name)}</h1>${quality(r)?`<div class="quality-row detail-quality">${quality(r)}</div>`:''}<p class="detail-description">${esc(r.description)}</p><div class="guidance-panel"><div><h2>What can this help with?</h2><div class="tags guidance-tags">${tagList(g.purpose)}</div></div><div><h2>Who may find it useful?</h2><div class="tags guidance-tags">${tagList(g.age)}</div></div></div><div class="detail-grid"><div><h3>Categories</h3><div class="tags">${tagList(r.categories)}</div></div><div><h3>Languages available</h3><div class="tags">${tagList(r.languages)}</div></div>${r.primaryLanguage?`<div><h3>Primary language</h3><div class="tags">${tagList([r.primaryLanguage])}</div></div>`:''}<div><h3>Audience</h3><div class="tags">${tagList(r.audience)}</div></div><div><h3>Tags</h3><div class="tags">${tagList(r.tags)}</div></div></div>${related.length?`<section class="related-resources"><h2>A useful next step</h2><p>Explore one of these related resources if you want to go further.</p><div class="related-grid">${related.map(x=>`<a class="related-card" href="resource/${encodeURIComponent(x.id)}/"><span class="badge">${esc(x.type||'Resource')}</span><strong>${esc(x.name)}</strong><small>${esc(x.description||'Explore this related resource.')}</small></a>`).join('')}</div></section>`:''}${dateLines}<div class="detail-actions">${url?`<a class="button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Visit resource →</a>`:''}<button type="button" class="button secondary-button" id="shareBtn">Share</button><button type="button" class="button secondary-button" id="copyLinkBtn">Copy link</button><a class="button secondary-button" href="${esc(reportUrl)}" target="_blank" rel="noopener noreferrer">Report a problem</a><a class="button secondary-button" href="resources.html">Explore more</a></div>`;const shareBtn=document.getElementById('shareBtn');const copyBtn=document.getElementById('copyLinkBtn');if(shareBtn)shareBtn.onclick=()=>sharePage(r);if(copyBtn)copyBtn.onclick=()=>copyPageLink(copyBtn)}catch(e){console.error('Resource detail failed to load:',e);box.innerHTML='<div class="empty" role="alert"><h2>Resource details could not be loaded.</h2><p>Check your connection and try again. You can also return to the full directory.</p><button type="button" id="retryResourceDetail">Try again</button> <a href="resources.html">Browse all resources →</a></div>';const retry=document.getElementById('retryResourceDetail');if(retry)retry.onclick=()=>location.reload()}});
