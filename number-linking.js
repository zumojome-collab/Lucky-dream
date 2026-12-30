/* Lucky Dream v1.2 - transparent symbolic number-linking layer
   This layer never overwrites or fabricates source-transcribed numbers. */
(function(){
  const rules = [
    {terms:['งู','蛇'],digits:['5','6','9'],note:'งู'},
    {terms:['ช้าง'],digits:['1','9','8'],note:'ช้าง'},
    {terms:['เสือ'],digits:['3','8','9'],note:'เสือ'},
    {terms:['สุนัข','หมา'],digits:['4','7','8'],note:'สุนัข'},
    {terms:['แมว'],digits:['ค','4','9'],note:'แมว'},
    {terms:['ปลา','ปลาตัว'],digits:['2','6','8'],note:'ปลา'},
    {terms:['เต่า'],digits:['4','7','8'],note:'เต่า'},
    {terms:['นก'],digits:['1','บิน','6'],note:'นก'},
    {terms:['จระเข้'],digits:['2','8','9'],note:'จระเข้'},
    {terms:['กบ'],digits:['2','4','9'],note:'กบ'},
    {terms:['ผี','วิญญาณ'],digits:['0','4','6'],note:'ผี/วิญญาณ'},
    {terms:['พระ','เทพ','สิ่งศักดิ์สิทธิ์'],digits:['1','5','9'],note:'สิ่งศักดิ์สิทธิ์'},
    {terms:['พระพุทธรูป'],digits:['5','8','9'],note:'พระพุทธรูป'},
    {terms:['เงิน','ธนบัตร'],digits:['2','6','8'],note:'เงิน'},
    {terms:['ทอง','ทองคำ'],digits:['4','8','9'],note:'ทอง'},
    {terms:['แหวน'],digits:['2','6','9'],note:'แหวน'},
    {terms:['บ้าน'],digits:['2','4','7'],note:'บ้าน'},
    {terms:['รถ','รถยนต์'],digits:['2','5','8'],note:'รถ'},
    {terms:['เครื่องบิน'],digits:['5','7','9'],note:'เครื่องบิน'},
    {terms:['เรือ'],digits:['3','6','8'],note:'เรือ'},
    {terms:['น้ำ','แม่น้ำ','ทะเล'],digits:['2','5','8'],note:'น้ำ'},
    {terms:['ไฟ','ไฟไหม้'],digits:['1','4','7'],note:'ไฟ'},
    {terms:['ฝน'],digits:['1','2','7'],note:'ฝน'},
    {terms:['ฟัน','ฟันหัก'],digits:['1','3','4'],note:'ฟัน'},
    {terms:['เลือด'],digits:['3','4','7'],note:'เลือด'},
    {terms:['เด็ก','ทารก'],digits:['1','3','5'],note:'เด็ก'},
    {terms:['แต่งงาน','งานแต่ง'],digits:['2','6','9'],note:'งานแต่งงาน'},
    {terms:['ดอกไม้'],digits:['3','5','7'],note:'ดอกไม้'},
    {terms:['ผลไม้'],digits:['2','5','8'],note:'ผลไม้'},
    {terms:['ข้าว'],digits:['1','4','8'],note:'ข้าว'},
    {terms:['งูใหญ่'],digits:['5','6','9'],note:'งูใหญ่'}
  ];
  const norm=s=>String(s||'').toLocaleLowerCase('th').normalize('NFC').replace(/[\s\u200bฯๆ]/g,'');
  const css=`.nl-wrap{margin-top:14px;padding:13px;border:1px solid #8b7046;border-radius:13px;background:linear-gradient(145deg,#2a2140,#171329)}.nl-title{color:#e9cb83;font-weight:700;font-size:14px;margin-bottom:8px}.nl-caption{color:#bcb3d0;font-size:10px;line-height:1.55;margin:8px 0}.nl-group{margin:10px 0}.nl-label{font-size:11px;color:#d8c7a1;margin-bottom:6px}.nl-chips{display:flex;gap:7px;flex-wrap:wrap}.nl-chip{min-width:42px;text-align:center;padding:7px 10px;border:1px solid #ad8746;border-radius:9px;color:#f4d98e;background:#46354c66;font-size:18px;font-weight:800;letter-spacing:1px}.nl-chip.secondary{font-size:15px;color:#e4d7f5;border-color:#66527e;background:#352b4b}.nl-empty{color:#bcb3d0;font-size:12px;padding:5px 0}`;
  if(!document.getElementById('nl-style')){const st=document.createElement('style');st.id='nl-style';st.textContent=css;document.head.appendChild(st)}
  function getMatches(d){
    const fields=[d.title,...(d.canonical_keywords||[]),...(d.synonyms||[])].map(norm);
    return rules.map(r=>({r,hit:r.terms.some(t=>fields.some(f=>f.includes(norm(t))))})).filter(x=>x.hit).map(x=>x.r);
  }
  function unique(a){return [...new Set(a.map(String))]}
  function makeCombos(ds,len){
    const out=[]; for(let i=0;i<ds.length;i++)for(let j=0;j<ds.length;j++){
      if(i===j)continue; const v=ds[i]+ds[j]; if(len===2)out.push(v);
      else for(let k=0;k<ds.length;k++){if(k!==i&&k!==j)out.push(v+ds[k]);}
    } return unique(out).slice(0,12);
  }
  function chips(arr,secondary){return arr.length?`<div class="nl-chips">${arr.map(x=>`<span class="nl-chip ${secondary?'secondary':''}">${esc(x)}</span>`).join('')}</div>`:'<div class="nl-empty">ยังไม่มีข้อมูลตัวเลขในส่วนนี้</div>'}
  function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  const original=window.dreamCard;
  if(typeof original!=='function')return;
  window.dreamCard=function(d){
    const base=original(d);
    const sourceDigits=unique((d.interpretations||[]).filter(i=>i.evidence_status==='transcribed_from_source').flatMap(i=>{const n=i.numbers||{};return [...(n.single_digits||[]),...(n.two_digit||[]),...(n.three_digit||[]),...(n.four_digit||[]) ]}));
    const matched=getMatches(d); const symbolicDigits=unique(matched.flatMap(r=>r.digits)).filter(x=>/^\d$/.test(x));
    const main=symbolicDigits.slice(0,2), secondary=symbolicDigits.slice(2);
    const two=makeCombos(symbolicDigits,2), three=makeCombos(symbolicDigits,3);
    const evidence=sourceDigits.length?`<div class="nl-group"><div class="nl-label">เลขที่ระบุในแหล่งอ้างอิง</div>${chips(sourceDigits,false)}<div class="nl-caption">แสดงตามต้นทางเท่านั้น ไม่แปลงเลขเดี่ยวเป็นเลขชุด</div></div>`:`<div class="nl-caption">ฐานข้อมูลรายการนี้ยังไม่มีเลขที่ถอดจากแหล่งอ้างอิง</div>`;
    const symbolic=matched.length?`<div class="nl-wrap"><div class="nl-title">✦ ตัวเลขเชื่อมโยงตามสัญลักษณ์</div><div class="nl-caption">องค์ประกอบที่จับคู่ได้: ${matched.map(r=>esc(r.note)).join(' · ')}</div><div class="nl-group"><div class="nl-label">เลขเด่น</div>${chips(main,false)}</div><div class="nl-group"><div class="nl-label">เลขรอง</div>${chips(secondary,true)}</div><div class="nl-group"><div class="nl-label">ชุดเลข 2 ตัว (เรียงสลับ)</div>${chips(two,false)}</div><div class="nl-group"><div class="nl-label">ชุดเลข 3 ตัว</div>${chips(three,true)}</div><div class="nl-caption">เป็นการจับคู่เชิงสัญลักษณ์ที่เรียบเรียงเพื่อความบันเทิง ไม่ใช่เลขจากตำรา ไม่ใช่สถิติผลรางวัล และไม่รับประกันผล</div></div>`:`<div class="nl-wrap"><div class="nl-title">✦ ตัวเลขเชื่อมโยง</div><div class="nl-empty">ยังไม่พบกฎจับคู่สัญลักษณ์สำหรับคำฝันนี้ จึงไม่สร้างตัวเลขขึ้นเอง</div><div class="nl-caption">สามารถเพิ่มกฎจับคู่ได้เมื่อมีข้อมูลหรือแหล่งอ้างอิงที่ตรวจสอบแล้ว</div></div>`;
    return base.replace(/<div class="numbers">[\s\S]*?<\/div>/,`<div class="numbers">${sourceDigits.length?sourceDigits.map(x=>`<span class="num">${esc(x)}</span>`).join(''):'<span class="muted">ไม่มีเลขที่ระบุจากแหล่งอ้างอิง</span>'}</div>${evidence}${symbolic}`);
  };
  window.LuckyDreamNumberLinking={version:'1.2',rules:rules.length};
})();
