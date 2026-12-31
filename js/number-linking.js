/* Lucky Dream v1.3
   Reads only number values explicitly present in data/dreams.json.
   Does not synthesize 2-, 3-, or 4-digit combinations. */
(function(w){
'use strict';
const norm=s=>String(s||'').toLocaleLowerCase('th').normalize('NFC').replace(/[\s\u200b]+/g,'').replace(/[ฯๆ]/g,'').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TYPES=[['single_digits','เลขเด่น'],['two_digit','เลข 2 ตัว'],['three_digit','เลข 3 ตัว'],['four_digit','เลข 4 ตัว']];
function split(q){
 const s=String(q||'').trim(); if(!s)return [];
 const parts=s.split(/(?:\s+และ\s+|\s+กับ\s+|[,，、;；])/).map(x=>x.trim()).filter(Boolean);
 return [...new Set([s,...parts])];
}
function fields(d){return [d.title,...(d.canonical_keywords||[]),...(d.synonyms||[])].filter(Boolean);}
function rank(field,term){
 const a=norm(field),b=norm(term);
 if(!a||!b)return 0;
 if(a===b)return 100;
 if(a.includes(b)||b.includes(a))return 65;
 return 0;
}
function extractNumbers(d){
 const out=[];
 (Array.isArray(d.interpretations)?d.interpretations:[]).forEach(i=>{
  const n=i.numbers||{},verified=i.evidence_status==='transcribed_from_source';
  TYPES.forEach(([key,label])=>{
   (Array.isArray(n[key])?n[key]:[]).forEach(value=>{
    out.push({value:String(value),label,verified,sourceId:i.source_id||null,
      summary:i.summary||'',dreamTitle:d.title||'',sourceNumberType:i.source_number_type||'',
      evidenceStatus:i.evidence_status||'',notes:i.notes||''});
   });
  });
 });
 return out;
}
function analyze(dreams,sources,query){
 const terms=split(query),found=[];
 terms.forEach(term=>{
  const candidates=(dreams||[]).map(d=>{
   let best=0,matched='';
   fields(d).forEach(f=>{const r=rank(f,term);if(r>best){best=r;matched=f;}});
   return {d,score:best,matched};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if(candidates.length){
   const cutoff=Math.max(50,candidates[0].score-20);
   candidates.filter(x=>x.score>=cutoff).slice(0,8).forEach(x=>found.push({term,d:x.d,score:x.score,matched:x.matched}));
  }
 });
 const seen=new Set(),matches=found.filter(x=>{
  const k=norm(x.term)+'|'+String(x.d.dream_id);
  if(seen.has(k))return false;seen.add(k);return true;
 });
 const src=new Map((sources||[]).map(s=>[s.source_id,s]));
 const numbers=[],numberless=[];
 matches.forEach(m=>{
  const interpretations=Array.isArray(m.d.interpretations)?m.d.interpretations:[];
  interpretations.forEach(i=>{
   const extracted=extractNumbers({...m.d,interpretations:[i]});
   extracted.forEach(n=>numbers.push({...n,term:m.term,source:src.get(n.sourceId)||null}));
   if(i.source_number_type==='explicitly_none')numberless.push({term:m.term,dreamTitle:m.d.title,sourceId:i.source_id,source:src.get(i.source_id)||null,summary:i.summary||''});
  });
 });
 const unique=[],ns=new Set();
 numbers.forEach(n=>{const k=[n.value,n.label,n.verified,n.sourceId,n.term].join('|');if(!ns.has(k)){ns.add(k);unique.push(n);}});
 return {terms,matches,numbers:unique,numberless};
}
function render(dreams,sources,query){
 const a=analyze(dreams,sources,query);
 const matched=[...new Set(a.matches.map(x=>x.term))];
 const unmatched=a.terms.filter(t=>!matched.some(m=>norm(m)===norm(t)));
 const groups=verified=>TYPES.map(([key,label])=>{
  const items=a.numbers.filter(n=>n.label===label&&n.verified===verified);
  if(!items.length)return '';
  const vals=[...new Set(items.map(n=>n.value))];
  const origins=[...new Set(items.map(n=>`${n.term} → ${n.dreamTitle}${n.source?' · '+(n.source.name||n.sourceId):''}`))];
  return `<div class="numGroup"><b>${label}</b><div class="numbers">${vals.map(v=>`<span class="num">${esc(v)}</span>`).join('')}</div><div class="numberNote">${origins.map(esc).join('<br>')}</div></div>`;
 }).join('');
 const verified=groups(true),symbolic=groups(false);
 const noNumberNotes=a.numberless.map(x=>`${x.dreamTitle}${x.source?' · '+(x.source.name||x.sourceId):''}: แหล่งข้อมูลระบุว่าไม่มีเลขนำโชค`);
 return `<div class="analysisBox"><h3>✦ วิเคราะห์องค์ประกอบความฝัน</h3>
 <div class="numberNote">องค์ประกอบที่เชื่อมโยงได้ ${matched.length}/${a.terms.length}</div>
 ${matched.length?matched.map(t=>`<span class="element">${esc(t)}</span>`).join(''):'<div class="numberNote">ยังไม่พบองค์ประกอบที่ตรงกับฐานข้อมูล</div>'}
 ${unmatched.length?`<div class="numberNote">ยังไม่พบในฐานข้อมูล: ${unmatched.map(esc).join(' · ')}</div>`:''}
 <div class="numberNote">แสดงเฉพาะตัวเลขที่ระบุไว้ในฐานข้อมูล ไม่สุ่มและไม่แปลงเลขเดี่ยวเป็นชุดเลขใหม่</div>
 ${verified?`<div class="numGroup"><b>ตัวเลขจากแหล่งอ้างอิง</b>${verified}</div>`:'<div class="numberNote">ไม่พบตัวเลขจากแหล่งอ้างอิงสำหรับคำค้นนี้</div>'}
 ${symbolic?`<div class="numGroup"><b>ตัวเลขที่แนบกับคำอธิบายเชิงสัญลักษณ์</b>${symbolic}</div>`:''}
 ${noNumberNotes.length?`<div class="numberNote">${noNumberNotes.map(esc).join('<br>')}</div>`:''}
 ${!a.numbers.length?'<div class="numberNote">ไม่มีตัวเลขที่ระบุไว้สำหรับองค์ประกอบเหล่านี้ จึงไม่แสดงชุดเลข 2/3/4 ตัว</div>':''}
 </div>`;
}
w.LuckyDreamNumberLinking={analyze,render};
})(window);
