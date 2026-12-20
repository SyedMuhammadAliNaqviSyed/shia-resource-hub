document.addEventListener('DOMContentLoaded',async()=>{
  const grid=document.getElementById('pathGrid');
  const buttons=[...document.querySelectorAll('[data-filter]')];
    const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const files=['data/resources.json','data/additional-resources.json','data/research-resources.json','data/urdu-south-asia-resources.json','data/expansion-batch-01.json','data/expansion-batch-02.json','data/expansion-batch-03.json','data/expansion-batch-04-iran.json'];
  const shareUrl=id=>{const u=new URL(location.href);u.hash='path-'+id;return u.href};
  const copyText=async value=>{
    if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return}
    const field=document.createElement('textarea');field.value=value;field.setAttribute('readonly','');field.style.position='absolute';field.style.left='-9999px';document.body.appendChild(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw new Error('Copy unavailable');
  };
  const sharePath=async(button,path)=>{
    const url=shareUrl(path.id);
    if(navigator.share){try{await navigator.share({title:path.title,text:path.goal,url});return}catch(error){if(error?.name==='AbortError')return}}
    const status=button.closest('.path-card')?.querySelector('[data-share-status]');
    try{await copyText(url);button.textContent='Link copied';if(status)status.textContent='Shareable learning-path link copied.'}
    catch{if(status)status.textContent='Could not copy automatically. Use the page address and the path heading link.'}
    window.setTimeout(()=>{button.textContent='Share this path'},1800);
  };
  try{
    const paths=await fetch('data/learning-paths.json').then(r=>{if(!r.ok)throw new Error('paths unavailable');return r.json()});
    const sets=await Promise.all(files.map(async f=>{const response=await fetch(f);if(!response.ok)throw new Error(f+' returned '+response.status);const data=await response.json();if(!Array.isArray(data))throw new Error(f+' did not contain a resource list');return data;}));
    const map=new Map(sets.flat().filter(x=>x?.id).map(x=>[x.id,x]));
    const render=(filter='all')=>{
      const list=paths.filter(p=>filter==='all'||(p.audience||[]).includes(filter)||p.age_range===filter);
      grid.innerHTML=list.length?list.map(p=>{
        const steps=(p.steps||[]).map(id=>{
          const r=map.get(id);
          return r?'<li><a href="resource/'+encodeURIComponent(id)+'/">'+esc(r.name)+'</a> — '+esc(r.description||'Explore this resource.')+'</li>':'<li>'+esc(id)+' <span class="path-missing">— Resource record unavailable</span></li>';
        }).join('');
        const optional=(p.optional_steps||[]).map(id=>{const r=map.get(id);return r?'<a href="resource/'+encodeURIComponent(id)+'/">'+esc(r.name)+'</a>':esc(id)}).join(', ');
        const languages=Array.isArray(p.language)?p.language.join(' · '):(p.language||'Not specified');
        return '<article class="path-card" id="path-'+esc(p.id)+'" tabindex="-1"><p class="eyebrow">'+esc(p.level)+' · '+esc(p.estimated_time)+'</p><h2>'+esc(p.title)+'</h2><p>'+esc(p.goal)+'</p><div class="path-meta"><span>'+esc(p.age_range)+'</span><span>'+esc(languages)+'</span></div><div class="path-tags">'+(p.engagement||[]).map(x=>'<span class="path-tag">'+esc(x)+'</span>').join('')+'</div>'+(p.before_you_start?'<section class="path-guidance"><h3>Before you start</h3><p>'+esc(p.before_you_start)+'</p></section>':'')+(p.you_will?'<section class="path-guidance"><h3>By the end</h3><p>'+esc(p.you_will)+'</p></section>':'')+'<h3 class="path-step-heading">Your learning steps</h3><ol class="path-steps">'+steps+'</ol>'+(optional?'<p class="path-optional"><strong>Optional deeper reading:</strong> '+optional+'</p>':'')+'<div class="path-actions"><button type="button" class="path-share" data-share-path="'+esc(p.id)+'">Share this path</button><a class="path-directory-link" href="resources.html">Browse all resources →</a></div><p class="path-share-status" data-share-status role="status" aria-live="polite"></p></article>';
      }).join(''):'<div class="empty">No paths match this filter yet.</div>';
      grid.querySelectorAll('[data-share-path]').forEach(button=>{const path=paths.find(p=>p.id===button.dataset.sharePath);if(path)button.onclick=()=>sharePath(button,path)});
    };
    buttons.forEach(b=>b.onclick=()=>{buttons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render(b.dataset.filter)});
    render();
    if(location.hash.startsWith('#path-')){const target=decodeURIComponent(location.hash.slice(1));window.setTimeout(()=>{const card=document.getElementById(target);if(card){card.scrollIntoView({block:'start'});card.focus({preventScroll:true})}},0)}
    const t=document.getElementById('menuToggle'),n=document.getElementById('siteNav');
    if(t&&n)t.onclick=()=>{const open=n.classList.toggle('open');t.setAttribute('aria-expanded',String(open));t.setAttribute('aria-label',open?'Close menu':'Open menu')};
  }catch(e){console.error('Learning paths failed to load:',e);grid.innerHTML='<div class="empty" role="alert"><h2>Learning paths could not be loaded.</h2><p>Check your connection and try again. Your place in the directory has not changed.</p><button type="button" id="retryLearningPaths">Try again</button> <a href="resources.html">Browse all resources →</a></div>';const retry=document.getElementById('retryLearningPaths');if(retry)retry.onclick=()=>location.reload()}
});