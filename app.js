const API="https://api.alquran.cloud/v1";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
let surahs=[],currentSurah=null;
const ar=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[+d]);
const toast=m=>{const el=$("#toast");el.textContent=m;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2200)};
async function json(url){const r=await fetch(url);if(!r.ok)throw Error("تعذر الاتصال بمصدر البيانات");const j=await r.json();return j.data||j}
function showView(view){
  $("#homeView").hidden=view!== "home";$("#appView").hidden=view==="home";
  $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  if(view==="quran")renderQuran();if(view==="azkar")renderAzkar();if(view==="duaa")renderDuaa();
  scrollTo({top:0,behavior:"smooth"});
}
$$("[data-view]").forEach(b=>b.onclick=()=>showView(b.dataset.view));
$$("[data-go]").forEach(b=>b.onclick=()=>showView(b.dataset.go));
$("#backHome").onclick=()=>showView("home");
async function renderQuran(){
  $("#viewEyebrow").textContent="المصحف الشريف";$("#viewTitle").textContent="القرآن الكريم";
  const root=$("#viewContent");root.innerHTML='<div class="zikr">جارٍ تحميل السور...</div>';
  try{
    if(!surahs.length)surahs=await json(API+"/surah");
    root.innerHTML='<input id="search" class="search" placeholder="ابحث باسم السورة أو رقمها"><div id="surahGrid" class="surah-grid"></div>';
    const draw=q=>{$("#surahGrid").innerHTML=surahs.filter(s=>s.name.includes(q)||String(s.number).includes(q)).map(s=>`<button class="surah" data-surah="${s.number}"><b>${s.name}</b><small>${s.revelationType==="Meccan"?"مكية":"مدنية"} · ${ar(s.numberOfAyahs)} آية</small></button>`).join("")||'<div class="zikr">لا توجد نتائج</div>';$$("[data-surah]",root).forEach(b=>b.onclick=()=>openSurah(+b.dataset.surah));};
    draw();$("#search").oninput=e=>draw(e.target.value.trim());
  }catch(e){root.innerHTML=`<div class="zikr">${e.message}</div>`}
}
async function openSurah(number){
  const root=$("#viewContent");const surah=surahs.find(s=>s.number===number);if(!surah)return;
  currentSurah=number;root.innerHTML='<div class="zikr">جارٍ تحميل الآيات...</div>';
  try{
    const data=await json(API+"/surah/"+number+"/quran-uthmani");
    root.innerHTML=`<div class="reader-head"><h3>${surah.name}</h3><small>${surah.englishName} · ${ar(surah.numberOfAyahs)} آية</small></div>
      <div class="audio"><select id="reciter"><option value="husary">محمود خليل الحصري</option><option value="minshawy-murattal">محمد صديق المنشاوي</option><option value="ghamadi">سعد الغامدي</option><option value="maher-almuaiqly">ماهر المعيقلي</option></select><audio id="audio" controls preload="metadata"></audio></div>
      <div class="ayah-list" dir="rtl">${data.ayahs.map(a=>`<span class="ayah" data-ayah="${a.numberInSurah}">${a.text}<span class="ayah-number">${ar(a.numberInSurah)}</span></span> `).join("")}</div>`;
    const audio=$("#audio"),reciter=$("#reciter");
    const setAudio=()=>{audio.src=`https://alfurqan.online/api/v1/surah-audio/${reciter.value}/${number}`;audio.load()};
    reciter.onchange=setAudio;setAudio();
    $$(".ayah",root).forEach(a=>a.onclick=()=>{$$(".ayah",root).forEach(x=>x.classList.remove("selected"));a.classList.add("selected");localStorage.setItem("noor-last",JSON.stringify({surah:number,ayah:+a.dataset.ayah,name:surah.name}));toast("تم حفظ موضع القراءة")});
  }catch(e){root.innerHTML=`<div class="zikr">${e.message}</div>`}
}
const azkar={
  morning:["أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ","اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"],
  evening:["أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ","اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ","أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ"],
  prayer:["أَسْتَغْفِرُ اللَّهَ","اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ","سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَاللَّهُ أَكْبَرُ"]
};
function renderAzkar(){
  $("#viewEyebrow").textContent="حصن المسلم";$("#viewTitle").textContent="الأذكار اليومية";
  const root=$("#viewContent");root.innerHTML='<div class="tabs"><button class="tab active" data-type="morning">الصباح</button><button class="tab" data-type="evening">المساء</button><button class="tab" data-type="prayer">بعد الصلاة</button></div><div id="azkarList"></div>';
  const draw=type=>{stateText(type);$$("[data-type]").forEach(b=>b.classList.toggle("active",b.dataset.type===type));$("#azkarList").innerHTML=azkar[type].map((z,i)=>`<article class="zikr"><p>${z}</p><button class="counter" data-i="${i}" data-total="${i===2?33:1}">التسبيح · ٠</button></article>`).join("");$$(".counter").forEach(b=>b.onclick=()=>{let n=+(b.dataset.n||0)+1;b.dataset.n=n;const total=+b.dataset.total;b.textContent=n>=total?"تم الذكر ✓":"التسبيح · "+ar(n);if(n>=total)b.classList.add("done")})};
  $$(".tab").forEach(b=>b.onclick=()=>draw(b.dataset.type));draw("morning");
}
function stateText(){return ""}
const duaas=[
 "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ وَأَكْرِمْ نُزُلَهُ",
 "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا",
 "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ",
 "اللَّهُمَّ اجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ"
];
function renderDuaa(){
  $("#viewEyebrow").textContent="الدعاء والرحمة";$("#viewTitle").textContent="أدعية للمتوفين";
  $("#viewContent").innerHTML=duaas.map((d,i)=>`<article class="duaa"><p>${d}</p><button class="copy" data-copy="${i}">نسخ الدعاء</button></article>`).join("");
  $$("[data-copy]").forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(duaas[+b.dataset.copy]);toast("تم نسخ الدعاء")}catch(e){toast("تعذر النسخ من المتصفح")}})
}
