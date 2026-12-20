const DATA_PATHS=['data/resources.json','data/additional-resources.json','data/research-resources.json','data/urdu-south-asia-resources.json','data/expansion-batch-01.json','data/expansion-batch-02.json','data/expansion-batch-03.json','data/expansion-batch-04-iran.json'];
const LAST_KEY='srh-last-resource';
const TOP_FEATURED=['al-islam','thaqalayn','sistani','wikishia','duas-org','shia-kids','al-islam-quran','thaqalayn-app'];
const esc=(s='')=>s.replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#039;'}[c]));
const quality=(r)=>{const b=[];if(r.official&&r.officialEvidenceUrl&&r.officialCheckedAt)b.push('<span class="quality-badge official">Official source</span>');if(r.free)b.push('<span class="quality-badge free">Listed as free</span>');if(TOP_FEATURED.includes(r.id))b.push('<span class="quality-badge free">Featured</span>');return b.join('')};
function card(r){return `<article class="resource-card"><div class="resource-meta"><span class="badge">${esc(r.type)}</span><span class="tag">${esc((r.languages||[]).join(' · '))}</span></div>${quality(r)?`<div class="quality-row">${quality(r)}</div>`:''}<h3>${esc(r.name)}</h3><p>${esc(r.description)}</p><div class="tags">${(r.categories||[]).slice(0,3).map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div><a class="resource-link" href="resource/${encodeURIComponent(r.id)}/">Details →</a></article>`}
const resourceDate=r=>r.addedAt||r.updatedAt||r.providerUpdatedAt||r.dateAdded||null;
const loadJson=async p=>{const response=await fetch(p);if(!response.ok)throw new Error(p+' returned '+response.status);return response.json()};
const loadOptionalJson=async(p,fallback)=>{try{return await loadJson(p)}catch{return fallback}};
const loadResourceArray=async p=>{const data=await loadJson(p);if(!Array.isArray(data))throw new Error(p+' did not contain a resource list');return data};
async function getResources(){const [sets,qualityResult,rankResult]=await Promise.all([Promise.all(DATA_PATHS.map(loadResourceArray)),loadOptionalJson('data/quality.json',[]),loadOptionalJson('data/ranking.json',{scores:{}})]);const qualityData=Array.isArray(qualityResult)?qualityResult:[];const rankData=rankResult&&typeof rankResult==='object'&&!Array.isArray(rankResult)?rankResult:{scores:{}};const q=new Map(qualityData.map(x=>[x.id,x]));const ranks=rankData.scores||{};const seen=new Set();return sets.flat().filter(r=>{if(!r||!r.id||seen.has(r.id))return false;seen.add(r.id);return true}).map(r=>({...r,...(q.get(r.id)||{}),_rank:ranks[r.id]||0}))}
function dayIndex(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
const TODAY_PICKS=[
  {title:'Quran — 15 minutes',blurb:'Open a reliable Quran reader and complete one short session.',href:'resource/al-islam-quran/',tag:'Daily'},
  {title:'One dua today',blurb:'Pick one dua from a trusted collection and recite with meaning.',href:'resource/duas-org/',tag:'Devotion'},
  {title:'Urdu media start',blurb:'Browse Urdu books or lectures without random scrolling.',href:'resources.html?language=Urdu',tag:'Urdu'},
  {title:'Hadith search practice',blurb:'Look up one narration with source filters on Thaqalayn.',href:'resource/thaqalayn-search/',tag:'Study'},
  {title:'Iran digital library',blurb:'Explore Noor / Hawzah Persian research libraries.',href:'resources.html?search=Iran',tag:'Iran'},
  {title:'Family kids path',blurb:'Choose one child-friendly activity instead of open autoplay.',href:'videos.html',tag:'Family'},
  {title:'Fiqh answer desk',blurb:'Use Sistani Q&A as the first stop for a practical question.',href:'resource/sistani-qa/',tag:'Practical'}
];
function renderToday(){
  const box=document.getElementById('todayGrid');if(!box)return;
  const i=dayIndex()%TODAY_PICKS.length;
  const picks=[TODAY_PICKS[i],TODAY_PICKS[(i+1)%TODAY_PICKS.length],TODAY_PICKS[(i+2)%TODAY_PICKS.length]];
  box.innerHTML=picks.map(p=>`<a class="today-card" href="${esc(p.href)}"><span class="today-tag">${esc(p.tag)}</span><strong>${esc(p.title)}</strong><small>${esc(p.blurb)}</small><b>Start →</b></a>`).join('');
}
function renderContinue(resources){
  const box=document.getElementById('continueBox');if(!box)return;
  let last=null;try{last=JSON.parse(localStorage.getItem(LAST_KEY)||'null')}catch{}
  if(!last?.id){box.hidden=true;return}
  const r=resources.find(x=>x.id===last.id);
  if(!r){box.hidden=true;return}
  box.hidden=false;
  box.innerHTML=`<div class="continue-inner"><div><p class="eyebrow">Continue</p><strong>${esc(r.name)}</strong><p>You opened this recently. Pick up where you left off.</p></div><a class="button" href="resource/${encodeURIComponent(r.id)}/">Open again →</a></div>`;
}
async function load(){
  renderToday();
  const showRetry=(container,heading,message,buttonId)=>{
    if(!container)return;
    container.innerHTML='<div class="empty" role="alert"><strong>'+esc(heading)+'</strong><p>'+esc(message)+'</p><button type="button" id="'+buttonId+'">Try again</button></div>';
    const button=document.getElementById(buttonId);
    if(button)button.onclick=()=>location.reload();
  };
  try{
    const resources=await getResources();
    renderContinue(resources);
    const featured=document.querySelector('#featuredGrid');
    if(featured){
      const byId=new Map(resources.map(r=>[r.id,r]));
      const top=TOP_FEATURED.map(id=>byId.get(id)).filter(Boolean);
      const rest=resources.filter(r=>!TOP_FEATURED.includes(r.id)&&(r.featured||r._rank>=75)).sort((a,b)=>(b._rank||0)-(a._rank||0));
      const selected=[...top,...rest].slice(0,8);
      featured.innerHTML=selected.length?selected.map(card).join(''):'<div class="empty">Featured resources are being curated.</div>';
    }
    const count=document.querySelector('#resourceCount');if(count)count.textContent=String(resources.length);
    const categoryCount=document.querySelector('#categoryCount');if(categoryCount)categoryCount.textContent=String(new Set(resources.flatMap(r=>r.categories||[])).size);
    const languageCount=document.querySelector('#languageCount');if(languageCount)languageCount.textContent=String(new Set(resources.flatMap(r=>r.languages||[])).size);
    const recent=document.querySelector('#recentGrid');
    if(recent){
      const dated=resources.filter(r=>resourceDate(r)).sort((a,b)=>new Date(resourceDate(b))-new Date(resourceDate(a)));
      const selected=(dated.length?dated:resources).slice(0,6);
      recent.innerHTML=selected.length?selected.map(card).join(''):'<div class="empty">Resources are being curated.</div>';
    }
    const collectionGrid=document.querySelector('#homeCollectionGrid');
    if(collectionGrid){
      const icons={'start-here':'🧭','urdu-south-asia':'🌐','kids-families':'👨‍👩‍👧','research':'🔬','fiqh-practical':'⚖️','duas-ziyarat':'🤲','youth-english':'🎓'};
      try{
        const collections=await loadJson('data/collections-v2.json');
        if(!Array.isArray(collections))throw new Error('data/collections-v2.json did not contain a collection list');
        collectionGrid.innerHTML=collections.length?collections.slice(0,3).map(c=>{
          const target=Array.isArray(c.resourceIds)&&c.resourceIds.length
            ?'resources.html?ids='+encodeURIComponent(c.resourceIds.join(','))
            :'resources.html?search='+encodeURIComponent(c.search||c.category||c.title||'');
          return '<a class="collection-card" href="'+target+'"><span aria-hidden="true">'+(icons[c.id]||'✦')+'</span><h2>'+esc(c.title)+'</h2><p>'+esc(c.description)+'</p><b>Explore →</b></a>';
        }).join(''):'<div class="empty">Collections are being curated.</div>';
      }catch(error){
        console.error('Homepage collections failed to load:',error);
        showRetry(collectionGrid,'Collections temporarily unavailable','We could not load the collection list. Your resource directory is still available.','retryHomeCollections');
      }
    }
    const input=document.querySelector('#searchInput');
    const clear=document.querySelector('#clearSearch');
    if(input){
      const go=q=>{
        const value=q.trim();if(!value)return;
        if(/^urdu$/i.test(value))window.location.href='resources.html?language=Urdu';
        else if(/^(iran|persian|farsi)$/i.test(value))window.location.href='resources.html?search=Iran';
        else window.location.href='resources.html?search='+encodeURIComponent(value);
      };
      input.addEventListener('keydown',e=>{if(e.key==='Enter')go(input.value)});
      clear?.addEventListener('click',()=>{input.value='';input.focus()});
      document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.query;go(input.value)}));
    }
  }catch(error){
    console.error('Homepage resource data failed to load:',error);
    showRetry(document.querySelector('#featuredGrid'),'Resources temporarily unavailable','We could not load the resource data. Check your connection and try again.','retryHomeResources');
    showRetry(document.querySelector('#recentGrid'),'Recent resources unavailable','The resource list could not be loaded. Please try again.','retryHomeRecent');
    showRetry(document.querySelector('#homeCollectionGrid'),'Collections temporarily unavailable','The homepage could not load its resource data. Please try again.','retryHomeCollectionData');
    for(const selector of ['#resourceCount','#categoryCount','#languageCount']){
      const item=document.querySelector(selector);if(item)item.textContent='—';
    }
  }
}
document.addEventListener('DOMContentLoaded',load);
