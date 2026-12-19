/* Lightweight natural-language query interpreter. Translates obvious user signals into existing filters. Does not make religious judgments. */
(function(){
  const normalize=s=>String(s||'').normalize('NFKC').toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا');
  const tokens=s=>normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const has=(s,terms)=>{
    const source=tokens(s);
    return terms.some(term=>{
      const target=tokens(term);
      if(!target.length)return false;
      if(target.length===1)return source.includes(target[0]);
      const joined=source.join(' ');
      return joined.includes(target.join(' '));
    });
  };
  const agePatterns=[
    [/\b(?:age\s*)?(3|4|5)\s*(?:years?|saal)\b/i,'3–5'],
    [/\b(?:age\s*)?(6|7|8)\s*(?:years?|saal)\b/i,'6–8'],
    [/\b(?:age\s*)?(9|10|11|12)\s*(?:years?|saal)\b/i,'9–12'],
    [/\b(?:age\s*)?(13|14|15|16|17)\s*(?:years?|saal)\b/i,'13–17'],
    [/\b(?:age\s*)?(18|19|20)\s*(?:years?|saal)?\s*(?:\+|plus)?\b/i,'18+']
  ];
  const intentTerms=[
    ['quran',['quran','qur’an','قرآن']],
    ['hadith',['hadith','hadees','حدیث','احادیث']],
    ['duas',['dua','duas','duain','دعاء','دعا']],
    ['history',['history','tareekh','tarikh','تاریخ']],
    ['karbala',['karbala','kerbala','کربلا','ashura','aashura','ashoora','عاشورا','muharram','محرم','maqtal']],
    ['prayer',['prayer','namaz','salah','نماز','wuzu','wudhu','وضو']],
    ['kids',['kids','kid','children','child','bachay','bacha','bache','bachon','bachchon','بچے','بچہ','بچوں']],
    ['youth',['youth','teen','teenager','jawan','jawaan','نوجوان']],
    ['parents',['parent','parents','walidain','والدین','parenting','tarbiyat','maa baap']]
  ];
  const stop=new Set(['the','for','to','a','an','of','and','or','with','in','on','at','by','from','about','please','find','me','my','is','are','kya','hai','hain','mein','ma','mujhe','chahiye','karo','kren','karna','par','se','aur','age','years','year','old','saal','urdu','arabic','arabi','عربی','اردو','persian','farsi','فارسی','english','video','videos','audio','listen','watch','dekhna','ke','ki','ka','ko','liye','kay','k','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','minutes','mins','min']);
  const parse=raw=>{
    const original=String(raw||'').trim(),s=normalize(original);
    const out={q:original,age:'',language:'',type:'',time:''};
    for(const [pattern,value] of agePatterns){if(pattern.test(original)){out.age=value;break}}
    if(has(s,['urdu','اردو']))out.language='Urdu';
    else if(has(s,['arabic','arabi','عربی']))out.language='Arabic';
    else if(has(s,['persian','farsi','فارسی']))out.language='Persian';
    else if(has(s,['english']))out.language='English';
    if(has(s,['video','videos','watch','dekhna','دیکھنا']))out.type='Video';
    else if(has(s,['book','books','kitab','کتاب','reading']))out.type='Book';
    if(/\b(?:5\s*(?:-|to)\s*10|5\s*[-–]\s*10)\s*(?:min|mins|minutes)?\b/i.test(s))out.time='5-10';
    else if(/\b(?:10\s*(?:-|to)\s*20)\s*(?:min|mins|minutes)?\b/i.test(s))out.time='10-20';
    else if(/\b20\s*\+\s*(?:min|mins|minutes)?\b/i.test(s))out.time='20-plus';
    const matched=intentTerms.filter(([,terms])=>has(s,terms)).map(([key])=>key);
    const cleaned=tokens(s).filter(t=>!stop.has(t)&&!intentTerms.some(([key,terms])=>key===t||terms.some(term=>tokens(term).length===1&&tokens(term)[0]===t))).join(' ');
    out.q=[...matched,cleaned].filter(Boolean).join(' ').trim();
    if(!out.q&&!out.language&&!out.age&&!out.type)out.q=original;
    return out;
  };
  window.SRHSmartQuery=parse;
  document.addEventListener('DOMContentLoaded',()=>{
    const input=document.getElementById('directorySearch');if(!input)return;
    let busy=false,last='';
    const applyFilters=p=>{
      const setSel=(id,val)=>{const el=document.getElementById(id);if(!el||!val)return;if([...el.options].some(o=>o.value===val)){el.value=val;el.dispatchEvent(new Event('change',{bubbles:true}))}};
      setSel('languageFilter',p.language);setSel('ageFilter',p.age);setSel('typeFilter',p.type);
    };
    input.addEventListener('input',()=>{
      if(busy)return;
      const raw=input.value;if(raw===last)return;
      const p=parse(raw);
      if(p.q!==raw&&(p.language||p.age||p.type||p.time)){
        busy=true;input.value=p.q;applyFilters(p);
        const url=new URL(location.href);
        if(p.age)url.searchParams.set('age',p.age);
        if(p.language)url.searchParams.set('language',p.language);
        if(p.type)url.searchParams.set('type',p.type);
        if(p.time)url.searchParams.set('time',p.time);
        if(p.q)url.searchParams.set('search',p.q);else url.searchParams.delete('search');
        history.replaceState(null,'',url.href);busy=false;last=p.q;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }else last=raw;
    });
  });
})();