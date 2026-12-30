/* Lucky Dream v1.2: multi-element dream-to-number linking.
   Uses only numbers already present in data/dreams.json. Never invents numbers. */
(function(w){
'use strict';
const norm=s=>String(s||'').toLocaleLowerCase('th').normalize('NFC').replace(/[\s\u200b]+/g,'').replace(/[ฯๆ]/g,'').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function split(q){
 const s=String(q||'').trim(); if(!s)return [];
 // Split on conjunctions and punctuation; also keep the full query as a candidate phrase.
 const parts=s.split(/(?:\s+และ\s+|\s+กับ\s+|[,，、;；])/).map(x=>x.trim()).filter(Boolean);
 return [...new Set([s,...parts].map(x=>x.trim()).filter(Boolean))];
}
function fields(d){return [d.title,...(d.canonical_keywords||[]),...(d.synonyms||[])].filter(Boolean);}
function rank(field,term){const a=norm(field),b=norm(term);if(!a||!b)return 0;if(a===b)return 100;if(a.includes(b)||b.includes(a))return 65;return 0;}
function extractNumbers(d){
 const out=[];
 (d.interpretations||[]).forEach(i=>{
  const n=i.numbers||{},verified=i.evidence_status==='transcribed_from_source';
  [['single_digits','เลขเด่น'],['two_digit','เลข 2 ตัว'],['three_digit','เลข 3 ตัว'],['four_digit','เลข 4 ตัว']].forEach(([key,label])=>(n[key]||[]).forEach(value=>out.push({value:String(value),label,verified,sourceId:i.source_id||null,summary:i.summary||'',dreamTitle:d.title||''})));
 });
 return out;
}
function analyze(dreams,sources,query){
 const terms=split(query), found=[];
 terms.forEach(term=>{
  const candidates=(dreams||[]).map(d=>{
   let best=0,matched='';fields(d).forEach(f=>{const r=rank(f,term);if(r>best){best=r;matched=f;}});
   return {d,score:best,matched};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if(candidates.length){const cutoff=Math.max(50,candidates[0].score-20);candidates.filter(x=>x.score>=cutoff).slice(0,8).forEach(x=>found.push({term,d:x.d,score:x.score,matched:x.matched}));}
 });
 const seen=new Set(),matches=found.filter(x=>{const k=norm(x.term)+'|'+String(x.d.dream_id);if(seen.has(k))return false;seen.add(k);return true;});
 const src=new Map((sources||[]).map(s=>[s.source_id,s]));
 const nums=[];
 matches.forEach(m=>extractNumbers(m.d).forEach(n=>nums.push({...n,term:m.term,source:src.get(n.sourceId)||null})));
 const unique=[],ns=new Set();nums.forEach(n=>{const k=[n.value,n.label,n.verified,n.sourceId].join('|');if(!ns.has(k)){ns.add(k);unique.push(n);}});
 return {terms,matches,numbers:unique};
}
function render(dreams,sources,query){
 const a=analyze(dreams,sources,query),matched=[...new Set(a.matches.map(x=>x.term))],unmatched=a.terms.filter(t=>!matched.some(m=>norm(m)===norm(t)));
 const groups=(verified)=>['เลขเด่น','เลข 2 ตัว','เลข 3 ตัว','เลข 4 ตัว'].map(label=>{
  const items=a.numbers.filter(n=>n.label===label&&n.verified===verified);if(!items.length)return '';
  const vals=[...new Set(items.map(n=>n.value))];
  const origins=[...new Set(items.map(n=>`${n.term} → ${n.dreamTitle}${n.source?' · '+n.source.name:''}`))];
  return `<div class="numGroup"><b>${label}</b><div class="numbers">${vals.map(v=>`<span class="num">${esc(v)}</span>`).join('')}</div><div class="numberNote">${origins.map(esc).join('<br>')}</div></div>`;
 }).join('');
 const verified=groups(true),symbolic=groups(false);
 return `<div class="analysisBox"><h3>✦ วิเคราะห์องค์ประกอบความฝัน</h3>
 <div class="numberNote">องค์ประกอบที่เชื่อมโยงได้ ${matched.length}/${a.terms.length}</div>
 ${matched.length?matched.map(t=>`<span class="element">${esc(t)}</span>`).join(''):'<div class="numberNote">ยังไม่พบองค์ประกอบที่ตรงกับฐานข้อมูล</div>'}
 ${unmatched.length?`<div class="numberNote">ยังไม่พบในฐานข้อมูล: ${unmatched.map(esc).join(' · ')}</div>`:''}
 <div class="numberNote">ระบบรวบรวมตัวเลขจากรายการที่ตรงกับแต่ละองค์ประกอบ และแสดงที่มาของการเชื่อมโยง ไม่สุ่มหรือคำนวณเลขใหม่</div>
 ${verified?`<div class="numGroup"><b>ตัวเลขจากแหล่งอ้างอิง</b>${verified}</div>`:'<div class="numberNote">ไม่พบตัวเลขที่ถอดจากแหล่งอ้างอิงสำหรับองค์ประกอบที่ค้นหา</div>'}
 ${symbolic?`<div class="numGroup"><b>ตัวเลขที่แนบกับคำอธิบายเชิงสัญลักษณ์</b>${symbolic}</div>`:''}
 ${!a.numbers.length?'<div class="numberNote">ฐานข้อมูลไม่มีตัวเลขสำหรับองค์ประกอบเหล่านี้ จึงไม่แสดงเลขเด่นหรือชุดเลข 2/3/4 ตัว</div>':''}
 </div>`;
}
w.LuckyDreamNumberLinking={analyze,render};
})(window);
