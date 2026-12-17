/* Üye paneli — premium, sayfaya özel zengin içerikler */
(function () {
  'use strict';
  /* Oturum koruması: giriş yapılmamışsa panel sayfaları açılmaz, girişe yönlendirilir. */
  (function () {
    var ok = false;
    try {
      if (window.SBAuth && window.SBAuth.get()) ok = true;
      if (!ok) {
        var suffix = /^akillikariyer(\.|-site).*\.workers\.dev$/.test(location.hostname) ? '_cf' : '';
        var sess = JSON.parse(localStorage.getItem('akk_session' + suffix) || 'null');
        if (sess && sess.email) ok = true;
      }
    } catch (e) {}
    if (!ok && !/^\/(login|register)\b/.test(location.pathname)) {
      location.replace('/login/');
    }
  })();
  var page = document.body.getAttribute('data-dashboard');
  if (!page) return;
  var careers = window.CAREER_DATA || [];
  var S = window.AKSession;

  var PAGE_BY_PATH = {
    'index.html':'index','tests.html':'tests','results.html':'results',
    'recommendations.html':'recommendations','explore.html':'explore',
    'favorites.html':'favorites','activities.html':'activities',
    'career-roadmap.html':'roadmap','skill-gap.html':'skill-gap',
    'cv-builder.html':'cv-builder','interview-sim.html':'interview-sim',
    'personality-test.html':'personality-test','profile.html':'profile',
    'settings.html':'settings','exams.html':'exams','certificates.html':'certificates',
    'notifications.html':'notifications','skills.html':'skills','leaderboard.html':'leaderboard',
    'test-compare.html':'test-compare','member-data.html':'member-data',
    'portfolio.html':'portfolio','learning.html':'learning','jobs.html':'jobs',
    'calendar.html':'calendar','achievements.html':'achievements','advisor.html':'advisor',
    'progress-report.html':'report','support.html':'support','admin.html':'admin',
    'company-profile.html':'company-profile','my-listings.html':'my-listings','applications.html':'applications',
    'sayisal-test.html':'sayisal','sozel-test.html':'sozel','genel-kultur-test.html':'genel'
  };

  var TITLES = {
    index:['Genel Bakış','Kariyer yolculuğuna dair her şey tek ekranda.'],
    tests:['Kariyer Testim','Kendini keşfetmek için testleri keşfet.'],
    results:['Test Sonuçlarım','İlgi, yetenek ve uyum analizlerin.'],
    recommendations:['Meslek Önerilerim','Profiline göre uyum puanıyla sıralanmış meslekler.'],
    explore:['Meslekleri Keşfet','54 mesleği ara, filtrele ve karşılaştır.'],
    favorites:['Favorilerim','Kaydettiğin meslekler ve hızlı erişim.'],
    activities:['Aktivitelerim','Platformdaki tüm hareketlerinin geçmişi.'],
    roadmap:['Kariyer Yol Haritam','Hedeflediğin mesleğe giden adımlar.'],
    'skill-gap':['Beceri Analizim','Güçlü yönlerin ve geliştirme fırsatların.'],
    'cv-builder':['CV Oluşturucu','Profesyonel özgeçmişini oluştur ve önizle.'],
    'interview-sim':['Mülakat Simülatörü','Pratik yap, geri bildirim al, geliş.'],
    'personality-test':['Kişilik Testi','Big Five ile güçlü yönlerini keşfet.'],
    profile:['Profilim','Kariyer kimliğini oluştur.'],
    settings:['Ayarlar','Hesap, görünüm, bildirim ve gizlilik tercihleri.'],
    exams:['Sınavlar','Kısa sınavları çöz, sertifika kazan.'],
    certificates:['Sertifikalarım','Kazandığın sertifikalar.'],
    notifications:['Bildirimler','Sınav ve sistem bildirimleri.'],
    skills:['Becerilerim','Beceri düzeylerini takip et.'],
    leaderboard:['Liderlik Tablosu','En yüksek test skorları.'],
    'test-compare':['Test Karşılaştırma','Son iki denemeni karşılaştır.'],
    'member-data':['Üye Verileri','Üyelerin CV ve test cevapları'],
    portfolio:['Portfolyo Oluşturucu','Profesyonel portfolyonu oluştur ve paylaş.'],
    learning:['Eğitim Merkezi','Ücretsiz ve güvenilir kaynaklarla öğren.'],
    jobs:['İş ve Staj Fırsatları','Doğrulanmış fırsatları keşfet.'],
    calendar:['Kariyer Takvimim','Görevlerini planla, hedeflerini takip et.'],
    achievements:['Başarılarım','Gerçek gelişiminle kazanılan rozetler.'],
    advisor:['AI Kariyer Danışmanı','Kariyer sorularında akıllı rehber.'],
    report:['Gelişim Raporu','Haftalık ve aylık ilerlemen.'],
    support:['Destek Merkezi','Sorunlarını ilet, yanıtlarını takip et.'],
    admin:['Yönetim Paneli','İçerik, ilan, destek ve sistem yönetimi.'],
    'company-profile':['İşletme Profilim','İş yeri bilgilerini yönet.'],
    'my-listings':['İlanlarım','Yayınladığın ilanları yönet.'],
    applications:['Başvurular','İlanlarına gelen başvuruları değerlendir.'],
    'sayisal':['Sayısal Mantık Testi','12 soruda sayı dizileri, oran-orantı ve problem çözme.'],
    'sozel':['Sözel Mantık & Dil Testi','12 soruda eş/zıt anlam, analoji ve dil bilgisi.'],
    'genel':['Genel Kültür & Dijital Okuryazarlık','12 soruda günlük yaşam, dijital güvenlik ve genel kültür.']
  };

  var NAV = [
    ['index','Genel Bakış','layout-dashboard','index.html'],
    ['tests','Kariyer Testim','clipboard-check','tests.html'],
    ['results','Test Sonuçlarım','file-bar-chart','results.html'],
    ['recommendations','Meslek Önerilerim','sparkles','recommendations.html'],
    ['explore','Meslekleri Keşfet','search','explore.html'],
    ['favorites','Favorilerim','heart','favorites.html'],
    ['activities','Aktivitelerim','activity','activities.html'],
    ['sep1','','',''],
    ['roadmap','Kariyer Yol Haritam','map','career-roadmap.html'],
    ['skill-gap','Beceri Analizim','target','skill-gap.html'],
    ['cv-builder','CV Oluşturucu','file-text','cv-builder.html'],
    ['interview-sim','Mülakat Simülatörü','mic','interview-sim.html'],
    ['personality-test','Kişilik Testi','brain','personality-test.html'],
    ['exams','Sınavlar','clipboard-list','exams.html'],
    ['certificates','Sertifikalarım','award','certificates.html'],
    ['notifications','Bildirimler','bell','notifications.html'],
    ['skills','Becerilerim','layers','skills.html'],
    ['leaderboard','Liderlik','trophy','leaderboard.html'],
    ['test-compare','Test Karşılaştırma','git-compare','test-compare.html'],
    ['member-data','Üye Verileri','users','member-data.html'],
    ['sep3','','',''],
    ['portfolio','Portfolyo Oluşturucu','briefcase','portfolio.html'],
    ['learning','Eğitim Merkezi','book-open','learning.html'],
    ['jobs','İş ve Staj Fırsatları','search','jobs.html'],
    ['calendar','Kariyer Takvimim','calendar-days','calendar.html'],
    ['achievements','Başarılarım','award','achievements.html'],
    ['advisor','AI Kariyer Danışmanı','sparkles','advisor.html'],
    ['report','Gelişim Raporu','chart-column','progress-report.html'],
    ['support','Destek Merkezi','life-buoy','support.html'],
    ['admin','Yönetim Paneli','shield-check','admin.html'],
    ['company-profile','İşletme Profilim','building-2','company-profile.html'],
    ['my-listings','İlanlarım','megaphone','my-listings.html'],
    ['applications','Başvurular','inbox','applications.html'],
    ['sep2','','',''],
    ['profile','Profilim','user-cog','profile.html'],
    ['settings','Ayarlar','settings','settings.html']
  ];

  function h(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function icon(n,st){ return '<i data-lucide="'+n+'"'+(st?' style="'+st+'"':' class="px-ic"')+'></i>'; }
  function refreshIcons(){ if(window.lucide) window.lucide.createIcons(); }
  function navHtml(){
    return NAV.map(function(n){
      if(n[0].indexOf('sep')===0) return '<div class="nav-sep"></div>';
      return '<a href="/dashboard/'+n[3]+'" data-nav="'+n[0]+'">'+icon(n[2])+'<span>'+n[1]+'</span></a>';
    }).join('');
  }
  function favs(){ try{return JSON.parse(localStorage.getItem('akk_favorites')||'[]');}catch(e){return [];} }
  function saveFavs(f){ localStorage.setItem('akk_favorites',JSON.stringify(f)); }
  function toggleFav(slug){ var f=favs(),i=f.indexOf(slug); if(i<0)f.push(slug);else f.splice(i,1); saveFavs(f); render(); }
  function norm(s){ return String(s||'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c'); }
  function cardHead(title,sub,action){ return '<div class="px-card-head"><div><h2>'+title+'</h2><p class="muted">'+sub+'</p></div>'+(action||'')+'</div>'; }
  function badge(text,tone){ return '<span class="px-badge '+(tone||'')+'">'+text+'</span>'; }
  function chip(text,active,attr){ return '<button type="button" class="px-chip'+(active?' active':'')+'" '+(attr||'')+'>'+text+'</button>'; }

  function careerCard(c,score){
    var fav = favs().indexOf(c.slug)!==-1;
    return '<article class="px-career">'+
      '<a class="px-career-main" href="/meslek/'+encodeURIComponent(c.slug)+'">'+
        (c.photo?'<img src="'+h(c.photo)+'" alt="" loading="lazy">':'<div class="px-career-photo">'+icon('briefcase')+'</div>')+
        '<div class="px-career-info"><b>'+h(c.name)+'</b><small>'+h(c.category)+'</small>'+
        '<span>'+h((c.summary||'').slice(0,68))+'…</span></div>'+
      '</a>'+
      '<div class="px-career-foot">'+(c.salary?'<span>'+icon('wallet')+' '+h(c.salary)+'</span>':'<span>'+icon('graduation-cap')+' '+h(c.education||'—')+'</span>')+
        (score?'<b class="px-score">%'+score+'</b>':'')+
        '<button type="button" class="px-fav'+(fav?' on':'')+'" data-fav="'+h(c.slug)+'" aria-label="Favorilere ekle">'+icon('heart')+'</button>'+
      '</div></article>';
  }
  function statCards(){
    return '<div class="panel-stats">'+
      '<div class="panel-stat"><div class="ic">'+icon('layers')+'</div><b>10</b><span>Meslek kategorisi</span></div>'+
      '<div class="panel-stat"><div class="ic">'+icon('briefcase')+'</div><b>54</b><span>Tanıtılan meslek</span></div>'+
      '<div class="panel-stat"><div class="ic">'+icon('clipboard-check')+'</div><b>12</b><span>Kariyer testi sorusu</span></div>'+
      '<div class="panel-stat"><div class="ic">'+icon('heart')+'</div><b>'+favs().length+'</b><span>Favori meslek</span></div>'+
      '</div>';
  }

  /* ---------------- Genel Bakış ---------------- */
  function ovStat(ic,label,value,tone){
    return '<div class="ov-stat"><span class="ov-stat-ic '+(tone||'')+'">'+icon(ic)+'</span><div><b>'+h(value)+'</b><span>'+label+'</span></div></div>';
  }
  function ovTask(name,pct,link,ic){
    return '<a class="ov-task" href="'+link+'"><span class="ov-task-ic'+(pct===100?' done':'')+'">'+icon(pct===100?'check':ic)+'</span>'+
      '<span class="ov-task-body"><b>'+name+'</b><span class="ov-task-bar"><i style="width:'+pct+'%"></i></span></span>'+
      '<small class="'+(pct===100?'ok':'')+'">'+(pct===100?'Tamamlandı':'%'+pct)+'</small>'+icon('chevron-right','width:15px;height:15px')+'</a>';
  }
  function renderIndex(){
    var s=S?S.get():null, now=new Date(), hr=now.getHours();
    var greet=hr<12?'Günaydın':hr<18?'İyi günler':'İyi akşamlar';
    var first=(s&&s.name)?s.name.split(' ')[0]:'Üye';
    var scores=[];
    ['career','personality','interview'].forEach(function(k){
      (((window.TestRetry&&TestRetry.attempts(k))||[])).forEach(function(a){if(typeof a.score==='number')scores.push(a.score);});
    });
    var score=scores.length?Math.round(scores.reduce(function(a,b){return a+b;},0)/scores.length):0;
    var done=['career','personality','interview'].filter(function(k){return window.TestRetry&&TestRetry.attempts(k).length;}).length;
    var certs=0;try{certs=JSON.parse(localStorage.getItem('akk_certificates_v1')||'[]').length;}catch(e){}
    var date=now.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});

    var hero='<section class="ov-hero"><span class="ov-grid"></span><span class="ov-orb"></span>'+
      '<div class="ov-hero-main"><span class="ov-eyebrow">'+icon('sparkles')+' KARİYER MERKEZİ</span>'+
      '<h2>'+greet+', <em>'+h(first)+'</em> <span class="ov-wave">👋</span></h2>'+
      '<p>Kariyerinde bugün bir adım daha ileri git. İlerlemen, önerilerin ve araçların hazır.</p>'+
      '<div class="ov-hero-actions"><a class="primary" href="/career-test">'+icon('arrow-right')+' Teste devam et</a>'+
      '<a href="/dashboard/personality-test.html" data-nav="personality-test">'+icon('brain')+' Kişilik testi</a></div>'+
      '<div class="ov-date">'+icon('clock')+' '+h(date)+'</div></div>'+
      '<div class="ov-hero-side"><div class="ov-ring" style="--p:'+score+'"><div><b>'+(scores.length?score:'—')+'</b><small>/100</small></div></div>'+
      '<span>Ortalama test skorun</span><i>'+done+' / 3 test tamamlandı</i></div></section>';

    var stats='<div class="ov-stats">'+
      ovStat('brain','Tamamlanan test',done+' / 3')+
      ovStat('heart','Favori meslek',favs().length,'rose')+
      ovStat('award','Sertifika',certs,'amber')+
      ovStat('briefcase','Keşfedilecek meslek',careers.length,'violet')+'</div>';

    var tasks='<div class="ov-card"><div class="ov-card-head"><div><span class="ov-kicker">GÜNLÜK HEDEF</span><h3>Bugünün odağı</h3><p>Küçük adımlar, büyük fark.</p></div>'+badge(done+' / 3','accent')+'</div>'+
      '<div class="ov-tasks">'+
      ovTask((window.TestRetry&&TestRetry.attempts('career').length)?'Kariyer testi tamamlandı':'Kariyer testine başla',(window.TestRetry&&TestRetry.attempts('career').length)?100:0,'/career-test','clipboard-check')+
      ovTask((window.TestRetry&&TestRetry.attempts('personality').length)?'Kişilik testi tamamlandı':'Kişilik envanterini çöz',(window.TestRetry&&TestRetry.attempts('personality').length)?100:0,'/dashboard/personality-test.html','brain')+
      ovTask((window.TestRetry&&TestRetry.attempts('interview').length)?'Mülakat pratiği tamamlandı':'Mülakat pratiğini yap',(window.TestRetry&&TestRetry.attempts('interview').length)?100:0,'/dashboard/interview-sim.html','mic')+
      '</div></div>';

    var coach='<div class="ov-card ov-coach"><div class="ov-card-head"><div><span class="ov-kicker">YAPAY ZEKÂ</span><h3>AI Kariyer Koçu</h3><p>Aklına takılanı anında sor.</p></div>'+badge('Çevrimiçi','success')+'</div>'+
      '<p class="ov-muted">Maaşlar, meslek detayları, yol haritası ve mülakat ipuçları — tek tıkla yanında.</p>'+
      '<div class="ov-prompts"><button data-ask-coach="Yazılımcı maaşı ne kadar?">'+icon('wallet')+' Maaşlar</button>'+
      '<button data-ask-coach="Bana uygun meslekleri söyle">'+icon('target')+' Öneriler</button>'+
      '<button data-ask-coach="Mülakata nasıl hazırlanırım?">'+icon('mic')+' Mülakat</button></div></div>';

    var recs='<div class="ov-card"><div class="ov-card-head"><div><span class="ov-kicker">SANA ÖZEL</span><h3>Meslek önerileri</h3><p>Profiline göre seçilmiş meslekler.</p></div>'+
      '<a class="ov-link" href="/dashboard/recommendations.html" data-nav="recommendations">Tümünü gör →</a></div>'+
      '<div class="rc-grid">'+careers.slice(0,3).map(function(c,i){return recCard(c,96-i*4);}).join('')+'</div></div>';

    var acts=[['check-circle','Kariyer testini tamamladın','Genel uyum '+score,'Bugün','success'],
      ['eye','Meslek detayı incelendi',careers[0]?careers[0].name:'Yazılım Mühendisliği','Dün','accent'],
      ['heart','Yeni favori eklendi',favs().length+' meslek favorilerinde','2 gün önce','rose']];
    var feed='<div class="ov-card"><div class="ov-card-head"><div><span class="ov-kicker">HAREKET AKIŞIN</span><h3>Son aktiviteler</h3><p>Yolculuğundaki son adımlar.</p></div>'+
      '<a class="ov-link" href="/dashboard/activities.html" data-nav="activities">Tümünü gör →</a></div><div class="ov-feed">'+
      acts.map(function(a){return '<div class="ov-feed-item"><span class="ov-feed-ic '+a[4]+'">'+icon(a[0])+'</span><span><b>'+a[1]+'</b><small>'+a[2]+'</small></span><time>'+a[3]+'</time></div>';}).join('')+'</div></div>';

    var tools='<div class="ov-card"><div class="ov-card-head"><div><span class="ov-kicker">HIZLI ERİŞİM</span><h3>Araçların</h3><p>En çok kullandığın alanlar.</p></div></div>'+
      '<div class="ov-tools"><a href="/dashboard/cv-builder.html" data-nav="cv-builder">'+icon('file-text')+'<span>CV Oluşturucu</span>'+icon('chevron-right','width:15px;height:15px')+'</a>'+
      '<a href="/dashboard/career-roadmap.html" data-nav="roadmap">'+icon('map')+'<span>Kariyer Yol Haritam</span>'+icon('chevron-right','width:15px;height:15px')+'</a>'+
      '<a href="/dashboard/skill-gap.html" data-nav="skill-gap">'+icon('target')+'<span>Beceri Analizim</span>'+icon('chevron-right','width:15px;height:15px')+'</a>'+
      '<a href="/dashboard/exams.html" data-nav="exams">'+icon('clipboard-list')+'<span>Sınav Merkezi</span>'+icon('chevron-right','width:15px;height:15px')+'</a></div></div>';

    var cta='<div class="ov-cta"><span class="ov-cta-ic">'+icon('map')+'</span><div><h3>Kariyer yol haritanı oluştur</h3><p>Hedefine giden adımları bugün planla.</p></div>'+
      '<a class="primary" href="/dashboard/career-roadmap.html" data-nav="roadmap">Yol haritasını aç →</a></div>';

    return hero+stats+'<div class="ov-two">'+tasks+coach+'</div>'+recs+'<div class="ov-two">'+feed+tools+'</div>'+cta;
  }

  /* ---------------- Testler ---------------- */
  function renderTests(){
    var items=[
      ['career','clipboard-check','Kariyer Testi','İlgi, yetenek ve çalışma tercihlerini 4 boyutta analiz eder.','12 soru','~5 dk','/career-test'],
      ['personality','brain','Kişilik Testi','Big Five modeliyle kişilik profilini çıkarır, meslek önerir.','20 soru','~6 dk','/dashboard/personality-test.html'],
      ['interview','mic','Mülakat Simülatörü','Sorulara cevap ver, anlık puan ve geri bildirim al.','8 soru','~10 dk','/dashboard/interview-sim.html'],
      ['sayisal','sigma','Sayısal Mantık Testi','Sayı dizileri, oran-orantı ve problem çözme — gerçek sorularla.','12 soru','~6 dk','/dashboard/sayisal-test.html'],
      ['sozel','type','Sözel Mantık & Dil Testi','Eş/zıt anlamlı, analoji ve dil bilgisi — gerçek sorularla.','12 soru','~5 dk','/dashboard/sozel-test.html'],
      ['genel','globe','Genel Kültür & Dijital Okuryazarlık','Günlük yaşam, dijital güvenlik ve genel kültür bilgini ölç.','12 soru','~5 dk','/dashboard/genel-kultur-test.html']
    ];
    var attemptsBy=function(k){return (window.TestRetry?TestRetry.attempts(k):[])||[];};
    var history=[];
    var cards=items.map(function(x){
      var arr=attemptsBy(x[0]);
      var done=arr.length>0;
      var last=done?arr[arr.length-1]:null;
      var status=done?'Test tamamlandı':'Teste başla';
      var tone=done?'success':'warning';
      if(done){history.push({name:x[2],date:last.date||'',score:(last.score!=null?last.score:(last.average!=null?last.average:0)),count:arr.length});}
      return '<article class="panel-card px-test-card"><div class="px-test-ic">'+icon(x[1])+'</div>'+
        '<div class="px-test-meta">'+badge(status,tone)+'</div><h2>'+x[2]+'</h2><p class="muted">'+x[3]+'</p>'+
        '<div class="px-test-facts"><span>'+icon('list-checks')+' '+x[4]+'</span><span>'+icon('clock')+' '+x[5]+'</span>'+
        (done?'<span>'+icon('check-circle')+' '+arr.length+' deneme</span>':'')+'</div>'+
        '<div class="px-task-bar"><i style="width:'+(done?100:0)+'%"></i></div>'+
        '<div class="panel-actions"><a class="primary" href="'+x[6]+'">'+status+'</a>'+(done?'<a href="/dashboard/results.html" data-nav="results">Sonuçlar</a>':'')+'</div></article>';
    }).join('');
    var historyHtml=history.length?history.map(function(r){
      return '<div class="px-history-row"><span class="px-history-ic">'+icon('check')+'</span><div><b>'+h(r.name)+'</b><small>'+r.count+' deneme · son skor %'+r.score+'</small></div><time>'+h(r.date)+'</time></div>';
    }).join(''):'<div class="px-history-row"><span class="px-history-ic alt">'+icon('compass')+'</span><div><b>Henüz test tamamlanmadı</b><small>Testleri tamamladıkça geçmişin burada oluşur.</small></div></div>';
    return '<div class="ux-page-hero"><div>'+badge('TEST MERKEZİ','accent')+'<h2>Kendini keşfetmenin en keyifli yolu</h2>'+
      '<p>Her test farklı bir yönünü ortaya çıkarır. Sonuçların profilinde birikir ve meslek önerilerini güçlendirir.</p></div><span class="ux-hero-ic">'+icon('sparkles')+'</span></div>'+
      '<div class="panel-grid" style="margin-top:20px">'+cards+'</div>'+
      '<div class="panel-card" style="margin-top:18px">'+cardHead('Test geçmişin','Hesabınla tamamladığın değerlendirmeler.')+historyHtml+'</div>';
  }

  /* ---------------- Sonuçlar ---------------- */
  var RS_DIM={T:'Teknoloji İlgisi',A:'Analitik Düşünme',S:'İletişim Becerisi',Y:'Yaratıcılık'};
  var RS_ICON={T:'cpu',A:'brain',S:'messages-square',Y:'lightbulb'};
  function rsInferDim(q){
    var t=String(q||'');
    if(/yazılım|teknoloji|kod|sistem|araç|bt /i.test(t))return 'T';
    if(/topluluk|anlat|insan|iletişim|dinle|ikna/i.test(t))return 'S';
    if(/problem|analiz|parça|veri|mantık|hesap/i.test(t))return 'A';
    if(/yaratıcı|fikir|tasar|görsel|özgün|hayal/i.test(t))return 'Y';
    return null;
  }
  function rsAnalysis(attempt){
    var detail=(attempt&&attempt.detail)||[],scores=(attempt&&attempt.scores)||{};
    var rows=detail.map(function(d){
      var dims=d.dims&&Object.keys(d.dims).length?d.dims:null;
      if(!dims){var k=rsInferDim(d.q);if(k){var v=Number(String(d.a||'').trim());dims={};dims[k]=isFinite(v)&&v>=1&&v<=5?v:3;}}
      return {q:d.q,a:d.a,dims:dims||{}};
    });
    var inferred={};
    rows.forEach(function(d){Object.keys(d.dims).forEach(function(k){inferred[k]=(inferred[k]||0)+d.dims[k];});});
    return Object.keys(RS_DIM).map(function(k){
      var items=rows.filter(function(d){return d.dims[k]>0;}).map(function(d){return {q:d.q,a:d.a,val:d.dims[k]};});
      var sc=typeof scores[k]==='number'?scores[k]:(items.length?Math.min(100,Math.round((inferred[k]/items.length)/5*100)):null);
      return {key:k,label:RS_DIM[k],icon:RS_ICON[k],score:sc,items:items};
    });
  }
  function rsVerdict(a){
    if(a.score==null)return 'Bu boyutta yeterli cevap verisi yok.';
    if(a.score>=80)return 'İşaretlediğin cevaplar bu boyutta çok güçlü bir eğilime işaret ediyor.';
    if(a.score>=60)return 'Cevapların bu boyutta sağlam bir potansiyel gösteriyor.';
    if(a.score>=40)return 'Cevapların bu alanda gelişime açık bir profil gösteriyor.';
    return 'İşaretlediğin cevaplar bu boyutta desteklenmesi gereken bir alan olduğunu gösteriyor.';
  }
  function rsAnalysisHtml(analysis){
    return analysis.map(function(a){
      var items=a.items.length?a.items.map(function(it){
        return '<li><span>'+h(it.q)+'</span><b>→ İşaretlediğin: '+h(it.a)+'</b></li>';
      }).join(''):'<li class="rs-an-none">Bu boyuta doğrudan etki eden cevap işaretlenmemiş.</li>';
      return '<div class="rs-an-item"><span class="rs-an-ic">'+icon(a.icon)+'</span><div>'+
        '<div class="rs-an-top"><h4>'+a.label+'</h4>'+(a.score!=null?'<span>%'+a.score+'</span>':'<span class="rs-an-na">—</span>')+'</div>'+
        '<p class="rs-an-lead">'+a.items.length+' sorudaki tercihin bu boyutu belirledi.</p>'+
        '<ul>'+items+'</ul><p class="rs-an-note">'+rsVerdict(a)+'</p></div></div>';
    }).join('');
  }
  function renderResults(){
    var saved=null;
    try{saved=JSON.parse(localStorage.getItem('akk_test_result')||'null');}catch(e){}
    var DIM_LABEL={T:'Teknoloji İlgisi',A:'Analitik Düşünme',S:'İletişim Becerisi',Y:'Yaratıcılık'};
    var DIM_ICON={T:'cpu',A:'brain',S:'messages-square',Y:'lightbulb'};
    var bars=saved?Object.keys(saved.scores||{}).map(function(k){return [DIM_LABEL[k]||k,saved.scores[k]];}):
      [['Teknoloji İlgisi',92],['Analitik Düşünme',88],['İletişim Becerisi',71],['Yaratıcılık',63]];
    var avg=saved?saved.average:81;
    var topCareers=(saved&&saved.careers||[]).map(function(slug){return careers.filter(function(c){return c.slug===slug;})[0];}).filter(Boolean);
    if(!topCareers.length)topCareers=careers.slice(0,3);
    var top=(saved&&saved.top)||['Teknoloji İlgisi','Analitik Düşünme'];
    var date=saved?new Date(saved.date).toLocaleDateString('tr-TR'):'—';
    var history=[];
    ['career','personality','interview'].forEach(function(k){
      (((window.TestRetry&&TestRetry.attempts(k))||[])).forEach(function(a){
        history.push({label:{career:'Kariyer Testi',personality:'Kişilik Testi',interview:'Mülakat Simülatörü'}[k],
          score:a.score||a.average||0,date:a.date||'',mode:a.mode||''});
      });
    });

    var latest=null;
    ((window.TestRetry&&TestRetry.attempts('career'))||[]).slice().reverse().some(function(a){if(a&&a.detail&&a.detail.length){latest=a;return true;}return false;});
    if(!latest&&saved&&saved.detail&&saved.detail.length)latest=saved;
    if(latest&&latest.scores){
      bars=Object.keys(RS_DIM).map(function(k){return [RS_DIM[k],latest.scores[k]];});
      avg=(typeof latest.score==='number'?latest.score:(typeof latest.average==='number'?latest.average:avg));
      var bestKey=Object.keys(RS_DIM).sort(function(a,b){return (latest.scores[b]||0)-(latest.scores[a]||0);})[0];
      top=[RS_DIM[bestKey]];
    }
    var analysis=rsAnalysis(latest);

    var hero='<section class="rs-hero"><span class="rs-grid"></span><span class="rs-orb"></span><div class="rs-hero-main">'+
      '<span class="rs-eyebrow">'+icon('file-bar-chart')+' TEST SONUÇLARIN</span>'+
      '<h2>'+(saved?'Yetenek haritan <em>hazır</em>':'Sonuçların burada <em>görünecek</em>')+'</h2>'+
      '<p>'+(saved?'12 soruluk kariyer testi sonucun · '+h(date):'Henüz test çözmedin. Aşağıdaki örnek analizi inceleyebilirsin.')+'</p>'+
      '<div class="rs-hero-actions"><a class="primary" href="/career-test">'+icon('arrow-right')+' '+(saved?'Testi tekrar çöz':'Kariyer testini çöz')+'</a>'+
      '<a href="/dashboard/tests.html" data-nav="tests">'+icon('clipboard-check')+' Tüm testler</a></div></div>'+
      '<div class="rs-hero-side"><div class="rs-ring" style="--p:'+avg+'"><div><b>'+avg+'</b><small>/100</small></div></div>'+
      '<span>Genel uyum skorun</span><i>'+h(top[0]||'')+'</i></div></section>';

    var stats='<div class="rs-stats">'+
      '<div class="rs-stat"><span class="rs-stat-ic teal">'+icon('target')+'</span><div><b>%'+avg+'</b><span>Genel uyum</span></div></div>'+
      '<div class="rs-stat"><span class="rs-stat-ic violet">'+icon('sparkles')+'</span><div><b>'+h(top[0]||'—')+'</b><span>En güçlü boyut</span></div></div>'+
      '<div class="rs-stat"><span class="rs-stat-ic amber">'+icon('clipboard-check')+'</span><div><b>'+history.length+'</b><span>Toplam deneme</span></div></div>'+
      '<div class="rs-stat"><span class="rs-stat-ic rose">'+icon('calendar')+'</span><div><b>'+h(date)+'</b><span>Son test tarihi</span></div></div></div>';

    var dimDesc=function(v){return v>=80?'Bu boyutta çok güçlü bir potansiyelin var; hedef mesleğinde avantaj sağlar.':v>=60?'Bu boyutta sağlam bir temelin var. Biraz daha pratikle güçlenebilir.':v>=40?'Bu alanda gelişime açık yönlerin var; küçük egzersizlerle ilerleyebilirsin.':'Bu boyutu geliştirmek için düzenli pratik yapmanı öneririz.';};
    var dims='<div class="rs-card"><div class="rs-card-head"><div><span class="rs-kicker">YETENEK ANALİZİ</span><h3>Boyut bazında sonuçlar</h3><p>Her boyuttaki gücünü ve gelişim alanını gör.</p></div>'+badge(saved?'Gerçek sonuç':'Örnek analiz',saved?'success':'warning')+'</div>'+
      '<div class="rs-dims">'+bars.map(function(b,i){
        var tone=b[1]>=80?'high':b[1]>=60?'mid':'low';
        return '<div class="rs-dim '+tone+'"><span class="rs-dim-ic">'+icon(DIM_ICON[Object.keys(DIM_LABEL)[i]]||'activity')+'</span>'+
          '<div class="rs-dim-body"><div class="rs-dim-top"><b>'+h(b[0])+'</b><span>%'+b[1]+'</span></div>'+
          '<div class="rs-dim-bar"><i style="width:'+b[1]+'%"></i></div><p>'+dimDesc(b[1])+'</p></div></div>';
      }).join('')+'</div></div>';

    var strong=bars.filter(function(b){return b[1]>=70;}),grow=bars.filter(function(b){return b[1]<70;});
    var split='<div class="rs-two">'+
      '<div class="rs-card rs-split-card"><div class="rs-card-head"><div><span class="rs-kicker">ÖNE ÇIKANLAR</span><h3>Güçlü yönlerin</h3></div><span class="rs-split-ic ok">'+icon('trending-up')+'</span></div>'+
      '<div class="rs-tags">'+(strong.length?strong.map(function(b){return '<span>'+icon('check')+' '+h(b[0])+' <b>%'+b[1]+'</b></span>';}).join(''):'<p class="rs-empty">Bu kategoride henüz güçlü boyut yok.</p>')+'</div>'+
      '<p class="rs-hint">Bu yönlerini CV ve mülakatlarda öne çıkarabilirsin.</p></div>'+
      '<div class="rs-card rs-split-card"><div class="rs-card-head"><div><span class="rs-kicker">GELİŞİM ALANI</span><h3>Üzerine çalışabileceklerin</h3></div><span class="rs-split-ic warn">'+icon('trending-down')+'</span></div>'+
      '<div class="rs-tags">'+(grow.length?grow.map(function(b){return '<span>'+icon('target')+' '+h(b[0])+' <b>%'+b[1]+'</b></span>';}).join(''):'<p class="rs-empty">Geliştirilmesi gereken boyut görünmüyor.</p>')+'</div>'+
      '<p class="rs-hint">Kısa projeler ve pratik testlerle bu alanları güçlendirebilirsin.</p></div></div>';

    var careersHtml='<div class="rs-card"><div class="rs-card-head"><div><span class="rs-kicker">EŞLEŞME</span><h3>Sana önerilen meslekler</h3><p>Test sonucuna göre en uygun meslekler.</p></div>'+
      '<a class="rs-link" href="/dashboard/recommendations.html" data-nav="recommendations">Tümünü gör →</a></div>'+
      '<div class="rc-grid">'+topCareers.slice(0,3).map(function(c,i){return recCard(c,96-i*6);}).join('')+'</div></div>';

    var hist='<div class="rs-card"><div class="rs-card-head"><div><span class="rs-kicker">GEÇMİŞ</span><h3>Test denemelerin</h3><p>Yaptığın testlerin geçmişi.</p></div>'+
      (history.length>=2?'<button type="button" class="rs-compare" data-cmp="career">'+icon('git-compare-arrows')+' Karşılaştır</button>':'')+'</div>'+
      (history.length?'<div class="rs-history">'+history.slice().reverse().slice(0,6).map(function(a){
        return '<div class="rs-history-item"><span class="rs-hist-ic">'+icon('clipboard-check')+'</span><span><b>'+h(a.label)+'</b><small>'+h(a.date)+(a.mode==='different'?' · Farklı sorular':a.mode==='same'?' · Aynı test':'')+'</small></span><b class="rs-hist-score">%'+a.score+'</b></div>';
      }).join('')+'</div>':'<div class="rs-no-history">'+icon('clock')+'<b>Henüz test denemesi yok</b><p>Bir test çözdüğünde denemelerin burada listelenir.</p></div>')+'</div>';

    var answerCard='<div class="rs-card"><div class="rs-card-head"><div><span class="rs-kicker">CEVAP BAZLI ANALİZ</span><h3>İşaretlediğin cevaplara göre yetenek analizin</h3><p>Sınavda seçtiğin her seçeneği algıladık; yorumları buna göre oluşturduk.</p></div>'+
      (latest?badge('Cevaplar işlendi','success'):badge('Cevap verisi yok','warning'))+'</div>'+
      (latest?'<div class="rs-an-list">'+rsAnalysisHtml(analysis)+'</div>':
      '<div class="rs-no-history">'+icon('clipboard-check')+'<b>Henüz işaretlenmiş cevap yok</b><p>Kariyer testini çözdüğünde boyut bazlı cevap analizin burada görünür.</p></div>')+'</div>';

    var membersHtml='';
    if(!demoOnly()&&window.MemberData){
      var memCards=MemberData.get().map(function(m){
        var att=((m.tests&&m.tests.career)||[]).slice().reverse().filter(function(a){return a&&a.answers&&a.answers.length;})[0];
        var an=rsAnalysis(att&&!att.detail&&att.answers?{detail:att.answers,scores:att.scores}:att),ans=(att&&att.answers)||[];
        var strong=an.filter(function(a){return a.score!=null&&a.score>=70;});
        return '<div class="rs-member"><div class="rs-member-head"><span class="rs-member-av">'+h((m.name||m.email||'?').slice(0,1).toLocaleUpperCase('tr-TR'))+'</span>'+
          '<div><b>'+h(m.name||m.email)+'</b><small>'+h(m.email||'')+'</small></div>'+(att&&typeof att.score==='number'?'<span class="rs-member-score">%'+att.score+'</span>':'')+'</div>'+
          (ans.length?'<div class="rs-member-answers">'+ans.slice(0,4).map(function(x){return '<div><span>'+h(x.q)+'</span><b>→ '+h(x.a)+'</b></div>';}).join('')+'</div>':'<p class="rs-empty">Bu üyenin işaretlediği sınav cevabı bulunmuyor.</p>')+
          '<div class="rs-member-an">'+(strong.length?strong.map(function(a){return '<span>'+icon('check')+' '+a.label+' %'+a.score+'</span>';}).join(''):'<span class="rs-an-none">Öne çıkan boyut yok</span>')+'</div></div>';
      }).join('');
      membersHtml='<div class="rs-card"><div class="rs-card-head"><div><span class="rs-kicker">DEMO · TÜM ÜYELER</span><h3>Üyelerin cevap analizleri</h3><p>Her üyenin sınavda işaretlediği cevaplara göre oluşturulur.</p></div>'+badge(MemberData.get().length+' üye')+'</div><div class="rs-members">'+memCards+'</div></div>';
    }

    return hero+stats+dims+split+answerCard+membersHtml+'<div class="rs-two rs-two-wide">'+careersHtml+hist+'</div>';
  }

  /* ---------------- Öneriler ---------------- */
  var REC_FALLBACK='/assets/img/careers/grafik-tasarimci.jpg';
  function recPhoto(c){return c.photo||REC_FALLBACK;}
  function recCard(c,score){
    var fav=favs().indexOf(c.slug)!==-1;
    return '<article class="rc-card"><div class="rc-card-photo"><img src="'+h(recPhoto(c))+'" alt="'+h(c.name)+'" loading="lazy">'+
      '<span class="rc-card-score">%'+score+' uyum</span><span class="rc-card-cat">'+h(c.category)+'</span></div>'+
      '<div class="rc-card-body"><b>'+h(c.name)+'</b><p>'+h((c.summary||'').slice(0,88))+((c.summary||'').length>88?'…':'')+'</p></div>'+
      '<div class="rc-card-foot"><span>'+icon('wallet')+' '+h(c.salary||'—')+'</span><span>'+icon('graduation-cap')+' '+h(c.education||'—')+'</span>'+
      '<a href="/meslek/'+encodeURIComponent(c.slug)+'">İncele →</a>'+
      '<button type="button" class="px-fav'+(fav?' on':'')+'" data-fav="'+h(c.slug)+'" aria-label="Favorilere ekle">'+icon('heart')+'</button></div></article>';
  }
  function renderRecommendations(){
    var cats=[];careers.forEach(function(c){if(cats.indexOf(c.category)<0)cats.push(c.category);});
    return '<div class="rc-intro"><div>'+badge('AKILLI EŞLEŞTİRME','accent')+'<h2>Profiline uygun meslekler</h2>'+
      '<p>Uyum puanları; ilgi alanların, yetenek sonuçların ve meslek gereksinimleri birlikte değerlendirilerek hesaplanır. Her meslek, kendi işine özel görseliyle tanıtılıyor.</p>'+
      '</div><img src="/assets/img/careers/isletme-hukuku-danismani.jpg" alt="Kariyer çalışma masası" loading="eager"></div>'+
      '<div class="rc-stats"><div class="rc-stat"><div class="v">8</div><div class="l">Eşleşen meslek</div></div>'+
      '<div class="rc-stat"><div class="v">10</div><div class="l">Kategori</div></div>'+
      '<div class="rc-stat"><div class="v">%96</div><div class="l">En yüksek uyum</div></div>'+
      '<div class="rc-stat"><div class="v">54</div><div class="l">Toplam meslek</div></div></div>'+
      '<div class="px-filter-bar" id="recFilters"><button class="px-chip active" data-cat="all">Tümü</button>'+
        cats.map(function(c){return chip(c,false,'data-cat="'+c+'"');}).join('')+'</div>'+
      '<div class="panel-card">'+cardHead('Uyum listesi','Kategoriye göre filtreleyebilirsin; her mesleğin görseli ve uyum puanı burada.')+'<div id="recList"></div></div>';
  }
  function renderRecList(cat){
    var list=careers.filter(function(c){return cat==='all'||norm(c.category)===norm(cat);}).slice(0,8);
    if(!list.length) list=careers.slice(0,8);
    var box=document.getElementById('recList'); if(!box)return;
    var top=list[0],s0=96,fav=favs().indexOf(top.slug)!==-1;
    var hero='<div class="rc-hero"><div class="rc-hero-photo"><img src="'+h(recPhoto(top))+'" alt="'+h(top.name)+'" loading="eager">'+
      '<span class="rc-hero-tag">'+h(top.category)+'</span></div><div class="rc-hero-body">'+
      '<div class="rc-hero-top"><div class="rc-match" style="--p:'+s0+'"><b>%'+s0+'</b></div><div>'+badge('EN İYİ EŞLEŞME','accent')+'<h3>'+h(top.name)+'</h3></div></div>'+
      '<div class="rc-hero-meta"><span>'+icon('wallet')+' '+h(top.salary||'—')+'</span><span>'+icon('graduation-cap')+' '+h(top.education||'—')+'</span><span>'+icon('briefcase')+' '+h(top.work||top.category||'')+'</span></div>'+
      '<p class="rc-hero-desc">'+h(top.summary||'')+'</p>'+
      '<div class="rc-hero-actions"><a class="primary" href="/meslek/'+encodeURIComponent(top.slug)+'">Mesleği incele →</a>'+
      '<button type="button" class="px-fav'+(fav?' on':'')+'" data-fav="'+h(top.slug)+'" aria-label="Favorilere ekle">'+icon('heart')+'</button>'+
      '<a href="/dashboard/career-roadmap.html" data-nav="roadmap">Yol haritasını gör</a></div></div></div>';
    var grid='<div class="rc-grid">'+list.slice(1).map(function(c,i){return recCard(c,96-(i+1)*4);}).join('')+'</div>';
    box.innerHTML=hero+grid;
    box.querySelectorAll('[data-fav]').forEach(function(b){b.addEventListener('click',function(){toggleFav(b.getAttribute('data-fav'));});});
    refreshIcons();
  }

  /* ---------------- Keşfet ---------------- */
  function renderExplore(){
    return '<div class="panel-card">'+cardHead('Meslek kataloğu','54 meslek · 10 kategori. İsim veya kategori ile ara.')+
      '<div class="px-search-wrap">'+icon('search')+'<input id="panelSearch" type="search" placeholder="Örn: yazılım, doktor, tasarım…" autocomplete="off"></div>'+
      '<div class="px-filter-bar" id="exploreFilters">'+['Tümü','Teknoloji','Sağlık','Eğitim','İşletme','Mühendislik','Sanat ve Tasarım','Spor','Hukuk','Bilim'].map(function(c,i){return chip(c,i===0,'data-cat="'+c+'"');}).join('')+'</div>'+
      '<div class="panel-grid" id="exploreList"></div></div>';
  }
  function renderExploreList(q,cat){
    q=norm(q||''); cat=cat||'Tümü';
    var list=careers.filter(function(c){
      var hay=norm(c.name+' '+c.category+' '+(c.summary||''));
      return hay.indexOf(q)!==-1 && (cat==='Tümü'||norm(c.category)===norm(cat));
    }).slice(0,12);
    var box=document.getElementById('exploreList'); if(!box)return;
    box.innerHTML=list.length?list.map(function(c){return careerCard(c);}).join(''):'<div class="panel-empty" style="grid-column:1/-1">'+icon('search')+'<b>Sonuç bulunamadı</b><p class="muted">Farklı bir kelime veya kategori dene.</p></div>';
    refreshIcons();
  }

  /* ---------------- Favoriler ---------------- */
  function renderFavorites(){
    var list=careers.filter(function(c){return favs().indexOf(c.slug)!==-1;});
    var cats={};list.forEach(function(c){cats[c.category]=1;});
    var hero='<div class="px-page-hero"><div>'+badge('FAVORİLERİM','accent')+'<h2>Kaydettiğin meslekler</h2><p>İlgini çeken meslekler burada birikiyor; dilediğin zaman tekrar incele.</p></div><span class="px-hero-icon">'+icon('heart')+'</span></div>';
    var stats='<div class="fv-stats">'+
      '<div class="fv-stat"><div class="v">'+list.length+'</div><div class="l">Favori meslek</div></div>'+
      '<div class="fv-stat"><div class="v">'+Object.keys(cats).length+'</div><div class="l">Farklı kategori</div></div>'+
      '<div class="fv-stat"><div class="v">'+careers.length+'</div><div class="l">Keşfedilecek meslek</div></div></div>';
    var body;
    if(!list.length){
      body='<div class="fv-empty"><div class="es-ico">'+icon('heart','',30)+'</div><h3>Henüz favorin yok</h3><p class="muted">Meslek kartlarındaki kalp ikonuna dokunarak burada biriktir.</p>'+
        '<div class="panel-actions" style="justify-content:center;margin-top:16px"><a class="primary" href="/careers">Meslekleri keşfet</a><a href="/dashboard/explore.html" data-nav="explore">Panelde keşfet</a></div></div>';
    } else {
      body='<div class="panel-card">'+cardHead('Favori mesleklerin','Hızlıca tekrar incele; kaldırmak için kalp ikonuna bas.')+'<div class="fv-grid">'+list.map(function(c){return careerCard(c);}).join('')+'</div></div>';
    }
    var suggest='<div class="panel-card" style="margin-top:18px">'+cardHead('Bunlar da ilgini çekebilir','Favorilerine benzer meslekler.')+'<div class="fv-grid">'+careers.slice(4,7).map(function(c){return careerCard(c);}).join('')+'</div></div>';
    return hero+stats+body+suggest;
  }

  /* ---------------- Aktiviteler ---------------- */
  function renderActivities(){
    var acts=[
      (window.TestRetry&&TestRetry.attempts('career').length)?['check','Kariyer testini tamamladın','Son deneme kaydedildi','Bugün','success']:['play','Kariyer testine başla','Henüz tamamlanmadı','—','warning'],
      ['sparkles','Meslek önerilerin güncellendi','6 yeni öneri eklendi','Bugün','accent'],
      ['eye','Yazılım Mühendisliği sayfasını ziyaret ettin','Meslek detayı · 3 dk','Dün','info'],
      ['heart','Front-End Geliştirici mesleğini favoriledin','Favorilerine eklendi','2 gün önce','warning'],
      ['brain','Kişilik testine başladın','4 / 20 soruyanıtlandı','3 gün önce','accent'],
      ['user-plus','Hesabını oluşturdun','Hoş geldin!','1 hafta önce','muted']
    ];
    var groups=[['Bugün',acts.slice(0,2)],['Geçmiş günler',acts.slice(2)]];
    var timeline=groups.map(function(g){
      return '<div class="ac-day">'+g[0]+'</div>'+g[1].map(function(a){
        return '<div class="ac-item"><span class="ic '+a[4]+'">'+icon(a[0])+'</span><span><b>'+a[1]+'</b><small>'+a[2]+'</small></span><time>'+a[3]+'</time></div>';
      }).join('');
    }).join('');
    var hero='<div class="px-page-hero"><div>'+badge('AKTİVİTELERİM','accent')+'<h2>Kariyer yolculuğunun izleri</h2><p>Platformdaki adımlarını, testlerini ve keşiflerini zaman sırasıyla gör.</p></div><span class="px-hero-icon">'+icon('activity')+'</span></div>';
    return hero+'<div class="ac-wrap"><div class="panel-card">'+cardHead('Tüm hareketler','Zaman sırasına göre.',badge(acts.length+' kayıt'))+timeline+'</div>'+
      '<div><div class="panel-card">'+cardHead('Bu hafta','Aktivite özeti.')+'<div class="ac-summary"><div><b>12</b><span>görüntüleme</span></div><div><b>3</b><span>test</span></div><div><b>1</b><span>favori</span></div></div></div>'+
      '<div class="panel-card" style="margin-top:18px">'+cardHead('Serin','Düzenli kal, önerilerin iyileşsin.')+'<div class="ac-streak"><div class="fire">🔥</div><b>3 gün</b><span>Üst üste ziyaret</span></div></div>'+
      '<div class="panel-card" style="margin-top:18px">'+cardHead('İpucu','Her test ve keşif önerilerini güçlendirir.')+'<div class="ac-hint">Kariyer testini tamamladıkça meslek önerilerin daha isabetli hale gelir.</div></div></div></div>';
  }

  /* ---------------- Yol haritası ---------------- */
  function renderRoadmap(){
    var steps=[
      {n:'01',title:'Temeli öğren',desc:'İlgilendiğin mesleğin temel kavramlarını ve gereksinimlerini öğren.',time:'1–2 ay',ic:'book-open',gain:['Temel kavramlar','Meslek gereksinimleri']},
      {n:'02',title:'Pratik yap',desc:'Küçük projeler üret, örnek çalışmalar hazırla.',time:'2–3 ay',ic:'code',gain:['Mini projeler','Uygulamalı deneyim']},
      {n:'03',title:'Portfolyo oluştur',desc:'Çalışmalarını düzenli bir portfolyoda topla.',time:'1 ay',ic:'folder-open',gain:['Proje sunumu','Dijital portfolyo']},
      {n:'04',title:'Sertifika al',desc:'Alanında tanınan bir sertifikayla bilgini belgele.',time:'1–2 ay',ic:'award',gain:['Sertifika','Doğrulanmış bilgi']},
      {n:'05',title:'Başvur',desc:'Staj veya giriş seviyesi işlere başvur.',time:'sürekli',ic:'send',gain:['Staj / iş','İlk kariyer adımı']}
    ];
    var done=JSON.parse(localStorage.getItem('akk_roadmap')||'[]');
    var pct=Math.round(done.length/steps.length*100);
    var at=-1;for(var i=0;i<steps.length;i++){if(done.indexOf(i)===-1){at=i;break;}}
    var target=careers.filter(function(c){return norm(c.slug)==='yazilim-muhendisi';})[0]||careers[0]||{name:'Hedef meslek',category:'',photo:'',summary:''};

    var hero='<section class="rm-hero"><span class="rm-grid"></span><span class="rm-orb"></span><div class="rm-hero-main">'+
      '<span class="rm-eyebrow">'+icon('map')+' KARİYER YOL HARİTASI</span>'+
      '<h2>Hedefine giden <em>5 adım</em></h2>'+
      '<p>Her adımı tamamladıkça ilerlemen güncellenir. Tahmini süre: <b>6–9 ay</b>.</p>'+
      '<div class="rm-hero-tags"><span>'+icon('target')+' '+h(target.name)+'</span><span>'+icon('clock')+' 6–9 ay</span><span>'+icon('check-circle')+' '+done.length+' / '+steps.length+' adım</span></div></div>'+
      '<div class="rm-hero-side"><div class="rm-ring" style="--p:'+pct+'"><div><b>%'+pct+'</b><small>ilerleme</small></div></div>'+
      '<span>'+(pct===100?'Yolculuk tamamlandı!':'Yolculuğun devam ediyor')+'</span></div></section>';

    var stats='<div class="rm-stats">'+
      '<div class="rm-stat"><span class="rm-stat-ic teal">'+icon('check-circle')+'</span><div><b>'+done.length+'</b><span>Tamamlanan adım</span></div></div>'+
      '<div class="rm-stat"><span class="rm-stat-ic amber">'+icon('clock')+'</span><div><b>'+(steps.length-done.length)+'</b><span>Kalan adım</span></div></div>'+
      '<div class="rm-stat"><span class="rm-stat-ic violet">'+icon('target')+'</span><div><b>5</b><span>Toplam aşama</span></div></div></div>';

    var timeline='<div class="rm-card"><div class="rm-card-head"><div><span class="rm-kicker">ADIM ADIM</span><h3>Yol haritan</h3><p>Adımları işaretle, ilerlemeyi anında gör.</p></div>'+badge(done.length+' / '+steps.length+' tamamlandı','accent')+'</div>'+
      '<div class="rm-timeline">'+steps.map(function(s,i){
        var isDone=done.indexOf(i)!==-1,isNow=i===at;
        return '<div class="rm-step '+(isDone?'done':isNow?'active':'todo')+'"><span class="rm-marker">'+(isDone?icon('check'):'<b>'+s.n+'</b>')+'</span>'+
          '<div class="rm-step-card"><div class="rm-step-head"><span class="rm-step-no">ADIM '+s.n+'</span>'+
          (isDone?'<span class="rm-state ok">'+icon('check-circle')+' Tamamlandı</span>':isNow?'<span class="rm-state now">'+icon('sparkles')+' Şu an</span>':'<span class="rm-state">Bekliyor</span>')+
          '<span class="rm-time">'+icon('clock')+' '+h(s.time)+'</span></div>'+
          '<div class="rm-step-main"><span class="rm-step-ic">'+icon(s.ic)+'</span><div><h4>'+h(s.title)+'</h4><p>'+h(s.desc)+'</p></div></div>'+
          '<div class="rm-gains">'+s.gain.map(function(g){return '<span>'+icon('check')+' '+h(g)+'</span>';}).join('')+'</div>'+
          '<button type="button" class="rm-step-btn'+(isDone?' done':'')+'" data-step="'+i+'">'+icon(isDone?'rotate-ccw':'check-circle')+' '+(isDone?'Geri al':'Tamamlandı olarak işaretle')+'</button></div></div>';
      }).join('')+'</div>'+
      (pct===100?'<div class="rm-done">'+icon('trophy')+' <div><b>Tebrikler, yolculuğunu tamamladın!</b><p>Sıradaki hedefin için yeni bir yol haritası oluşturabilirsin.</p></div></div>':'')+'</div>';

    var side='<div class="rm-side"><div class="rm-card rm-target"><div class="rm-card-head"><div><span class="rm-kicker">HEDEF MESLEK</span><h3>'+h(target.name)+'</h3></div></div>'+
      '<img src="'+h(recPhoto(target))+'" alt="'+h(target.name)+'" loading="lazy">'+
      '<span class="rm-target-cat">'+icon('briefcase')+' '+h(target.category||'Meslek')+'</span>'+
      '<p>'+h(target.summary||'')+'</p>'+
      '<a href="/meslek/'+encodeURIComponent(target.slug)+'">Mesleği incele →</a></div>'+
      '<div class="rm-card rm-guide"><div class="rm-card-head"><div><span class="rm-kicker">NASIL ÇALIŞIR?</span><h3>İlerleme rehberi</h3></div></div>'+
      '<div class="rm-guide-item"><span>1</span><div><b>Adımı tamamla</b><small>Gerçek hayatta ilgili çalışmayı yap.</small></div></div>'+
      '<div class="rm-guide-item"><span>2</span><div><b>İşaretle</b><small>Butona dokunarak ilerlemeni kaydet.</small></div></div>'+
      '<div class="rm-guide-item"><span>3</span><div><b>Sıradaki adıma geç</b><small>Her adım bir öncekinin üzerine kurulur.</small></div></div></div>'+
      '<div class="rm-card rm-tip"><span class="rm-tip-ic">'+icon('sparkles')+'</span><div><b>Koçtan ipucu al</b><p>"'+h(target.name)+' için nasıl portfolyo hazırlarım?" diye sor.</p>'+
      '<button type="button" data-ask-coach="'+h(target.name)+' için nasıl portfolyo hazırlarım?">Koça sor →</button></div></div></div>';

    return hero+stats+'<div class="rm-layout">'+timeline+side+'</div>';
  }

  /* ---------------- Beceri analizi ---------------- */
  /* ---------------- Beceri Analizi — modern görünüm ---------------- */
  var SG_SKILLS=[
    {n:'Problem çözme',s:'Problem',ic:'lightbulb',cat:'Bilişsel',cur:88,tgt:92,
      plan:['Haftada 3 vaka (case) çalışması çöz; iş ve teknoloji senaryolarıyla pratik yap.','5 Neden ve balık kılçığı gibi kök neden analizi tekniklerini öğren.','Kendi alanının dışında, belirsizliği yüksek problemlerde gönüllü görev al.'],
      res:['Problem Çözme Teknikleri','Rehber · 8 dk okuma','book-open']},
    {n:'Analitik düşünme',s:'Analitik',ic:'brain',cat:'Bilişsel',cur:84,tgt:90,
      plan:['Haftada 2 veri setini uçtan uca analiz et ve sonuçlarını yazılı özetle.','SQL ve elektronik tablo ile sorgulama, Power BI / Sheets ile pano kur.','Karar süreçlerini belgeleyip varsayımlarını düzenli gözden geçir.'],
      res:['Veri Analizi 101','Rehber · 12 dk okuma','database']},
    {n:'İletişim',s:'İletişim',ic:'messages-square',cat:'Sosyal',cur:71,tgt:85,
      plan:['Haftada 1 gün, 3 dakikalık doğaçlama konuşma pratiği yap.','Yazdığın e-posta ve raporlara arkadaşından somut geri bildirim al.','Toplantılarda aktif söz al; kararları özetleyen kişi sen ol.'],
      res:['Etkili İletişim Masterclass','Video · 18 dk','video']},
    {n:'Takım çalışması',s:'Takım',ic:'users',cat:'Sosyal',cur:76,tgt:88,
      plan:['Bir projede koordinatör rolünü üstlen ve sorumluluk haritası çıkar.','Aktif dinleme ve yapıcı geri bildirim tekniklerini çalışma alanında dene.','Açık kaynak veya topluluk projelerine küçük katkılarla başla.'],
      res:['Ekip İçi Geri Bildirim Rehberi','Rehber · 9 dk okuma','users']},
    {n:'Zaman yönetimi',s:'Zaman',ic:'clock',cat:'Kişisel',cur:64,tgt:82,
      plan:['Gününü akşamdan time-block yöntemiyle saat bloklarına böl.','Pomodoro (25 dk odak / 5 dk mola) ile derin çalışma kasını güçlendir.','Haftalık listeni Eisenhower matrisiyle önceliklendir.'],
      res:['Zaman Yönetimi Masterclass','Video · 24 dk','timer']},
    {n:'Teknik bilgi',s:'Teknik',ic:'cpu',cat:'Teknik',cur:58,tgt:90,
      plan:['Python veya SQL için 8 haftalık yapılandırılmış bir yol haritası izle.','Her hafta küçük bir proje geliştirip GitHub profiline ekle.','Kariyer odaklı sertifika programlarına kayıt ol ve tamamla.'],
      res:['Teknik Portfolyo Oluşturma','Rehber · 12 dk okuma','code']}
  ];
  function renderSkillGap(){
    var SK=SG_SKILLS,N=SK.length;
    var st=function(x){var g=x.tgt-x.cur;return g<=6?['güçlü','success']:g>=18?['öncelik','danger']:['gelişim','warning'];};
    var readiness=Math.round(SK.reduce(function(a,x){return a+x.cur;},0)/N);
    var cnt={'güçlü':0,'gelişim':0,'öncelik':0};SK.forEach(function(x){cnt[st(x)[0]]++;});
    var avgGap=Math.round(SK.reduce(function(a,x){return a+(x.tgt-x.cur);},0)/N);
    /* radar matematiği */
    var CX=150,CY=150,RR=104;
    var pt=function(v,i,r){var a=(-90+i*(360/N))*Math.PI/180,rr=(r==null?RR:r)*v/100;return [(CX+rr*Math.cos(a)),(CY+rr*Math.sin(a))];};
    var poly=function(vals){return vals.map(function(v,i){var p=pt(v,i);return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ');};
    var curV=SK.map(function(x){return x.cur;}),tgtV=SK.map(function(x){return x.tgt;});
    var rings=[25,50,75,100].map(function(r){return '<polygon class="sg-grid-ring" points="'+poly(SK.map(function(){return r;}))+'"/>';}).join('');
    var axes=SK.map(function(x,i){var p=pt(100,i);return '<line class="sg-axis" x1="150" y1="150" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'"/>';}).join('');
    var dots=SK.map(function(x,i){var p=pt(x.cur,i);return '<circle class="sg-dot" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4"/>';}).join('');
    var labels=SK.map(function(x,i){var p=pt(100,i,RR+24);return '<text class="sg-lbl" x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" text-anchor="middle" dominant-baseline="middle">'+h(x.s)+'</text>';}).join('');
    var radar='<svg class="sg-radar" viewBox="0 0 300 300" role="img" aria-label="Beceri radar grafiği">'+rings+axes+
      '<polygon class="sg-poly-tgt" points="'+poly(tgtV)+'"/><polygon class="sg-poly-cur" points="'+poly(curV)+'"/>'+dots+labels+'</svg>'+
      '<div class="sg-legend"><span><i class="cur"></i>Mevcut düzeyin</span><span><i class="tgt"></i>Hedef meslek ortalaması</span></div>';
    /* kartlar */
    var gapTone={'güçlü':['var(--c-success-soft)','var(--c-success)'],'gelişim':['var(--c-warning-soft)','var(--c-warning)'],'öncelik':['var(--c-danger-soft)','var(--c-danger)']};
    var cards=SK.map(function(x){
      var s=st(x),gt=gapTone[s[0]];
      return '<article class="sg-card" data-status="'+s[0]+'" tabindex="0" role="button" aria-expanded="false" aria-label="'+h(x.n)+' gelişim planı">'+
        '<span class="sg-expand-hint">'+icon('chevron-down','width:15px;height:15px')+'</span>'+
        '<div class="sg-card-top"><div style="display:flex;gap:11px;align-items:center"><span class="sg-card-ic">'+icon(x.ic)+'</span><div><h3>'+h(x.n)+'</h3><div class="sg-sub">'+h(x.cat)+' becerisi</div></div></div>'+badge(s[0],s[1])+'</div>'+
        '<div class="sg-pct-row"><b>'+x.cur+'</b><small>/100 mevcut</small><span class="sg-gap" style="background:'+gt[0]+';color:'+gt[1]+'">hedefe +'+(x.tgt-x.cur)+'</span></div>'+
        '<div class="sg-bar"><i style="--w:'+x.cur+'%"></i><span class="sg-tick" style="left:'+x.tgt+'%" title="Hedef %'+x.tgt+'"></span></div>'+
        '<div class="sg-foot"><span>Mevcut %'+x.cur+'</span><span>Hedef %'+x.tgt+'</span></div>'+
        '<div class="sg-more"><div class="sg-plan"><h4>🎯 Sana özel gelişim planı</h4><ul>'+
        x.plan.map(function(p){return '<li>'+icon('check-circle-2','width:15px;height:15px')+'<span>'+h(p)+'</span></li>';}).join('')+'</ul>'+
        '<div class="sg-res">'+icon(x.res[2])+'<div><b>'+h(x.res[0])+'</b><small>'+h(x.res[1])+'</small></div></div></div></div></article>';
    }).join('');
    /* odak kartı: en kritik 2 alan */
    var focus=SK.slice().sort(function(a,b){return (b.tgt-b.cur)-(a.tgt-a.cur);}).slice(0,2).map(function(x){
      var s=st(x);
      return '<div class="sg-focus-row"><span class="fi'+(s[0]==='gelişim'?' warn':'')+'">'+icon(x.ic,'width:17px;height:17px')+'</span>'+
        '<div class="fb"><b>'+h(x.n)+'</b><small>Hedefe '+(x.tgt-x.cur)+' puan var · bu hafta 30 dk ayır, çarşamba yeniden ölç</small></div>'+
        '<div class="fbar"><div class="sg-bar" style="--w:'+x.cur+'%"><i style="width:'+x.cur+'%"></i></div><div class="sg-foot" style="margin-top:5px"><span>%'+x.cur+'</span><span>%'+x.tgt+'</span></div></div></div>';
    }).join('');
    return '<div class="sg-root">'+
      '<section class="sg-hero"><div class="sg-hero-in">'+
        '<div class="sg-hero-copy"><span class="sg-eyebrow">'+icon('target','width:13px;height:13px')+' BECERİ ANALİZİ</span>'+
        '<h2>Hazırlık seviyeni gör, boşlukları birlikte kapatalım</h2>'+
        '<p>Becilerin, hedeflediğin mesleğin ortalamasıyla karşılaştırılır; her kart sana özel bir gelişim planı sunar.</p>'+
        '<div class="sg-stats">'+
          '<div class="sg-stat">'+icon('trending-up')+'<div><b>'+cnt['güçlü']+'</b> <span>güçlü alan</span></div></div>'+
          '<div class="sg-stat">'+icon('trending-down')+'<div><b>'+cnt['gelişim']+'</b> <span>gelişim alanı</span></div></div>'+
          '<div class="sg-stat">'+icon('flame')+'<div><b>'+cnt['öncelik']+'</b> <span>öncelikli alan</span></div></div>'+
          '<div class="sg-stat">'+icon('gauge')+'<div><b>'+avgGap+'</b> <span>ort. boşluk (puan)</span></div></div>'+
        '</div></div>'+
        '<div class="sg-gauge"><svg viewBox="0 0 158 158" aria-hidden="true"><circle class="track" cx="79" cy="79" r="70"/><circle class="prog" id="sgProg" data-p="'+readiness+'" cx="79" cy="79" r="70"/></svg><div class="cap"><b id="sgGaugeNum">0</b><small>HAZIRLIK</small></div></div>'+
      '</div></section>'+
      '<div class="sg-grid">'+
        '<div class="panel-card sg-radar-card">'+cardHead('Beceri haritan','Mevcut düzeyin (dolu) ve hedef meslek ortalaması (kesikli).')+radar+'</div>'+
        '<div>'+
          '<div class="sg-tabs" role="tablist" aria-label="Beceri filtreleri">'+
            '<button type="button" class="sg-tab active" data-sgf="all" role="tab" aria-selected="true">Tümü <span class="n">'+N+'</span></button>'+
            '<button type="button" class="sg-tab" data-sgf="güçlü" role="tab" aria-selected="false">💪 Güçlü <span class="n">'+cnt['güçlü']+'</span></button>'+
            '<button type="button" class="sg-tab" data-sgf="gelişim" role="tab" aria-selected="false">🌱 Gelişim <span class="n">'+cnt['gelişim']+'</span></button>'+
            '<button type="button" class="sg-tab" data-sgf="öncelik" role="tab" aria-selected="false">🔥 Öncelik <span class="n">'+cnt['öncelik']+'</span></button>'+
          '</div>'+
          '<div class="sg-cards">'+cards+'</div>'+
          '<div class="panel-card sg-focus">'+cardHead('Bu haftanın odak alanları','En yüksek etkili iki gelişim alanı.')+'<div class="sg-focus-list">'+focus+'</div></div>'+
        '</div>'+
      '</div></div>';
  }
  function initSkillGap(){
    var root=document.querySelector('.sg-root');if(!root)return;
    setTimeout(function(){root.classList.add('go');},80);
    var prog=document.getElementById('sgProg');
    if(prog){var p=+prog.getAttribute('data-p')||0;
      setTimeout(function(){prog.style.strokeDashoffset=String(Math.round(440*(1-p/100)));},140);
      var cap=document.getElementById('sgGaugeNum');
      if(cap){var t0=null;var step=function(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1100);cap.textContent=String(Math.round(k*p));if(k<1)requestAnimationFrame(step);};
        setTimeout(function(){requestAnimationFrame(step);},140);}
    }
    root.querySelectorAll('[data-sgf]').forEach(function(b){b.addEventListener('click',function(){
      root.querySelectorAll('[data-sgf]').forEach(function(x){x.classList.remove('active');x.setAttribute('aria-selected','false');});
      b.classList.add('active');b.setAttribute('aria-selected','true');
      var f=b.getAttribute('data-sgf');
      root.querySelectorAll('.sg-card').forEach(function(c){c.classList.toggle('sg-hide',!(f==='all'||c.getAttribute('data-status')===f));});
    });});
    root.querySelectorAll('.sg-card').forEach(function(c){
      var tog=function(){var o=c.classList.toggle('sg-open');c.setAttribute('aria-expanded',String(o));};
      c.addEventListener('click',tog);
      c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}});
    });
  }

  /* ---------------- CV ---------------- */
  function cvPreviewUpdate(form){
    var pv=document.getElementById('cvPreview');if(!pv||!form)return;
    var d=new FormData(form);
    var name=String(d.get('name')||'AD SOYAD');
    var h3=pv.querySelector('.px-cv-head h3'),pe=pv.querySelector('.px-cv-head p'),sp=pv.querySelector('.px-cv-head span');
    if(h3)h3.textContent=name.toLocaleUpperCase('tr-TR');
    if(pe)pe.textContent=d.get('email')||'eposta@ornek.com';
    if(sp)sp.textContent=(d.get('edu')||'Eğitim bilgisi')+' · '+(d.get('city')||'Şehir');
    var ps=pv.querySelectorAll('.px-cv-section p');
    if(ps[0])ps[0].textContent=d.get('summary')||'Kariyer hedeflerini ve güçlü yönlerini burada anlat.';
    if(ps[1])ps[1].textContent=d.get('edu')||'Eğitim bilgisi eklenmedi.';
    if(ps[2])ps[2].textContent=String(d.get('skills')||'').split(',').map(function(x){return x.trim();}).filter(Boolean).join(' · ')||'Beceri eklenmedi.';
  }
  var TR_CITIES=['Adana','Adıyaman','Afyonkarahisar','Ağrı','Amasya','Ankara','Antalya','Artvin','Aydın','Balıkesir',
    'Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Edirne',
    'Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkâri','Hatay','Isparta','Mersin',
    'İstanbul','İzmir','Kars','Kastamonu','Kayseri','Kırklareli','Kırşehir','Kocaeli','Konya','Kütahya','Malatya',
    'Manisa','Kahramanmaraş','Mardin','Muğla','Muş','Nevşehir','Niğde','Ordu','Rize','Sakarya','Samsun','Siirt',
    'Sinop','Sivas','Tekirdağ','Tokat','Trabzon','Tunceli','Şanlıurfa','Uşak','Van','Yozgat','Zonguldak','Aksaray',
    'Bayburt','Karaman','Kırıkkale','Batman','Şırnak','Bartın','Ardahan','Iğdır','Yalova','Karabük','Kilis',
    'Osmaniye','Düzce'];
  function cityField(current,label){
    var value=h(String(current||''));
    return '<label>'+h(label||'Şehir')+'<div class="city-picker" data-city-picker>'+
      '<input name="city" class="city-input" value="'+value+'" placeholder="Şehir seç veya ara" readonly autocomplete="off">'+
      '<div class="city-panel" hidden>'+
        '<input type="text" class="city-search" placeholder="İl ara… (örn: isa, ankara)" autocomplete="off">'+
        '<div class="city-list">'+TR_CITIES.map(function(c){return '<button type="button" class="city-opt">'+h(c)+'</button>';}).join('')+'</div>'+
        '<div class="city-empty" hidden>Eşleşen il bulunamadı</div>'+
      '</div></div></label>';
  }
  function initCityPickers(){
    document.querySelectorAll('[data-city-picker]').forEach(function(wrap){
      if(wrap.dataset.cityReady)return;
      wrap.dataset.cityReady='1';
      var input=wrap.querySelector('.city-input'),panel=wrap.querySelector('.city-panel'),
          search=wrap.querySelector('.city-search'),list=wrap.querySelector('.city-list'),
          empty=wrap.querySelector('.city-empty');
      function filterList(q){
        var nq=norm(q),shown=0,html='';
        TR_CITIES.forEach(function(c){
          if(nq&&norm(c).indexOf(nq)===-1)return;
          shown++;
          html+='<button type="button" class="city-opt'+(input.value===c?' sel':'')+'">'+h(c)+'</button>';
        });
        list.innerHTML=html;list.hidden=!shown;empty.hidden=!!shown;
      }
      function openPanel(){panel.hidden=false;search.value='';filterList('');search.focus();search.select();}
      function closePanel(){panel.hidden=true;}
      /* Tıklamada önce focus tetiklenir ve paneli açar; click'te tekrar
         toggle etmek paneli anında kapatıyordu. Panel artık yalnızca
         focus ile açılır; dışarı tıklama / Esc / seçim ile kapanır. */
      input.addEventListener('focus',function(){openPanel();});
      input.addEventListener('mousedown',function(e){e.preventDefault();openPanel();});
      search.addEventListener('input',function(){filterList(search.value);});
      search.addEventListener('keydown',function(e){
        if(e.key==='Escape'){closePanel();input.blur();}
        if(e.key==='Enter'){e.preventDefault();var first=list.querySelector('.city-opt');if(first)first.click();}
      });
      input.addEventListener('keydown',function(e){if(e.key==='Escape')closePanel();});
      list.addEventListener('click',function(e){
        var b=e.target.closest('.city-opt');if(!b)return;
        input.value=b.textContent;closePanel();
        input.dispatchEvent(new Event('input',{bubbles:true}));
        input.dispatchEvent(new Event('change',{bubbles:true}));
        input.blur();
      });
    });
    if(!window._cityDocBound){
      window._cityDocBound=true;
      document.addEventListener('mousedown',function(e){
        document.querySelectorAll('[data-city-picker]').forEach(function(w){
          if(!w.contains(e.target)){var p=w.querySelector('.city-panel');if(p)p.hidden=true;}
        });
      });
    }
  }
  function eduField(current){
    var list=['İlkokul','Ortaokul','Lise','Meslek Lisesi','Üniversite','Lisans','Yüksek Lisans','Doktora'];
    var value=String(current||'');
    var opts='<option value="">Eğitim seviyesi seçin</option>'+
      list.map(function(x){return '<option value="'+h(x)+'"'+(value===x?' selected':'')+'>'+h(x)+'</option>';}).join('');
    if(value&&list.indexOf(value)===-1)opts+='<option value="'+h(value)+'" selected>'+h(value)+'</option>';
    return '<label>Eğitim<select name="edu">'+opts+'</select></label>';
  }
  function renderCv(){
    var cv=(window.MemberData&&MemberData.currentCV())||{};
    var v=function(k,d){return h(cv[k]||d||'');};
    var up=cv.updatedAt?'<div class="px-cv-saved" id="cvSavedAt">✓ Son kaydetme: '+h(new Date(cv.updatedAt).toLocaleString('tr-TR'))+'</div>':'<div class="px-cv-saved" id="cvSavedAt">Bilgiler yazdıkça otomatik kaydedilir.</div>';
    var skills=(cv.skills||'').split(',').map(function(x){return x.trim();}).filter(Boolean).join(' · ')||'Beceri eklenmedi.';
    return '<div class="px-two-col cv-layout"><div><div class="panel-card">'+cardHead('CV bilgileri','Bilgiler tarayıcında kalıcı olarak saklanır; yazdıkça önizleme ve üye verileri güncellenir.')+
      up+'<form class="panel-form" id="cvForm">'+
      '<div class="px-form-row"><label>Ad Soyad<input name="name" data-user-name value="'+v('name')+'" placeholder="Ad Soyad"></label><label>E-posta<input name="email" data-user-email value="'+v('email')+'" placeholder="ornek@eposta.com"></label></div>'+
      '<div class="px-form-row"><label>Telefon<input name="phone" value="'+v('phone')+'" placeholder="+90 5xx xxx xx xx"></label>'+cityField(cv.city)+'</div>'+
      eduField(cv.edu)+
      '<label>Beceriler<textarea name="skills" rows="2" placeholder="Problem çözme, JavaScript, takım çalışması">'+v('skills')+'</textarea></label>'+
      '<label>Özet<textarea name="summary" rows="3" placeholder="Kendini kısaca anlat">'+v('summary')+'</textarea></label>'+
      '<div class="panel-actions"><button class="primary" type="submit">Kaydet ve önizle</button><button type="button" id="cvPrint">Yazdır / PDF</button></div></form></div>'+
      '<div class="panel-card" style="margin-top:18px">'+cardHead('CV tamamlılığı','Daha eksiksiz bir CV için ipuçları.')+
      '<div class="px-task-bar big"><i style="width:68%"></i></div><p class="muted">%68 tamamlandı. İş deneyimi ve portfolyo linki ekleyerek tamamlayabilirsin.</p></div></div>'+
      '<div class="panel-card"><div class="px-cv-paper" id="cvPreview"><div class="px-cv-head"><h3 data-user-name>'+h((cv.name||'AD SOYAD').toLocaleUpperCase('tr-TR'))+'</h3><p data-user-email>'+h(cv.email||'eposta@ornek.com')+'</p><span>'+v('edu','Eğitim bilgisi')+' · '+v('city','Şehir')+'</span></div>'+
      '<div class="px-cv-section"><h4>PROFİL</h4><p>'+v('summary','Kariyer hedeflerini ve güçlü yönlerini burada anlat.')+'</p></div>'+
      '<div class="px-cv-section"><h4>EĞİTİM</h4><p>'+v('edu','Eğitim bilgisi eklenmedi.')+'</p></div>'+
      '<div class="px-cv-section"><h4>BECERİLER</h4><p>'+h(skills)+'</p></div></div></div></div>';
  }

  /* ---------------- Profil ---------------- */
  function renderProfile(){
    var s=S?S.get():null;
    var cv=(window.MemberData&&MemberData.currentCV())||{};
    var v=function(k,d){return h(cv[k]||d||'');};
    var accounts=(window.MemberData?MemberData.identities():[]);
    var email=(s&&s.email)||'';
    var switcher='<div class="panel-card px-account-switch" style="margin-bottom:18px">'+cardHead('Hesaplarım','Bu tarayıcıda kayıtlı hesaplar arasında geçiş yap.',badge(accounts.length+' hesap','accent'))+
      '<div class="as-list">'+accounts.map(function(a){
        var me=a.email===email;
        return '<div class="as-item'+(me?' me':'')+'"><span class="as-av">'+h((a.name||a.email||'?').slice(0,1).toLocaleUpperCase('tr-TR'))+'</span>'+
          '<div class="as-body"><b>'+h(a.name||a.email)+'</b><small>'+h(a.email)+(a.provider==='google'?' · Google':a.demo?' · Demo':'')+'</small></div>'+
          (me?badge('Aktif hesap','success'):'<button type="button" class="as-btn" data-switch-account="'+h(a.email)+'">Bu hesaba geç →</button>')+'</div>';
      }).join('')+'</div></div>';
    var ini=((s&&s.name)||'AK').split(' ').map(function(x){return x[0];}).slice(0,2).join('').toLocaleUpperCase('tr-TR');
    return '<section class="px-profile-hero"><div class="px-profile-avatar" data-user-initials>'+h(ini)+'</div><div><span class="dash-eyebrow">ÜYE PROFİLİ</span><h2 data-user-name>'+h((s&&s.name)||'Üye')+'</h2><p data-user-email>'+h(email||'eposta')+'</p></div>'+
      '<div class="px-profile-score"><b>%82</b><span>Profil tamamlılığı</span></div></section>'+switcher+
      '<div class="px-two-col"><div class="panel-card">'+cardHead('Kişisel bilgiler','Profilini güncelle.')+
      '<form class="panel-form" id="profileForm"><div class="px-form-row"><label>Ad Soyad<input name="name" value="'+h((s&&s.name)||cv.name||'')+'"></label><label>E-posta<input name="email" value="'+h(email)+'" readonly></label></div>'+
      '<div class="px-form-row"><label>Telefon<input name="phone" value="'+v('phone')+'" placeholder="+90 5xx xxx xx xx"></label>'+cityField(cv.city)+'</div>'+
      '<label>İlgi alanı<input name="interest" value="'+v('interest')+'" placeholder="Örn: Teknoloji, tasarım, spor"></label>'+
      '<label>Kısa biyografi<textarea name="bio" rows="3" placeholder="Kendini tanıt">'+v('bio')+'</textarea></label>'+
      '<div class="panel-actions"><button class="primary" type="submit">Değişiklikleri kaydet</button></div></form><div id="profileMsg" class="px-success-msg"></div></div>'+
      '<div><div class="panel-card">'+cardHead('Kariyer özeti','Profilindeki veriler.')+
        '<div class="px-mini-stats"><div><b>12</b><span>test sorusu</span></div><div><b>'+favs().length+'</b><span>favori</span></div><div><b>94</b><span>uyum skoru</span></div></div></div>'+
        '<div class="panel-card" style="margin-top:18px">'+cardHead('Hızlı erişim','Sık kullandığın araçlar.')+
        '<div class="px-quick-grid"><a href="/dashboard/cv-builder.html" data-nav="cv-builder">'+icon('file-text')+'CV Oluşturucu</a><a href="/dashboard/skill-gap.html" data-nav="skill-gap">'+icon('target')+'Beceri Analizi</a><a href="/dashboard/interview-sim.html" data-nav="interview-sim">'+icon('mic')+'Mülakat Pratiği</a><a href="/dashboard/settings.html" data-nav="settings">'+icon('settings')+'Ayarlar</a></div></div></div></div>';
  }

  /* ---------------- Ayarlar ---------------- */
  function applySidebarGlass(){
    var p=JSON.parse(localStorage.getItem('akk_prefs')||'{}');
    if(p.sidebarGlass===false)document.documentElement.removeAttribute('data-sidebar-glass');
    else document.documentElement.setAttribute('data-sidebar-glass','on');
    if(p.waterNav===false)document.documentElement.removeAttribute('data-water-nav');
    else document.documentElement.setAttribute('data-water-nav','on');
  }
  function renderSettings(){
    var prefs=JSON.parse(localStorage.getItem('akk_prefs')||'{}');
    var theme=localStorage.getItem('akk-theme')||(document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light');
    var accent=localStorage.getItem('akk-accent')||'teal';
    var surface=localStorage.getItem('akk-panel-surface')||'glass';
    var tog=function(k,l,d,on){return '<div class="px-setting-row"><div><b>'+l+'</b><small>'+d+'</small></div>'+
      '<button type="button" class="px-toggle'+(on?' on':'')+'" data-pref="'+k+'" aria-pressed="'+on+'"><span></span></button></div>';};
    var tabs=[['account','Hesap','user'],['appearance','Görünüm','palette'],['notifications','Bildirimler','bell'],
      ['privacy','Gizlilik','shield'],['security','Güvenlik','lock'],['data','Veri & Depolama','database'],
      ['advanced','Gelişmiş','sliders-horizontal'],['help','Yardım','circle-help']];
    var faq=[['Kariyer testi nasıl çalışır?','12 soruluk test ilgi alanlarını, yeteneklerini ve çalışma tercihlerini 4 boyutta değerlendirir. Sonuçlara göre meslek önerileri uyum puanıyla sıralanır.'],
      ['Verilerim nerede saklanıyor?','Favoriler, test ilerlemen, CV ve tercihler güvenli Supabase veritabanında hesabına kaydedilir; yalnızca kendi hesabın görebilir.'],
      ['AI koç nasıl çalışıyor?','AI Kariyer Koçu, platformun güncel meslek veritabanı ve test sonuçların üzerinde çalışan akıllı bir rehber asistanıdır. Meslek, maaş, karşılaştırma ve yol haritası sorularını anında yanıtlar.'],
      ['Üyelik ücretli mi?','Hayır. Tüm temel özellikler ücretsizdir.']];
    return '<div class="px-settings-wide">'+
      '<section class="px-settings-hero"><div class="dash-hero-glow"></div><div><span class="dash-eyebrow">'+icon('settings')+' HESAP MERKEZİ</span>'+
        '<h2>Ayarlarını kişiselleştir</h2><p>Hesabın, görünümün, bildirimlerin ve gizliliğin — hepsi tek ekranda.</p></div>'+
        '<div class="px-settings-hero-side"><div class="px-setting-orb">'+icon('sliders-horizontal')+'</div><span>'+tabs.length+' bölüm · 13 seçenek</span></div></section>'+
      '<div class="px-tabs-scrollwrap">'+
      '<button type="button" class="px-tab-arrow" data-tabscroll="-1" aria-label="Sola kaydır">'+icon('chevron-left')+'</button>'+
      '<div class="px-tabs-scroll">'+
      '<nav class="px-settings-tabs" id="settingsTabs">'+tabs.map(function(t,i){
        return '<button type="button" class="'+(i===0?'active':'')+'" data-tab="'+t[0]+'">'+icon(t[2])+'<span>'+t[1]+'</span></button>';}).join('')+'</nav>'+
      '</div>'+
      '<button type="button" class="px-tab-arrow" data-tabscroll="1" aria-label="Sağa kaydır">'+icon('chevron-right')+'</button>'+
      '</div>'+

      '<section class="px-tabpane active" data-pane="account"><div class="px-pane-grid">'+
        '<div class="panel-card px-account-card"><div class="px-account-top"><div class="px-account-avatar" data-user-initials>AK</div><div><h3 data-user-name>Üye</h3><p data-user-email>eposta</p>'+badge('Aktif üye','success')+'</div></div>'+
          '<div class="px-setting-row"><div><b>E-posta adresi</b><small>Giriş için kullandığın adres</small></div><span data-user-email>hesap</span></div>'+
          '<div class="px-setting-row"><div><b>Üyelik tipi</b><small>Ücretsiz plan · tüm temel özellikler</small></div>'+badge('Ücretsiz','accent')+'</div>'+
          '<div class="px-setting-row"><div><b>Katılım</b><small>Hesap oluşturulma tarihi</small></div><span>'+new Date().toLocaleDateString('tr-TR')+'</span></div>'+
          '<div class="panel-actions"><a class="primary" href="/dashboard/profile.html" data-nav="profile">'+icon('user-cog')+' Profili düzenle</a><button type="button" data-logout class="danger">Çıkış yap</button></div></div>'+
        '<div><div class="panel-card">'+cardHead('Profil tamamlılığı','Daha iyi öneriler için profilini tamamla.')+
          '<div class="px-completion"><div class="px-donut" style="--pct:82"><div><b>82</b><span>/100</span></div></div><ul><li class="ok">'+icon('check')+' E-posta doğrulandı</li><li class="ok">'+icon('check')+' İlgi alanları seçildi</li><li>'+icon('circle')+' Eğitim bilgisi eklenmedi</li><li>'+icon('circle')+' Biyografi yazılmadı</li></ul></div></div>'+
          '<div class="panel-card" style="margin-top:18px">'+cardHead('Hızlı erişim','Sık kullanılan ayarlar.')+'<div class="px-quick-grid">'+
          '<a href="/dashboard/profile.html" data-nav="profile">'+icon('user')+' Profilim</a><a href="/dashboard/cv-builder.html" data-nav="cv-builder">'+icon('file-text')+' CV Oluşturucu</a></div></div></div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="appearance"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Tema','Görünümünü seç. Değişiklik anında uygulanır.')+
          '<div class="px-theme-cards"><button type="button" class="px-theme-card '+(theme!=='dark'?'active':'')+'" data-theme-set="light"><span class="px-theme-preview light"><i></i><i></i><i></i></span><b>☀️ Açık tema</b><small>Beyaz zemin, lacivert vurgu</small></button>'+
          '<button type="button" class="px-theme-card '+(theme==='dark'?'active':'')+'" data-theme-set="dark"><span class="px-theme-preview dark"><i></i><i></i><i></i></span><b>🌙 Koyu tema</b><small>Koyu zemin, turkuaz vurgu</small></button></div></div>'+
        '<div class="panel-card">'+cardHead('Panel yüzeyi','Kartların ve sayfa zemininin cam hissi.')+
          '<div class="px-theme-cards"><button type="button" class="px-theme-card '+(surface!=='solid'?'active':'')+'" data-surface-set="glass"><span class="px-theme-preview glass"><i></i><i></i><i></i></span><b>🪟 Cam efekti</b><small>Yarı saydam, ışık alan yüzeyler</small></button>'+
          '<button type="button" class="px-theme-card '+(surface==='solid'?'active':'')+'" data-surface-set="solid"><span class="px-theme-preview solid"><i></i><i></i><i></i></span><b>◻️ Beyaz yüzey</b><small>Klasik, tam beyaz kartlar</small></button></div></div>'+
        '<div class="panel-card">'+cardHead('Yan menü','Sol menünün arka planı.')+
          tog('sidebarGlass','Cam yan menü','Menü arkasını saydam, ışığı alan cam yap',prefs.sidebarGlass!==false)+
          tog('waterNav','Su gibi aktif menü','Seçili sayfa su renginde saydam cam kapsül olsun',prefs.waterNav!==false)+
          '<p class="muted">Kapattığında klasik lacivert menü ve düz vurgu kullanılır.</p></div>'+
        '<div class="panel-card">'+cardHead('Vurgu rengi','Panelin ana rengini değiştir.')+'<div class="px-accent-grid">'+
          [['teal','#16B8B0'],['blue','#2D7DD2'],['violet','#8B5CF6'],['rose','#E05A4E'],['amber','#F0A43A']].map(function(a){
            return '<button type="button" class="px-accent'+(accent===a[0]?' active':'')+'" data-accent="'+a[0]+'" style="--sw:'+a[1]+'" title="'+a[0]+'"><span></span></button>';}).join('')+'</div>'+
          '<p class="muted">Seçtiğin renk tüm panelde anında uygulanır.</p></div>'+
        '<div class="panel-card">'+cardHead('Arayüz','Davranış tercihleri.')+
          tog('animations','Hareketli animasyonlar','Sayfa geçişleri ve mikro etkileşimler',prefs.animations!==false)+
          tog('compact','Sıkışık görünüm','Daha az boşluk, daha fazla içerik',!!prefs.compact)+'</div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="notifications"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Bildirim tercihleri','Sadece ilgilendiğin güncellemeleri al.')+
          tog('mailTips','E-posta ipuçları','Kariyer ipuçları ve öneriler',!!prefs.mailTips)+
          tog('newCareer','Yeni meslekler','Kataloğa eklenen meslekler',prefs.newCareer!==false)+
          tog('testResults','Test sonuçları','Yeni sonuç hazır olduğunda',prefs.testResults!==false)+
          tog('weekly','Haftalık özet','Haftalık kariyer raporu',!!prefs.weekly)+'</div>'+
        '<div class="panel-card px-info-card">'+icon('bell')+'<h3>Bildirim özeti</h3><p class="muted">Bu statik sürümde bildirimler tercih olarak saklanır; e-posta gönderimi için sunucu entegrasyonu gerekir.</p>'+badge('Demo modu','warning')+'</div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="privacy"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Gizlilik tercihleri','Verilerinin nasıl kullanıldığını kontrol et.')+
          tog('analytics','Kullanım analizi','Deneyimi iyileştirmek için anonim veri',prefs.analytics!==false)+
          tog('personalized','Kişiselleştirilmiş öneriler','Test sonuçlarına göre öneri göster',prefs.personalized!==false)+
          tog('cookies','Çerezler','Tema ve oturum tercihlerini hatırla',prefs.cookies!==false)+
          tog('publicProfile','Herkese açık profil','Profil bilgilerini keşfet sayfasında göster',!!prefs.publicProfile)+'</div>'+
        '<div><div class="panel-card">'+cardHead('Verilerini yönet','Yedek al veya sıfırla.')+
          '<div class="panel-actions"><button type="button" id="exportData">'+icon('download')+' Verilerimi indir (JSON)</button><button type="button" class="px-danger-btn" id="resetData">Tüm veriyi sıfırla</button></div></div>'+
          '<div class="panel-card" style="margin-top:18px">'+cardHead('Aydınlatma metni','Kişisel verilerin korunması.')+'<p class="muted">Verilerin yalnızca bu tarayıcıda tutulur, üçüncü taraflarla paylaşılmaz.</p>'+
          '<div class="panel-actions"><a href="/kvkk">KVKK metni →</a><a href="/privacy">Gizlilik politikası →</a></div></div></div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="security"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Güvenlik','Hesabını koruma altına al.')+
          '<div class="px-setting-row"><div><b>Şifre</b><small>Demo oturumunda şifre sunucuda doğrulanmaz</small></div>'+badge('Demo','warning')+'</div>'+
          tog('twoFactor','İki adımlı doğrulama','Ek güvenlik katmanı (demo)',!!prefs.twoFactor)+
          '<div class="px-setting-row"><div><b>Oturum süresi</b><small>Tarayıcı kapanana kadar geçerli</small></div>'+icon('clock')+'</div>'+
          '<div class="panel-actions"><button type="button" data-logout class="danger">Tüm oturumları kapat</button></div></div>'+
        '<div class="panel-card">'+cardHead('Aktif oturumlar','Bu tarayıcıdaki oturumlar.')+
          '<div class="px-session"><span class="px-session-ic">'+icon('monitor')+'</span><div><b>Bu tarayıcı</b><small>'+navigator.userAgent.slice(0,60)+'…</small></div>'+badge('Aktif','success')+'</div>'+
          '<div class="px-session"><span class="px-session-ic">'+icon('smartphone')+'</span><div><b>Mobil cihaz</b><small>Örnek oturum kaydı</small></div><button type="button" class="px-danger-btn">Kapat</button></div></div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="data"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Depolama kullanımı','Tarayıcında saklanan veriler.')+
          '<div class="px-storage"><div><span>Favoriler</span><b>'+favs().length+' meslek</b></div><div class="px-task-bar"><i style="width:'+Math.min(100,favs().length*10)+'%"></i></div></div>'+
          '<div class="px-storage"><div><span>Yol haritası</span><b>'+JSON.parse(localStorage.getItem('akk_roadmap')||'[]').length+' / 5 adım</b></div><div class="px-task-bar"><i style="width:'+(JSON.parse(localStorage.getItem('akk_roadmap')||'[]').length*20)+'%"></i></div></div>'+
          '<div class="px-storage"><div><span>Tercihler</span><b>'+Object.keys(prefs).length+' ayar</b></div><div class="px-task-bar"><i style="width:'+Math.min(100,Object.keys(prefs).length*12)+'%"></i></div></div></div>'+
        '<div class="panel-card">'+cardHead('Veri işlemleri','Yedekle veya temizle.')+
          '<div class="panel-actions"><button type="button" id="exportData2">'+icon('download')+' JSON indir</button><button type="button" id="resetData2" class="px-danger-btn">Sıfırla</button></div>'+
          '<p class="muted">Verilerini indirerek yedekleyebilir veya bu cihazdan tamamen silebilirsin.</p></div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="help"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Sık sorulan sorular','En çok merak edilenler.')+'<div class="px-faq">'+
          faq.map(function(f,i){return '<div class="px-faq-item"><button type="button" data-faq="'+i+'">'+f[0]+' <span>+</span></button><p>'+f[1]+'</p></div>';}).join('')+'</div></div>'+
        '<div class="panel-card">'+cardHead('Yardım & iletişim','Bize ulaş.')+
          '<div class="px-help-link"><i data-lucide="mail"></i><div><b>E-posta</b><small>info@akillikariyer.com</small></div></div>'+
          '<div class="px-help-link"><i data-lucide="book-open"></i><div><b>Kariyer rehberi</b><small>Meslekler ve kariyer yolları</small></div></div>'+
          '<div class="px-help-link"><i data-lucide="message-circle"></i><div><b>İletişim formu</b><small>Bize mesaj gönder</small></div></div>'+
          '<div class="panel-actions"><a class="primary" href="/contact">İletişime geç →</a></div></div>'+
      '</div></section>'+

      '<section class="px-tabpane" data-pane="advanced"><div class="px-pane-grid">'+
        '<div class="panel-card">'+cardHead('Gelişmiş hesap ayarları','Bu tercihler Supabase hesabında saklanır; tüm cihazlarında geçerlidir.')+
          '<form class="panel-form" id="advPrefsForm">'+
          '<label>Profil gizliliği<select name="profile_privacy"><option value="private">Özel — yalnızca ben</option><option value="public">Herkese açık</option></select></label>'+
          '<label>Portfolyo görünürlüğü<select name="portfolio_visibility"><option value="private">Özel</option><option value="unlisted">Bağlantıyla erişilebilir</option><option value="public">Herkese açık</option></select></label>'+
          '<div class="px-setting-row"><div><b>E-posta — kariyer ipuçları</b><small>Yeni öneriler ve ipuçları</small></div><input type="checkbox" name="mailTips"></div>'+
          '<div class="px-setting-row"><div><b>E-posta — yeni meslekler</b><small>Kataloğa eklenen meslekler</small></div><input type="checkbox" name="career"></div>'+
          '<div class="px-setting-row"><div><b>E-posta — destek yanıtları</b><small>Talep durum değişiklikleri</small></div><input type="checkbox" name="support"></div>'+
          '<div class="px-setting-row"><div><b>AI danışman veri paylaşımı</b><small>CV/test verilerinin danışmana gönderilmesi (kapalıyken genel yanıtlar)</small></div><input type="checkbox" name="share_data_with_ai"></div>'+
          '<div class="panel-actions"><button type="submit" class="primary">Tercihleri kaydet</button><span id="advPrefsMsg" class="muted"></span></div></form></div>'+
        '<div><div class="panel-card">'+cardHead('Hesap güvenliği ve veriler','Verilerini kontrol et, yedekle veya silinmesini talep et.')+
          '<div class="panel-actions"><button type="button" id="exportData3">'+icon('download')+' Verilerimi dışa aktar</button><button type="button" id="signOutAll">Tüm oturumları kapat</button></div>'+
          '<div class="panel-actions" style="margin-top:12px"><button type="button" id="deleteRequest" class="px-danger-btn">Hesap silme talebi oluştur</button></div>'+
          '<p class="muted">Hesap silme talebi destek kaydı olarak oluşturulur; verilerin yönetici onayı olmadan silinmez.</p></div>'+
          '<div class="panel-card" style="margin-top:18px">'+cardHead('Portfolyo','Herkese açık portfolyonu düzenle.')+
          '<div class="panel-actions"><a href="/dashboard/portfolio.html" data-nav="portfolio">Portfolyomu düzenle →</a><a href="/portfolio-view.html" target="_blank" rel="noopener">Paylaşım sayfası ↗</a></div></div></div>'+
      '</div></section>'+

      '<div class="px-logout-zone"><div class="px-logout-zone-left"><span class="px-logout-zone-ic">'+icon('log-out')+'</span>'+
        '<div><b>Hesaptan çıkış yap</b><small>Güvenli çıkış için işlemini onaylayacaksın. Geri dönmek istersen hesabında kalabilirsin.</small></div></div>'+
        '<button type="button" data-logout class="danger">'+icon('log-out')+' Çıkış yap</button></div>'+
    '</div>';
  }
  /* ---------------- Kişilik testi ---------------- */
  var P_TRAITS=[['O','Açıklık',['Sanat ve Tasarım','Bilim','İletişim']],['C','Sorumluluk',['İşletme','Hukuk','Sağlık']],['E','Dışadönüklük',['Eğitim','Spor','İletişim']],['A','Uyumluluk',['Sağlık','Eğitim','Hukuk']],['N','Duygusal Denge',['Teknoloji','Mühendislik','Bilim']]];
  var P_Q=[['O','Yeni fikirleri keşfetmeyi severim.'],['C','Plan yapar, sözlerimi tutarım.'],['E','Kalabalıkta konuşmaktan keyif alırım.'],['A','Başkasının duygularını anlarım.'],['N','Sorunlarda sakin kalabilirim.'],['O','Sanata ve tasarıma ilgi duyarım.'],['C','Düzenli ve disiplinliyim.'],['E','Ekipte sık sık ben konuşurum.'],['A','Önce karşımdakini dinlerim.'],['N','Eleştiriden moralim bozulmaz.'],['O','Yeni yöntemler denerim.'],['C','Uzun vadeli hedeflerim için çalışırım.'],['E','Yeni insanlarla tanışmak enerji verir.'],['A','Yardıma ihtiyacı olana destek olurum.'],['N','Yoğun tempoda odaklanırım.'],['O','Detaylardaki güzellikleri fark ederim.'],['C','Hatalarımdan ders çıkarırım.'],['E','Sosyal etkinliklerde aktifim.'],['A','İş birliği bana keyif verir.'],['N','Stresli günlerde duygularımı yönetirim.']];
  var P_Q_ALT=[['O','Sıra dışı fikirler üretmek bana keyif verir.'],['C','Verdiğim sözleri mutlaka yerine getiririm.'],['E','Yeni insanlarla sohbet etmek beni mutlu eder.'],['A','Başkalarının üzüntüsünü anlamak kolaydır.'],['N','Ani değişikliklerde sakin kalırım.'],['O','Görsel ve estetik detaylara dikkat ederim.'],['C','İşlerimi planlayıp takvimle yönetirim.'],['E','Grup içinde fikrimi rahatça savunurum.'],['A','Anlaşmazlıkta ortak nokta ararım.'],['N','Olumsuz geri bildirimden yılmam.'],['O','Alışılmışın dışında yollar denerim.'],['C','Uzun süreli hedefler için istikrarlı çalışırım.'],['E','Tanımadığım insanlarla iletişim kurmaktan hoşlanırım.'],['A','Birine yardım etmek bana iyi gelir.'],['N','Baskı altında bile odaklanabilirim.'],['O','Küçük ayrıntılarda anlam ararım.'],['C','Yaptığım işi gözden geçirip iyileştiririm.'],['E','Sosyal ortamlarda enerji bulurum.'],['A','Ekip çalışması bana daha verimli gelir.'],['N','Stresli anlarda duygularımı kontrol ederim.']];
  function initPersonality(){
    if(!window.TestRetry){runPersonality(false);return;}
    TestRetry.prompt('personality','Kişilik Testi').then(function(r){
      if(r.mode==='cancel'){
        var out=document.getElementById('panelContent');
        TestRetry.showLastAttempt('personality',out,'Kişilik Testi — Önceki Cevapların',initPersonality);
        return;
      }
      runPersonality(r.different);
    });
  }
  function runPersonality(different){
    var PQ=different?P_Q_ALT:P_Q;
    var out=document.getElementById('panelContent'),ans=new Array(PQ.length).fill(null);
    var label={};P_TRAITS.forEach(function(t){label[t[0]]=t[1];});
    out.innerHTML='<div class="px-page-hero"><div>'+badge('BİG FIVE · KİŞİLİK TESTİ','accent')+'<h2>Kişilik profilini keşfet</h2><p>20 soru, 5 boyut. Cevaplarının sonunda güçlü yönlerini ve sana uygun meslekleri gör.</p></div><span class="px-hero-icon">'+icon('brain')+'</span></div>'+
      '<div class="panel-card" style="margin-top:18px">'+
      '<div class="pz-head"><div class="pz-ring" id="pzRing" style="--p:0"><span id="pzRingTxt">%0</span></div>'+
        '<div class="pz-head-copy"><h3>20 soruluk envanter</h3><p>Her soru için 1 (hiç katılmıyorum) – 5 (tamamen katılıyorum) arasında seçim yap.</p></div>'+badge('0 / 20','accent')+'</div>'+
      '<div class="pz-grid">'+PQ.map(function(q,i){return '<div class="pz-q" data-q="'+i+'"><div class="qtop"><span class="qno">'+(i+1)+'</span><div><span class="tag">'+h(label[q[0]]||'')+'</span><div class="qtxt">'+h(q[1])+'</div></div></div>'+
        '<div class="pz-scale" data-i="'+i+'">'+[1,2,3,4,5].map(function(v){return '<button type="button" data-v="'+v+'">'+v+'</button>';}).join('')+'</div></div>';}).join('')+'</div>'+
      '<div class="pz-foot"><span class="muted" id="pzHint">Tüm soruları yanıtla; profilini birlikte oluşturalım.</span><button class="primary" id="pSubmit" disabled>Sonuçları gör →</button></div></div>';
    var sb=document.getElementById('pSubmit');
    out.querySelectorAll('.pz-scale').forEach(function(sc){
      sc.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var i=+sc.getAttribute('data-i');ans[i]=+b.getAttribute('data-v');
        Array.prototype.forEach.call(sc.children,function(x){x.classList.remove('active');});b.classList.add('active');
        var card=sc.closest('.pz-q');if(card)card.classList.add('done');
        var d=ans.filter(function(x){return x!==null;}).length,p=Math.round(d/PQ.length*100);
        var ring=document.getElementById('pzRing');ring.style.setProperty('--p',p);document.getElementById('pzRingTxt').textContent='%'+p;
        document.querySelector('.pz-head .px-badge').textContent=d+' / '+PQ.length;
        document.getElementById('pzHint').textContent=d===PQ.length?'Harika! Profilin hazır.':'Kalan '+(PQ.length-d)+' soru yanıtını bekliyor.';
        sb.disabled=d!==PQ.length;});
    });
    sb.addEventListener('click',function(){
      var pct={};P_TRAITS.forEach(function(t){var v=[];PQ.forEach(function(q,i){if(q[0]===t[0])v.push(ans[i]);});pct[t[0]]=Math.round(v.reduce(function(a,b){return a+b;},0)/(v.length*5)*100);});
      var avg=Math.round(Object.keys(pct).reduce(function(a,k){return a+pct[k];},0)/5);
      var top=P_TRAITS.slice().sort(function(a,b){return pct[b[0]]-pct[a[0]];}).slice(0,2),rec=[];
      top.forEach(function(t){careers.forEach(function(c){if(t[2].some(function(x){return norm(x)===norm(c.category);}))rec.push(c);});});
      careers.forEach(function(c){if(rec.length<6&&!rec.some(function(x){return x.slug===c.slug;}))rec.push(c);});
      if(window.TestRetry){
        TestRetry.add('personality',{date:new Date().toLocaleString('tr-TR'),mode:different?'different':'same',
          answers:PQ.map(function(q,i){return {q:q[1],a:String(ans[i]||'-')};}),score:avg});
      }
      out.innerHTML='<div class="px-page-hero"><div>'+badge('PROFİN HAZIR','accent')+'<h2>Kişilik profilin 🧠</h2><p>Beş boyuttaki güçlü yönlerine göre meslek önerilerin listelendi.</p></div><span class="px-hero-icon">'+icon('sparkles')+'</span></div>'+
        '<div class="panel-card"><div class="pz-result-hero"><div class="big" style="--p:'+avg+'"><b>'+avg+'</b></div>'+
        '<h2 style="margin-top:14px;color:var(--c-primary)">Güçlü boyutların: '+top.map(function(t){return t[1];}).join(' ve ')+'</h2>'+
        '<p class="muted">Dengeli bir profil; farklı alanlara uyum sağlayabilirsin.</p></div>'+
        '<div class="pz-dim-grid">'+P_TRAITS.map(function(t){return '<div class="pz-dim"><b>'+t[1]+'</b><div class="bar"><i style="width:'+pct[t[0]]+'%"></i></div><span class="muted" style="font-size:.7rem">%'+pct[t[0]]+'</span></div>';}).join('')+'</div>'+
        '<h2 style="margin-top:24px;color:var(--c-primary)">Sana uygun meslekler</h2><div class="fv-grid" style="margin-top:12px">'+rec.slice(0,6).map(function(c){return careerCard(c);}).join('')+'</div>'+
        '<div class="panel-actions" style="margin-top:18px"><button id="pAgain">Testi tekrar çöz</button><a class="primary" href="/career-test">Kariyer testine başla</a>'+
        (window.TestRetry&&TestRetry.attempts('personality').length>=2?'<button id="pCompare">2 denemeyi karşılaştır</button>':'')+'</div></div>';
      document.getElementById('pAgain').addEventListener('click',initPersonality);
      var pc=document.getElementById('pCompare');if(pc)pc.addEventListener('click',function(){TestRetry.compare('personality','Kişilik Testi — Deneme Karşılaştırması');});
      refreshIcons();
      if(different&&window.TestRetry&&TestRetry.attempts('personality').length>=2){setTimeout(function(){TestRetry.compare('personality','Kişilik Testi — Deneme Karşılaştırması');},500);}
    });
    refreshIcons();
  }

  /* ---------------- Mülakat ---------------- */
  var I_Q=[['Mülakatı nasıl hazırlandığınızı anlatın.','Şirketi araştırdım, güçlü yönlerimi örneklerle destekledim.',85],['Bir takım çatışmasını nasıl çözdünüz?','Önce tarafları dinledim, ortak çözüm buldum.',90],['En çok zorlandığınız proje neydi?','Zaman baskısını planlama ile yönettim.',70],['Müşteri memnuniyetini nasıl artırırsınız?','İhtiyaçları anlayıp uygun çözüm sundum.',80],['Hata yaptığınızda ne yaparsınız?','Nedenini bulup düzeltir, tekrarını önlerim.',85],['Projeyi nasıl yönetirsiniz?','Hedefleri belirler, plan ve takip yaparım.',90],['Takım arkadaşının performansı düşerse?','Nedenini konuşup birlikte çözüm ararım.',80],['İş etik kuralları ne ifade ediyor?','Dürüstlük, saygı ve güvenilirlik.',95]];
  var I_Q_ALT=[['Kariyer hedefini nasıl belirledin?','İlgi alanlarımı ve güçlü yönlerimi değerlendirerek bir hedef belirledim.',85],['Zor bir teslim tarihinde ekibi nasıl yönettin?','Görevleri önceliklendirdim ve düzenli iletişim kurdum.',90],['Bir projede yaptığın en büyük hata neydi?','Hatayı kabul edip nedenini analiz ettim ve süreci düzelttim.',75],['Müşteri itirazına nasıl cevap verirsin?','Önce endişesini dinler, sonra somut çözüm sunarım.',80],['Yeni bir beceriyi nasıl öğreniyorsun?','Kaynak bulup küçük uygulamalarla pekiştiriyorum.',85],['Takım içinde anlaşmazlık yaşarsan ne yaparsın?','Tarafsız kalıp ortak çözüm ararım.',88],['Bir görevi ertelemek zorunda kaldığında?','Öncelikleri yeniden değerlendirip paydaşları bilgilendirdim.',78],['Mesleki gelişim için ne yapıyorsun?','Sertifika ve projelerle becerilerimi güncelliyorum.',92]];
  function initInterview(){
    if(!window.TestRetry){runInterview(false);return;}
    TestRetry.prompt('interview','Mülakat Simülatörü').then(function(r){
      if(r.mode==='cancel'){
        var out=document.getElementById('panelContent');
        TestRetry.showLastAttempt('interview',out,'Mülakat — Önceki Cevapların',initInterview);
        return;
      }
      runInterview(r.different);
    });
  }
  function runInterview(different){
    var IQ=different?I_Q_ALT:I_Q;
    var out=document.getElementById('panelContent'),i=0,total=0,answers=[];
    function step(){
      if(i>=IQ.length){var avg=Math.round(total/IQ.length);
        var ivAttempt={date:new Date().toLocaleString('tr-TR'),mode:different?'different':'same',answers:answers.slice(),score:avg};
        if(window.TestRetry) TestRetry.add('interview',ivAttempt);
        if(window.MemberData) MemberData.addTest('interview',ivAttempt);
        out.innerHTML='<div class="px-page-hero"><div>'+badge('MÜLAKAT TAMAMLANDI','accent')+'<h2>Cevapların puanlandı 🎯</h2><p>STAR yöntemiyle Kurduğun cevaplar özgüvenini artırır; her denemede daha iyi olacaksın.</p></div><span class="px-hero-icon">'+icon('award')+'</span></div>'+
          '<div class="iv-layout"><div class="panel-card px-score-card" style="text-align:center"><div class="px-donut" style="--pct:'+avg+'"><div><b>'+avg+'</b><span>/100</span></div></div>'+
          '<h2 style="color:var(--c-primary)">Mülakat tamamlandı!</h2><p class="muted">Cevaplarının ortalama puanı.</p>'+
          '<div class="iv-breakdown">'+answers.slice(0,5).map(function(a){return '<div><span>'+h(a.q)+'</span><b style="color:var(--c-accent-dark)">%'+(a.score||0)+'</b></div>';}).join('')+'</div>'+
          '<div class="panel-actions" style="justify-content:center;margin-top:18px"><button class="primary" id="iAgain">Tekrar dene</button><a href="/dashboard/tests.html" data-nav="tests">Diğer testler</a>'+
          (window.TestRetry&&TestRetry.attempts('interview').length>=2?'<button id="iCompare">2 denemeyi karşılaştır</button>':'')+'</div></div>'+
          '<div><div class="panel-card">'+cardHead('Gelişim önerisi','Bir sonraki denemen için')+'<div class="ac-hint">Cevaplarını <b>Durum · Görev · Eylem · Sonuç</b> sırasıyla kur; somut örnekler ve ölçülebilir sonuçlar ekle.</div></div></div></div>';
        document.getElementById('iAgain').addEventListener('click',initInterview);
        var ic=document.getElementById('iCompare');if(ic)ic.addEventListener('click',function(){TestRetry.compare('interview','Mülakat — Doğru/Yanlış Karşılaştırma');});
        refreshIcons();
        if(different&&window.TestRetry&&TestRetry.attempts('interview').length>=2){setTimeout(function(){TestRetry.compare('interview','Mülakat — Doğru/Yanlış Karşılaştırma');},500);}
        return;}
      var q=IQ[i],pct=Math.round(i/IQ.length*100);
      out.innerHTML='<div class="px-page-hero"><div>'+badge('MÜLAKAT SİMÜLATÖRÜ','accent')+'<h2>Pratik yap, özgüven kazan</h2><p>8 senaryoda cevabını yaz; anında puan ve örnek cevap gör.</p></div><span class="px-hero-icon">'+icon('messages-square')+'</span></div>'+
        '<div class="iv-layout"><div><div class="iv-qcard"><span class="iv-qnum">'+icon('help-circle','width:14px;height:14px')+' SORU '+(i+1)+' / '+IQ.length+'</span>'+
        '<div class="px-task-bar big" style="margin-top:12px"><i style="width:'+pct+'%"></i></div>'+
        '<div class="iv-qtitle">'+h(q[0])+'</div><div class="iv-qhint">Kendi kelimelerinle cevapla; puanladıktan sonra örnek cevabı görebilirsin.</div>'+
        '<textarea id="iAnswer" class="iv-textarea" placeholder="Cevabını buraya yaz…"></textarea>'+
        '<div class="panel-actions" style="margin-top:14px"><button class="primary" id="iNext">Cevabı puanla →</button><button id="iSkip">Örnek cevabı göster</button></div>'+
        '<div id="iFeedback"></div></div></div>'+
        '<div><div class="panel-card">'+cardHead('STAR yöntemi','İyi bir cevap nasıl kurulur?')+'<div class="iv-star">'+
          '<div><span class="l">S</span><span><b>Durum</b><small>Ne olduğunu anlat</small></span></div>'+
          '<div><span class="l">T</span><span><b>Görev</b><small>Sorumluluğunu söyle</small></span></div>'+
          '<div><span class="l">A</span><span><b>Eylem</b><small>Ne yaptığını açıkla</small></span></div>'+
          '<div><span class="l">R</span><span><b>Sonuç</b><small>Ne elde ettiğini paylaş</small></span></div></div></div>'+
        '<div class="panel-card" style="margin-top:18px">'+cardHead('İlerleme','Kaç soru tamamlandı?')+'<div class="ac-summary"><div><b>'+i+'</b><span>tamamlanan</span></div><div><b>'+(IQ.length-i)+'</b><span>kalan</span></div><div><b>'+pct+'%</b><span>ilerleme</span></div></div></div></div></div>';
      document.getElementById('iNext').addEventListener('click',function(){
        var txt=document.getElementById('iAnswer').value.trim(),len=Math.min(100,Math.max(30,Math.round(txt.length/3))),sc=txt.length?Math.round((len+q[2])/2):25;total+=sc;
        answers.push({q:q[0],a:txt||'(boş)',correct:sc>=70,score:sc});
        document.getElementById('iFeedback').innerHTML='<div class="iv-feedback"><div class="score">Puanın: %'+sc+'</div><p><b>Örnek cevap:</b> '+h(q[1])+'</p><div class="panel-actions" style="margin-top:12px"><button class="primary" id="iContinue">Sonraki soru →</button></div></div>';
        document.getElementById('iContinue').addEventListener('click',function(){i++;step();});});
      document.getElementById('iSkip').addEventListener('click',function(){document.getElementById('iAnswer').value=q[1];});
      refreshIcons();
    }
    step();
  }

  /* ---------------- Yeni Testler: Sayısal · Sözel · Genel (12'şer gerçek soru) ---------------- */
  var QUIZZES={
    sayisal:{title:'Sayısal Mantık Testi',icon:'sigma',tagline:'Sayı dizileri, oran-orantı ve problem çözme becerini ölçen 12 gerçek soru.',
      questions:[
        {q:'2, 4, 8, 16, ? — sıradaki sayı nedir?',o:['18','20','24','32'],c:3},
        {q:'1, 1, 2, 3, 5, 8, ? — sıradaki sayı nedir?',o:['11','12','13','15'],c:2},
        {q:'3 kalem 15 TL ise 7 kalem kaç TL’dir?',o:['28','30','35','40'],c:2},
        {q:'Saatte 90 km giden bir araç 20 dakikada kaç km gider?',o:['20','25','30','45'],c:2},
        {q:'Çarpımları 48, toplamları 14 olan iki sayı hangisidir?',o:['4 ve 12','6 ve 8','2 ve 24','3 ve 16'],c:1},
        {q:'150 sayısının %20’si kaçtır?',o:['15','20','30','35'],c:2},
        {q:'3, 6, 11, 18, ? — sıradaki sayı nedir?',o:['24','25','27','30'],c:2},
        {q:'Bir fiyat önce %25 zam, sonra %20 indirim alırsa son durum ne olur?',o:['Değişmez','%5 artar','%5 azalır','%10 artar'],c:0},
        {q:'Ali bir işi 6 günde, Ali ve arkadaşı birlikte 4 günde bitiriyor. Arkadaşı tek başına kaç günde bitirir?',o:['8','10','12','15'],c:2},
        {q:'Bir zar atıldığında çift sayı gelme olasılığı kaçtır?',o:['1/6','1/3','1/2','2/3'],c:2},
        {q:'1, 4, 9, 16, 25, ? — sıradaki sayı nedir?',o:['30','32','36','49'],c:2},
        {q:'Babası 40, çocuğu 10 yaşında. Kaç yıl sonra çocuk baba yaşının yarısı (baba çocuğun 2 katı) olur?',o:['10','15','20','25'],c:2}
      ]},
    sozel:{title:'Sözel Mantık & Dil Testi',icon:'type',tagline:'Eş/zıt anlamlı, analoji ve dil bilgisi üzerine 12 gerçek soru.',
      questions:[
        {q:'Hangi sözcük “siyah” sözcüğünün eş anlamlısıdır?',o:['koyu','kara','gece','mat'],c:1},
        {q:'“Cömert” sözcüğünün zıt anlamlısı hangisidir?',o:['eli açık','cimri','cömertsiz','sıcak'],c:1},
        {q:'Doktor hastanede çalışır; öğretmen nerede çalışır?',o:['Kütüphane','Okul','Atölye','Laboratuvar'],c:1},
        {q:'Hangi sözcük yanlış yazılmıştır?',o:['herkes','herkez','yine','ancak'],c:1},
        {q:'Kitap okuyucu içindir; film kimin içindir?',o:['yazar','izleyici','yönetmen','resim'],c:1},
        {q:'“Öngörü” sözcüğüne en yakın anlam hangisidir?',o:['sonradan anlama','önceden sezinleme','unutma','karmaşa'],c:1},
        {q:'Kalem yazmak içindir; kaşık ne içindir?',o:['kesmek','yemek/almak','boyamak','örmek'],c:1},
        {q:'“Aşağı” sözcüğünün zıt anlamlısı hangisidir?',o:['yukarı','içeri','yan','dışarı'],c:0},
        {q:'Hangisi birleşik (bileşik) bir sözcüktür?',o:['bahçe','kardeş','kuşburnu','pencere'],c:2},
        {q:'“Analiz” sözcüğünün Türkçe karşılığı hangisidir?',o:['sentez','çözümleme','özet','giriş'],c:1},
        {q:'“Çok acıkmıştı AMA bir şey yemedi” — “ama” hangi anlamı katar?',o:['neden','zıtlık','benzetme','artış'],c:1},
        {q:'Hangi cümlede yazım yanlışı vardır?',o:['Her şey güzel olacak.','Birşey söylemedi.','Seni çok sevdim.','Yarın geleceğim.'],c:1}
      ]},
    genel:{title:'Genel Kültür & Dijital Okuryazarlık',icon:'globe',tagline:'Günlük yaşam, dijital güvenlik ve genel kültür üzerine 12 gerçek soru.',
      questions:[
        {q:'“E-posta” ne anlama gelir?',o:['elektronik posta','el yazısı mektup','kısa mesaj','faks'],c:0},
        {q:'Aşağıdakilerden hangisi daha güvenli bir şifredir?',o:['1234','adım','kedi123','Tr4!yNeZ9*'],c:3},
        {q:'“Oltaleme (phishing)” nedir?',o:['balık tutma oyunu','kişisel veri çalmayı amaçlayan tuzak','virüs temizleme','tarayıcı özelliği'],c:1},
        {q:'Ctrl + C kısayolu ne yapar?',o:['yapıştır','kopyala','geri al','kaydet'],c:1},
        {q:'“CV” hangi kavramın kısaltmasıdır?',o:['kurum vezni','özgeçmiş (curriculum vitae)','cari vade','kontrol valfı'],c:1},
        {q:'Artık yıl kaç gündür?',o:['360','364','365','366'],c:3},
        {q:'Hangisi bir web tarayıcısıdır?',o:['Chrome','Excel','Photoshop','Word'],c:0},
        {q:'“Spam” ne demektir?',o:['istenen reklam','istenmeyen toplu mesaj','güvenlik duvarı','klasör'],c:1},
        {q:'Türkiye’nin başkenti neresidir?',o:['İstanbul','Ankara','İzmir','Bursa'],c:1},
        {q:'“Wi-Fi” cihazı kablosuz neye bağlar?',o:['yazıcıya','internete','televizyona','telefon rehberine'],c:1},
        {q:'Şifre güvenliği için hangisi doğrudur?',o:['her sitede aynı şifreyi kullanmak','arkadaşlarla paylaşmak','her hesap için benzersiz ve gizli tutmak','ekrana not etmek'],c:2},
        {q:'“Google Akademik (Scholar)” ne için kullanılır?',o:['film izlemek','akademik makale aramak','müzik indirmek','oyun oynamak'],c:1}
      ]}
  };
  function runQuiz(key){
    var QZ=QUIZZES[key]; if(!QZ){navigate('tests');return;}
    var out=document.getElementById('panelContent'); if(!out)return;
    var QS=QZ.questions, ans=new Array(QS.length).fill(null);
    out.innerHTML='<div class="px-page-hero"><div>'+badge('YENİ · 12 SORU','accent')+'<h2>'+h(QZ.title)+'</h2><p>'+h(QZ.tagline)+'</p></div><span class="px-hero-icon">'+icon(QZ.icon)+'</span></div>'+
      '<div class="panel-card" style="margin-top:18px">'+
      '<div class="pz-head"><div class="pz-ring" id="qzRing" style="--p:0"><span id="qzRingTxt">%0</span></div>'+
      '<div class="pz-head-copy"><h3>'+QS.length+' soruluk gerçek değerlendirme</h3><p>Her soruda doğru olduğunu düşündüğün seçeneği işaretle; sonunda puanın ve doğru/yanlış dökümün çıkacak.</p></div>'+badge('0 / '+QS.length,'accent')+'</div>'+
      '<div class="pz-grid">'+QS.map(function(q,i){
        return '<div class="pz-q" data-q="'+i+'"><div class="qtop"><span class="qno">'+(i+1)+'</span><div><div class="qtxt">'+h(q.q)+'</div></div></div>'+
        '<div class="qopts" data-i="'+i+'">'+q.o.map(function(op,j){return '<button type="button" class="qopt" data-j="'+j+'"><span class="qopt-l">'+'ABCD'[j]+'</span><span>'+h(op)+'</span></button>';}).join('')+'</div></div>';
      }).join('')+'</div>'+
      '<div class="pz-foot"><span class="muted" id="qzHint">Tüm soruları yanıtla; puanını hesaplayalım.</span><button class="primary" id="qzSubmit" disabled>Puanımı hesapla →</button></div></div>';
    var sb=document.getElementById('qzSubmit');
    out.querySelectorAll('.qopts').forEach(function(w){
      w.addEventListener('click',function(e){var b=e.target.closest('button.qopt');if(!b)return;var i=+w.getAttribute('data-i');ans[i]=+b.getAttribute('data-j');
        Array.prototype.forEach.call(w.children,function(x){x.classList.remove('active');});b.classList.add('active');
        var card=w.closest('.pz-q');if(card)card.classList.add('done');
        var d=ans.filter(function(x){return x!==null;}).length,p=Math.round(d/QS.length*100);
        var ring=document.getElementById('qzRing');if(ring){ring.style.setProperty('--p',p);document.getElementById('qzRingTxt').textContent='%'+p;}
        var bd=document.querySelector('.pz-head .px-badge');if(bd)bd.textContent=d+' / '+QS.length;
        var hn=document.getElementById('qzHint');if(hn)hn.textContent=d===QS.length?'Harika! Hesaplamaya hazırız.':'Kalan '+(QS.length-d)+' soru seni bekliyor.';
        sb.disabled=d!==QS.length;});
    });
    sb.addEventListener('click',function(){
      var correct=0,answers=QS.map(function(q,i){var ok=ans[i]===q.c;if(ok)correct++;return {q:q.q,a:ans[i]==null?'(boş)':q.o[ans[i]],correct:ok};});
      var score=Math.round(correct/QS.length*100);
      if(window.TestRetry) TestRetry.add(key,{date:new Date().toLocaleString('tr-TR'),mode:'same',answers:answers,score:score});
      var sess=(S&&S.get())||{}; if(window.MemberData&&sess.email) MemberData.ensure(sess.email,sess.name);
      var verdict=score>=85?'Mükemmel! Bu alanda çok güçlü bir altyapın var.':score>=65?'İyi bir seviyedesin; biraz pratikle parlar.':score>=40?'Gelişime açıksın; konuları tekrar etmeni öneririz.':'Temelden çalışmaya başlamanı öneririz.';
      out.innerHTML='<div class="px-page-hero"><div>'+badge('SONUÇ HAZIR','accent')+'<h2>'+h(QZ.title)+' sonucu 🎯</h2><p>'+h(verdict)+'</p></div><span class="px-hero-icon">'+icon('award')+'</span></div>'+
        '<div class="iv-layout"><div class="panel-card px-score-card" style="text-align:center"><div class="px-donut" style="--pct:'+score+'"><div><b>'+score+'</b><span>/100</span></div></div>'+
        '<h2 style="color:var(--c-primary)">'+correct+' doğru · '+(QS.length-correct)+' yanlış</h2><p class="muted">'+h(QZ.title)+' puanın.</p>'+
        '<div class="panel-actions" style="justify-content:center;margin-top:18px"><button class="primary" id="qzAgain">Tekrar çöz</button><a href="/dashboard/tests.html" data-nav="tests">Diğer testler</a>'+(window.TestRetry&&TestRetry.attempts(key).length>=2?'<button id="qzCompare">2 denemeyi karşılaştır</button>':'')+'</div></div>'+
        '<div><div class="panel-card">'+cardHead('Soru dökümü','Doğru ve yanlışların')+
          answers.map(function(a,idx){return '<div class="qrev"><span class="qno">'+(idx+1)+'</span><div style="flex:1"><b>'+h(a.q)+'</b><div class="muted" style="font-size:.74rem">Senin cevabın: '+h(a.a)+'</div></div>'+(a.correct?'<span class="badge badge-success">Doğru</span>':'<span class="badge badge-danger">Yanlış</span>')+'</div>';}).join('')+
        '</div></div></div>';
      var ag=document.getElementById('qzAgain');if(ag)ag.addEventListener('click',function(){runQuiz(key);});
      var qc=document.getElementById('qzCompare');if(qc)qc.addEventListener('click',function(){TestRetry.compare(key,QZ.title+' — Deneme Karşılaştırması');});
      refreshIcons();
    });
    refreshIcons();
  }
  function initQuiz(key){return function(){runQuiz(key);};}

  /* ---------------- Sınav / Sertifika / Bildirim / Beceri / Liderlik ---------------- */
  var SLS={
    get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
    set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  };
  function notify(title,msg,type,url){
    var a=SLS.get('akk_notifications_v1',[]);
    a.unshift({title:title,message:msg,type:type||'info',url:url||'',date:new Date().toLocaleString('tr-TR'),is_read:false});
    SLS.set('akk_notifications_v1',a.slice(0,30));
  }
  var EXAMS=[
    {id:1,title:'Temel Beceriler Sınavı',cat:'Teknoloji',min:5,pass:70,q:[
      {q:'Hangisi veritabanı yönetim sistemidir?',o:['MySQL','Photoshop','Word','Excel'],c:0},
      {q:'HTML hakkında hangisi doğrudur?',o:['Bir programlama dilidir','Bir işaretleme (markup) dilidir','Veritabanı yönetim sistemidir','Bir işletim sistemidir'],c:1},
      {q:'CSS neyi tanımlar?',o:['Sunucu','Stil ve görünüm','Veritabanı','İşletim sistemi'],c:1}
    ]},
    {id:2,title:'İşletme ve Yönetim',cat:'İşletme',min:5,pass:70,q:[
      {q:'SWOT analizinde "S" neyi ifade eder?',o:['Strengths','Sales','Strategy','Support'],c:0},
      {q:'Pazar payı hangi alanın konusudur?',o:['Pazarlama','Üretim','Muhasebe','İK'],c:0},
      {q:'Proje planında ilk adım nedir?',o:['Hedefleri belirlemek','Hemen koda başlamak','Rapor yazmak','Toplantı iptal etmek'],c:0}
    ]},
    {id:3,title:'Sağlık Meslekleri',cat:'Sağlık',min:5,pass:70,q:[
      {q:'Diyetisyen hangi alanda çalışır?',o:['Beslenme','Makine','Hukuk','Tasarım'],c:0},
      {q:'Fizyoterapist hangi konuda yardımcı olur?',o:['Hareket ve rehabilitasyon','Maliyet','Yazılım','Pazarlama'],c:0},
      {q:'Eczacı hangi ürünleri verir?',o:['İlaç','Gıda','Giyim','Araç'],c:0}
    ]}
  ];
  function renderExams(){
    var results=SLS.get('akk_exam_results_v1',[]);
    var hero='<div class="px-page-hero"><div>'+badge('SINAV MERKEZİ','accent')+'<h2>Bilgini sınavla pekiştir</h2><p>Kısa sınavları tamamla, başarılı olursan sertifikan anında oluşsun.</p></div><span class="px-hero-icon">'+icon('clipboard-check')+'</span></div>';
    return hero+'<div class="px-two-col"><div class="panel-card">'+cardHead('Mevcut Sınavlar','Sınavı tamamla, sertifika kazan.')+
      EXAMS.map(function(e){
        var best=results.filter(function(r){return r.exam===e.id;}).sort(function(a,b){return b.score-a.score;})[0];
        return '<div class="ex-card"><div class="ex-top"><span class="ex-ic">'+icon('clipboard-list')+'</span><div><b>'+e.title+'</b><span>'+e.q.length+' soru · '+e.min+' dakika · geçme %'+e.pass+'</span></div>'+badge(e.cat)+'</div>'+
          '<div class="ex-foot"><button class="primary" data-start-exam="'+e.id+'">'+(best?'Tekrar dene':'Sınava başla')+'</button>'+
          (best?'<span class="px-badge '+(best.passed?'success':'danger')+'">En iyi %'+best.score+'</span>':'')+'</div></div>';
      }).join('')+'</div>'+
      '<div class="panel-card">'+cardHead('Sınav Rehberi','Nasıl çalışır?')+
        '<div class="px-timeline"><div class="px-timeline-item"><span class="px-timeline-ic success">'+icon('clipboard-check')+'</span><div><b>Sınavı seç</b><small>3 soruluk kısa sınavlar</small></div></div>'+
        '<div class="px-timeline-item"><span class="px-timeline-ic">'+icon('clock')+'</span><div><b>Süre içinde tamamla</b><small>Süre dolduğunda otomatik biter</small></div></div>'+
        '<div class="px-timeline-item"><span class="px-timeline-ic warning">'+icon('award')+'</span><div><b>Sertifika kazan</b><small>%70 ve üzeri geçer</small></div></div></div></div></div>';
  }
  function startExam(id){
    var e=EXAMS.filter(function(x){return x.id===id;})[0];if(!e)return;
    var out=document.getElementById('panelContent'),qi=0,score=0,left=e.min*60,answered=false;
    function clock(){return Math.floor(left/60)+':'+String(left%60).padStart(2,'0');}
    var timer=setInterval(function(){left--;var t=document.getElementById('examTime');if(t)t.textContent=clock();if(left<=0){clearInterval(timer);finishExam();}},1000);
    function draw(){
      if(qi>=e.q.length){clearInterval(timer);finishExam();return;}
      answered=false;
      var q=e.q[qi],progress=Math.round(qi/e.q.length*100);
      out.innerHTML='<div class="panel-card ex-quiz">'+
        '<div class="ex-quiz-head"><div class="ex-quiz-title"><span class="ex-quiz-icon">'+icon('clipboard-list')+'</span><div><h2>'+h(e.title)+'</h2><p>Soru '+(qi+1)+' / '+e.q.length+' · '+h(e.cat)+'</p></div></div><span class="px-badge accent" id="examTime">'+clock()+'</span></div>'+
        '<div class="ex-progress"><span style="width:'+progress+'%"></span></div>'+
        '<div class="ex-qtext"><span class="ex-qnum">'+(qi+1)+'</span><p>'+h(q.q)+'</p></div>'+
        '<div class="ex-options">'+q.o.map(function(o,k){return '<button type="button" class="ex-option" data-o="'+k+'"><span class="ex-letter">'+String.fromCharCode(65+k)+'</span><span class="ex-option-text">'+h(o)+'</span><span class="ex-check"></span></button>';}).join('')+'</div>'+
        '<div class="ex-quiz-foot"><span class="ex-hint">Cevabını seç, sonra devam et.</span><button type="button" class="primary" data-next disabled>'+(qi===e.q.length-1?'Sınavı bitir':'Sonraki soru')+' →</button></div></div>';
      var next=out.querySelector('[data-next]');
      out.querySelectorAll('[data-o]').forEach(function(b){
        b.addEventListener('click',function(){
          if(answered)return;
          answered=true;
          var picked=+b.getAttribute('data-o');
          out.querySelectorAll('[data-o]').forEach(function(x){
            x.disabled=true;
            var k=+x.getAttribute('data-o');
            if(k===q.c)x.classList.add('is-correct');
            else if(k===picked)x.classList.add('is-wrong');
          });
          if(picked===q.c)score++;
          next.disabled=false;
        });
      });
      next.addEventListener('click',function(){qi++;draw();});
    }
    function htmlEsc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
    function finishExam(){
      clearInterval(timer);
      var pct=Math.round(score/e.q.length*100),passed=pct>=e.pass;
      var results=SLS.get('akk_exam_results_v1',[]);results.unshift({exam:e.id,score:pct,passed:passed,date:new Date().toLocaleString('tr-TR')});SLS.set('akk_exam_results_v1',results.slice(0,20));
      if(passed){
        var certs=SLS.get('akk_certificates_v1',[]);
        certs.unshift({code:'AK-'+Math.random().toString(36).slice(2,10).toUpperCase(),exam:e.title,date:new Date().toLocaleString('tr-TR')});
        SLS.set('akk_certificates_v1',certs.slice(0,20));
        notify('Sertifika kazandın!',e.title+' sınavını %'+pct+' ile geçtin.','success','/dashboard/certificates.html');
      } else { notify('Sınav tamamlandı',e.title+' sınavında %'+pct+' aldın. Tekrar deneyebilirsin.','warning','/dashboard/exams.html'); }
      out.innerHTML='<div class="panel-card px-score-card" style="text-align:center"><div class="px-donut" style="--pct:'+pct+'"><div><b>'+pct+'</b><span>/100</span></div></div><h2>'+(passed?'Tebrikler, sertifika kazandın!':'Geçemedin, tekrar dene')+'</h2><p class="muted">'+htmlEsc(e.title)+' · '+score+' / '+e.q.length+' doğru</p><div class="panel-actions" style="justify-content:center"><button class="primary" data-back>Sınavlara dön</button><a href="/dashboard/certificates.html" data-nav="certificates">Sertifikalarım</a></div></div>';
      out.querySelector('[data-back]').addEventListener('click',function(){render();});
    }
    draw();
  }
  function renderCertificates(){
    var certs=SLS.get('akk_certificates_v1',[]);
    var hero='<div class="px-page-hero"><div>'+badge('SERTİFİKALARIM','accent')+'<h2>Başarılarını belgele</h2><p>Geçtiğin sınavların sertifikalarını görüntüle ve indir.</p></div><span class="px-hero-icon">'+icon('award')+'</span></div>';
    if(!certs.length)return hero+'<div class="panel-card"><div class="empty-state" style="text-align:center;padding:40px"><div class="es-ico">'+icon('award','',40)+'</div><h3>Henüz sertifikan yok</h3><p>Sınavlardan %70 ve üzeri alarak sertifika kazanabilirsin.</p><a href="/dashboard/exams.html" data-nav="exams" class="btn btn-accent">Sınavlara git</a></div></div>';
    return hero+'<div class="panel-card">'+cardHead('Sertifikalarım','Kazandığın sınav sertifikaları.')+'<div class="panel-grid" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:15px">'+
      certs.map(function(c){return '<div class="px-cert-card"><div class="cert-top"><span class="cert-ic">'+icon('award')+'</span><div><b>'+h(c.exam)+'</b><span>'+h(c.date)+'</span></div><span class="px-badge success">Geçti</span></div>'+
        '<div class="px-cert-code">'+h(c.code)+'</div>'+
        '<button class="cert-btn" data-cert="'+h(c.code)+'">'+icon('download')+' Görüntüle / indir</button></div>';}).join('')+'</div></div>';
  }
  function renderNotifications(){
    var notes=SLS.get('akk_notifications_v1',[]);
    var hero='<div class="px-page-hero"><div>'+badge('BİLDİRİMLER','accent')+'<h2>Gelişmeleri kaçırma</h2><p>Sınav sonuçların, sertifikaların ve sistem duyuruların tek yerde.</p></div><span class="px-hero-icon">'+icon('bell')+'</span></div>';
    if(!notes.length)return hero+'<div class="panel-card"><div class="empty-state" style="text-align:center;padding:40px"><div class="es-ico">'+icon('bell','',40)+'</div><h3>Henüz bildirim yok</h3><p>Sınav sonuçları ve sertifikalar burada görünecek.</p></div></div>';
    return hero+'<div class="panel-card">'+cardHead('Bildirimler','Sınav ve sistem bildirimleri.',badge(notes.length+' bildirim','accent'))+
      '<div class="nt-list">'+notes.map(function(n,i){
        var t='info';
        if(n.type==='success')t='ok';else if(n.type==='warning'||n.type==='danger')t='warn';else t='info';
        return '<div class="nt-item '+(n.is_read?'read':'')+'"><span class="nt-ic '+t+'">'+icon(n.type==='success'?'award':n.type==='warning'?'alert-triangle':'bell')+'</span>'+
          '<div class="nt-body"><b>'+h(n.title)+'</b><p>'+h(n.message)+'</p><time>'+icon('clock')+' '+h(n.date)+'</time></div>'+
          (n.is_read?'<span class="nt-state">Okundu</span>':'<button type="button" class="nt-read" data-note="'+i+'">Okundu işaretle</button>')+'</div>';
      }).join('')+'</div></div>';
  }
  function renderSkills(){
    var attempts=window.TestRetry?TestRetry.attempts('career').length:0;
    var skills=[['Problem çözme',78],['Analitik düşünme',84],['İletişim',71],['Yaratıcılık',66],['Teknik beceri',58],['Zaman yönetimi',64]];
    var hero='<div class="px-page-hero"><div>'+badge('BECERİ TAKİBİ','accent')+'<h2>Güçlü yönlerini gör</h2><p>Hangi becerilerde öne çıktığını ve nerede gelişebileceğini keşfet.</p></div><span class="px-hero-icon">'+icon('layers')+'</span></div>';
    return hero+'<div class="panel-card">'+cardHead('Beceri Takibi','Güçlü yönlerin ve geliştirme alanların.')+'<div class="panel-grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px">'+
      skills.map(function(s,i){var n=['cpu','brain','messages-square','lightbulb','wrench','clock'][i]||'activity';return '<div class="sk-card"><span class="sk-ic">'+icon(n)+'</span><div><div class="sk-top"><b>'+s[0]+'</b><span>%'+s[1]+'</span></div><div class="px-task-bar"><i style="width:'+s[1]+'%"></i></div></div></div>';}).join('')+'</div>'+
      '<div class="muted" style="font-size:.78rem;margin-top:14px">Tamamlanan kariyer testi denemesi: <strong>'+attempts+'</strong></div></div>';
  }
  function renderLeaderboard(){
    var best=0,sess=(window.AKSession&&AKSession.get())||{};
    if(window.TestRetry){['career','personality','interview'].forEach(function(k){TestRetry.attempts(k).forEach(function(a){best=Math.max(best,a.score||a.average||0);});});}
    var users=[
      {name:'Elif Kaya',email:'elif@ornek.com',score:93,me:false},
      {name:'Mert Yılmaz',email:'mert@ornek.com',score:88,me:false},
      {name:sess.name||'Sen',email:sess.email||'',score:best,me:true},
      {name:'Zeynep Aydın',email:'zeynep@ornek.com',score:76,me:false},
      {name:'Can Demir',email:'can@ornek.com',score:71,me:false},
      {name:'Ayşe Demir',email:'ayse.demir@ornek.com',score:68,me:false}
    ].sort(function(a,b){return b.score-a.score;});
    var myRank=users.filter(function(u){return u.score>best;}).length+1;
    var avg=Math.round(users.reduce(function(s,u){return s+u.score;},0)/users.length);
    var initial=function(u){return (u.me?'Sen':u.name).slice(0,1).toLocaleUpperCase('tr-TR');};

    var podium=users.slice(0,3).map(function(u,i){
      var place=i===0?'first':i===1?'second':'third';
      var medal=i===0?'👑':i===1?'🥈':'🥉';
      return '<div class="lb-pod '+place+'"><span class="crown">'+(i===0?'👑':medal)+'</span>'+
        '<div class="medal">'+(i+1)+'</div><h3>'+h(u.me?'Sen':u.name)+(u.me?' <span class="you">Sen</span>':'')+'</h3>'+
        '<div class="mail">'+h(u.email||'Üye hesabı')+'</div><div class="score">%'+u.score+'</div>'+
        '<div class="bar"><i style="width:'+u.score+'%"></i></div></div>';
    }).join('');

    var rows=users.slice(3).map(function(u,i){
      var rank=i+4;
      return '<div class="lb-row '+(u.me?'me':'')+'"><span class="rank">'+rank+'</span><span class="av">'+h(initial(u))+'</span>'+
        '<span class="nm">'+h(u.me?'Sen':u.name)+(u.me?'<span class="you">Sen</span>':'')+'<small>'+h(u.email||'Üye hesabı')+'</small></span>'+
        '<span class="bar"><i style="width:'+u.score+'%"></i></span><span class="sc">%'+u.score+'</span></div>';
    }).join('');

    var hero='<div class="px-page-hero"><div>'+badge('LİDERLİK TABLOSU','accent')+'<h2>En iyilerle yarış</h2><p>Kariyer testlerinde elde ettiğin skoru diğer üyelerle karşılaştır.</p></div><span class="px-hero-icon">'+icon('trophy')+'</span></div>';
    var stats='<div class="lb-stats">'+
      '<div class="lb-stat"><div class="v">'+users.length+'</div><div class="l">Sıralamadaki üye</div></div>'+
      '<div class="lb-stat"><div class="v">%'+avg+'</div><div class="l">Ortalama skor</div></div>'+
      '<div class="lb-stat"><div class="v">#'+myRank+'</div><div class="l">Senin sıran</div></div>'+
      '<div class="lb-stat"><div class="v">%'+best+'</div><div class="l">En iyi skorun</div></div></div>';
    return hero+stats+
      '<div class="panel-card">'+cardHead('Podyum','Bu haftanın en başarılı üyeleri.')+'<div class="lb-podium">'+podium+'</div></div>'+
      '<div class="panel-card" style="margin-top:18px">'+cardHead('Diğer sıralama','Tüm üyelerin skorları.')+'<div class="lb-list">'+rows+'</div>'+
      '<div class="lb-foot">'+icon('info','width:15px;height:15px')+' Skorlar kariyer, kişilik ve mülakat testlerindeki en yüksek sonuçlardan hesaplanır.</div></div>';
  }
  function demoOnly(){
    var s=(window.AKSession&&AKSession.get())||{};
    if(s.demo===true&&String(s.email||'').toLowerCase()==='demo@akillikariyer.com')return null;
    return '<div class="panel-card"><div class="empty-state" style="text-align:center;padding:48px 20px"><div class="es-ico">'+icon('lock-keyhole','',40)+'</div><h3>Bu sayfa sadece demo hesabına açıktır</h3><p class="muted">Üye verileri ve test karşılaştırmalarını yalnızca demo hesabı görüntüleyebilir.</p><a href="/dashboard/index.html" class="btn btn-accent">Panele dön</a></div></div>';
  }
  var TEST_LABELS={career:'Kariyer Testi',personality:'Kişilik Testi',interview:'Mülakat Simülatörü',sayisal:'Sayısal Mantık Testi',sozel:'Sözel Mantık & Dil Testi',genel:'Genel Kültür & Dijital Okuryazarlık'};
  function openMemberTestModal(key){
    var old=document.getElementById('acMemberModal');if(old)old.remove();
    var members=(window.MemberData?MemberData.get():[]).filter(function(m){return m.tests&&m.tests[key]&&m.tests[key].length;});
    var label=TEST_LABELS[key]||key;
    var body=members.length?members.map(function(m){
      return m.tests[key].map(function(a){
        var rows=(a.answers||[]).map(function(q,i){
          var mark=q.correct===true?'<span class="badge badge-success">Doğru</span>':q.correct===false?'<span class="badge badge-danger">Yanlış</span>':'<span class="badge badge-muted">Cevap</span>';
          return '<div style="padding:8px 0;border-bottom:1px solid var(--c-border)"><div style="font-size:.78rem;color:var(--c-text);font-weight:650">'+(i+1)+'. '+h(q.q)+'</div><div style="display:flex;gap:8px;align-items:center;margin-top:4px"><span style="font-size:.78rem;color:var(--c-accent-dark)">'+h(q.a)+'</span>'+mark+'</div></div>';
        }).join('');
        return '<div class="panel-card" style="margin-bottom:12px"><div class="px-card-head"><div><h3 style="margin:0;color:var(--c-primary)">'+h(m.name||m.email)+'</h3><p class="muted">'+h(m.email||'')+' · '+h(a.date||'')+'</p></div>'+(typeof a.score==='number'?'<span class="px-badge accent">%'+a.score+'</span>':'')+'</div>'+rows+'</div>';
      }).join('');
    }).join(''):'<div class="empty-state" style="text-align:center;padding:30px"><h3>Bu testi henüz üye tamamlamadı</h3></div>';
    var wrap=document.createElement('div');wrap.id='acMemberModal';
    wrap.style.cssText='position:fixed;inset:0;z-index:6000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(8,15,28,.74);backdrop-filter:blur(4px)';
    var box=document.createElement('div');
    box.style.cssText='background:var(--c-bg-card,#fff);border:1px solid var(--c-border);border-radius:20px;padding:24px;max-width:760px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 30px 90px -30px rgba(0,0,0,.7)';
    box.innerHTML='<h2 style="margin:0 0 6px;color:var(--c-primary)">'+h(label)+'</h2><p class="muted" style="margin:0 0 16px">Bu testi tamamlayan üyeler ve işaretledikleri cevaplar.</p>'+body+'<div class="panel-actions" style="margin-top:16px"><button class="btn btn-accent" data-close>Kapat</button></div>';
    wrap.appendChild(box);document.body.appendChild(wrap);
    box.querySelector('[data-close]').addEventListener('click',function(){wrap.remove();});
  }
  /** Üye adına tıklayınca testin tüm sorularını tam ekranda gösterir. */
  function openMemberFullscreen(key, email){
    var old=document.getElementById('acFullMember');if(old)old.remove();
    var member=(window.MemberData?MemberData.get():[]).filter(function(m){return m.email===email;})[0];
    if(!member||!member.tests||!member.tests[key])return;
    var label=TEST_LABELS[key]||key;
    var all=(member.tests[key]||[]).map(function(a,ai){
      var rows=(a.answers||[]).map(function(q,i){
        var mark=q.correct===true?'<span class="badge badge-success">Doğru</span>':q.correct===false?'<span class="badge badge-danger">Yanlış</span>':'<span class="badge badge-muted">Cevap</span>';
        return '<div style="display:grid;grid-template-columns:34px 1fr 210px 90px;gap:12px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--c-border)">'+
          '<span style="font-weight:800;color:var(--c-muted)">'+(i+1)+'</span>'+
          '<span style="color:var(--c-text);font-weight:650;line-height:1.5">'+h(q.q)+'</span>'+
          '<span style="color:var(--c-accent-dark);font-weight:700">'+h(q.a)+'</span>'+mark+'</div>';
      }).join('');
      return '<section style="background:var(--c-bg-card,#fff);border:1px solid var(--c-border);border-radius:16px;margin-bottom:16px;overflow:hidden">'+
        '<div style="padding:14px 16px;border-bottom:1px solid var(--c-border);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">'+
        '<div><b style="color:var(--c-primary)">Deneme '+(ai+1)+'</b><div class="muted" style="font-size:.75rem">'+h(a.date||'')+' · '+(a.answers||[]).length+' soru</div></div>'+
        (typeof a.score==='number'?'<span class="px-badge accent">%'+a.score+'</span>':'')+'</div>'+rows+'</section>';
    }).join('');
    var wrap=document.createElement('div');wrap.id='acFullMember';
    wrap.style.cssText='position:fixed;inset:0;z-index:7000;background:var(--c-bg);display:flex;flex-direction:column;overflow:hidden';
    wrap.innerHTML='<header style="flex:0 0 auto;padding:18px 26px;background:linear-gradient(120deg,#142B4A,#1C466D 60%,#16B8B0);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">'+
      '<div><span style="font-size:.7rem;letter-spacing:.12em;font-weight:800;color:#7EF0E6">TAM EKRAN CEVAP GÖRÜNTÜLEME</span>'+
      '<h2 style="margin:6px 0 2px;font-size:1.35rem">'+h(member.name||member.email)+'</h2>'+
      '<div style="font-size:.82rem;color:rgba(255,255,255,.8)">'+h(member.email||'')+' · '+h(label)+' · '+(member.tests[key]||[]).length+' deneme</div></div>'+
      '<button type="button" data-close style="border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;border-radius:12px;padding:10px 16px;font-weight:800;cursor:pointer">✕ Kapat</button></header>'+
      '<main style="flex:1;overflow:auto;padding:24px 28px;max-width:1400px;width:100%;margin:0 auto">'+all+'</main>';
    document.body.appendChild(wrap);
    wrap.querySelector('[data-close]').addEventListener('click',function(){wrap.remove();});
    document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){wrap.remove();document.removeEventListener('keydown',esc);}});
  }
  function renderTestCompare(){
    var denial=demoOnly();if(denial)return denial;
    var members=(window.MemberData?MemberData.get():[]);
    var rows=Object.keys(TEST_LABELS).map(function(k){
      var users=members.filter(function(m){return m.tests&&m.tests[k]&&m.tests[k].length;});
      var chips=users.length?users.map(function(m){
        return '<button type="button" class="px-user-chip" data-member-test="'+k+'" data-email="'+h(m.email||'')+'" title="Tam ekran cevapları gör">'+h(m.name||m.email)+'</button>';
      }).join(''):'<span class="muted" style="font-size:.76rem">Henüz tamamlayan üye yok</span>';
      return '<div style="border:1px solid var(--c-border);border-radius:14px;padding:15px;margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px"><b style="color:var(--c-primary)">'+TEST_LABELS[k]+'</b><span class="px-badge">'+users.length+' üye</span></div>'+chips+'</div>';
    }).join('');
    var hero='<div class="px-page-hero"><div>'+badge('DEMO · TEST KARŞILAŞTIRMA','accent')+'<h2>Üyelerin test cevapları</h2><p>Bir üyenin adına tıkla; o testin bütün sorularına verdiği cevaplar tam ekranda açılsın.</p></div><span class="px-hero-icon">'+icon('git-compare')+'</span></div>';
    return hero+'<div class="panel-card">'+cardHead('Test Karşılaştırma','Üye adına tıklayınca tüm sorulara verdiği cevaplar tam ekranda açılır.')+rows+'</div>';
  }

  /* ---------------- Üye verileri (demo panel) ---------------- */
  function renderMemberData(){
    var denial=demoOnly();if(denial)return denial;
    var list=(window.MemberData?MemberData.get():[]);
    var myEmail=((window.AKSession&&AKSession.get())||{}).email||'';
    list=list.slice().sort(function(a,b){return (b.email===myEmail)-(a.email===myEmail);});
    if(!list.length)return '<div class="panel-card"><div class="empty-state" style="text-align:center;padding:40px"><h3>Henüz üye verisi yok</h3></div></div>';
    var esc2=function(v){return h(v==null?'':v);};
    var card=function(m){
      var cv=m.cv||{};
      var cvRows=[['Ad Soyad',cv.name],['E-posta',cv.email],['Telefon',cv.phone],['Şehir',cv.city],['Eğitim',cv.edu],['Beceriler',cv.skills],['Özet',cv.summary]]
        .filter(function(r){return r[1];}).map(function(r){return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid var(--c-border);font-size:.8rem"><b style="color:var(--c-muted);min-width:88px">'+r[0]+'</b><span style="color:var(--c-text)">'+esc2(r[1])+'</span></div>';}).join('');
      var tests=m.tests||{};
      var testHtml=Object.keys(tests).map(function(k){
        var label={career:'Kariyer Testi',personality:'Kişilik Testi',interview:'Mülakat Simülatörü'}[k]||k;
        var arr=tests[k]||[];
        return '<div style="margin-top:14px"><h4 style="margin:0 0 8px;color:var(--c-accent-dark);font-size:.85rem">'+label+' · '+arr.length+' deneme</h4>'+
          arr.map(function(a,ai){
            var rows=(a.answers||[]).map(function(q,qi){
              var mark=q.correct===true?'<span class="badge badge-success">Doğru</span>':q.correct===false?'<span class="badge badge-danger">Yanlış</span>':'<span class="badge badge-muted">Cevap</span>';
              return '<div style="padding:8px 0;border-bottom:1px solid var(--c-border)"><div style="font-size:.78rem;color:var(--c-text);font-weight:650">'+(qi+1)+'. '+esc2(q.q)+'</div><div style="display:flex;gap:8px;align-items:center;margin-top:4px"><span style="font-size:.78rem;color:var(--c-accent-dark)">'+esc2(q.a)+'</span>'+mark+'</div></div>';
            }).join('');
            return '<details class="px-attempt"><summary>Deneme '+(ai+1)+' · '+esc2(a.date||'')+(typeof a.score==='number'?' · %'+a.score:'')+'</summary><div style="margin-top:8px">'+rows+'</div></details>';
          }).join('')+'</div>';
      }).join('');
      var mine=m.email===myEmail;
      var upd=cv.updatedAt?'<div class="px-member-updated">'+icon('clock')+' Son güncelleme: '+esc2(new Date(cv.updatedAt).toLocaleString('tr-TR'))+'</div>':'';
      return '<div class="px-member-card'+(mine?' me':'')+'">'+(mine?'<span class="px-badge accent" style="display:inline-block;margin-bottom:10px">Senin kaydın</span>':'')+
        '<div class="px-member-head"><span class="px-member-avatar">'+esc2((m.name||m.email||'Ü').slice(0,1).toLocaleUpperCase('tr-TR'))+'</span><div><h3>'+esc2(m.name||m.email)+'</h3><p class="muted">'+esc2(m.email||'')+'</p></div>'+(m.demo?'<span class="px-badge accent">Demo hesap</span>':'<span class="px-badge">Örnek veri</span>')+'</div>'+
        (m.registeredAt?'<div class="muted" style="font-size:.72rem;margin:-4px 0 12px">Kayıt: '+esc2(m.registeredAt)+'</div>':'')+
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px"><div><h4 style="margin:0 0 6px;color:var(--c-primary);font-size:.85rem">CV Bilgileri</h4>'+upd+(cvRows||'<span class="muted">CV girilmemiş</span>')+'</div><div>'+(testHtml||'<p class="muted">Test cevabı yok</p>')+'</div></div></div>';
    };
    if(!window.__memberDataLiveBound){
      window.__memberDataLiveBound=true;
      window.addEventListener('storage',function(e){
        if(page!=='member-data')return;
        if(e.key==='akk_members_v1'||e.key==='akk_test_attempts_v1'||e.key==='akk_session'){
          render();
        }
      });
      window.addEventListener('akk-member-data-changed',function(){
        if(page==='member-data')render();
      });
    }
    var hero='<div class="px-page-hero"><div>'+badge('DEMO · ÜYE VERİLERİ','accent')+'<h2>Kariyer yolculukları tek ekranda</h2><p>Üyelerin CV bilgileri ve test cevapları canlı olarak güncellenir.</p></div><span class="px-hero-icon">'+icon('users')+'</span></div>';
    return hero+'<div class="panel-card">'+cardHead('Üye Verileri','Müşterilerin CV bilgileri ve test cevapları · canlı güncellenir.','<span class="px-badge accent">'+list.length+' üye</span>')+
      list.map(card).join('')+'</div>';
  }

  /* ---------------- Ortak render ---------------- */
  function render(){
    var out=document.getElementById('panelContent');if(!out)return;
    var map={index:renderIndex,tests:renderTests,results:renderResults,recommendations:renderRecommendations,
      explore:renderExplore,favorites:renderFavorites,activities:renderActivities,roadmap:renderRoadmap,
      'skill-gap':renderSkillGap,'cv-builder':renderCv,'personality-test':initPersonality,
      'interview-sim':initInterview,profile:renderProfile,settings:renderSettings,
      exams:renderExams,certificates:renderCertificates,notifications:renderNotifications,
      skills:renderSkills,leaderboard:renderLeaderboard,'test-compare':renderTestCompare,'member-data':renderMemberData,
      sayisal:initQuiz('sayisal'),sozel:initQuiz('sozel'),genel:initQuiz('genel')};
    var mod=window.AKKPages&&window.AKKPages[page];
    var rendered=(mod&&typeof mod.render==='function')?mod.render():(map[page]||renderIndex)();
    if(rendered!==undefined) out.innerHTML=rendered;
    var t=TITLES[page]||TITLES.index;
    var ti=document.getElementById('panelTitle'),su=document.getElementById('panelSubtitle');
    if(ti)ti.textContent=t[0];if(su)su.textContent=t[1];
    refreshIcons();bindPage();
  }

  function bindPage(){
    if(page==='skill-gap'){initSkillGap();}
    var s=document.getElementById('panelSearch');
    if(s){s.addEventListener('input',function(){renderExploreList(s.value,document.querySelector('#exploreFilters .active').getAttribute('data-cat'));});renderExploreList('','Tümü');}
    document.querySelectorAll('#exploreFilters .px-chip').forEach(function(b){b.addEventListener('click',function(){
      document.querySelectorAll('#exploreFilters .px-chip').forEach(function(x){x.classList.remove('active');});b.classList.add('active');
      renderExploreList(document.getElementById('panelSearch').value,b.getAttribute('data-cat'));});});
    if(page==='recommendations'){renderRecList('all');
      document.querySelectorAll('#recFilters .px-chip').forEach(function(b){b.addEventListener('click',function(){
        document.querySelectorAll('#recFilters .px-chip').forEach(function(x){x.classList.remove('active');});b.classList.add('active');renderRecList(b.getAttribute('data-cat'));});});}
    document.querySelectorAll('[data-fav]').forEach(function(b){if(b.closest('#recList'))return;b.addEventListener('click',function(){toggleFav(b.getAttribute('data-fav'));});});
    document.querySelectorAll('[data-ask-coach]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();if(window.AI_COACH){window.AI_COACH.open();window.AI_COACH.ask(b.getAttribute('data-ask-coach'));}});});
    document.querySelectorAll('[data-theme-set]').forEach(function(b){b.addEventListener('click',function(){
      var v=b.getAttribute('data-theme-set');
      if(v==='dark'){document.documentElement.setAttribute('data-theme','dark');localStorage.setItem('akk-theme','dark');document.cookie='akk_theme=dark; path=/; max-age=31536000';}
      else{document.documentElement.removeAttribute('data-theme');localStorage.setItem('akk-theme','light');document.cookie='akk_theme=light; path=/; max-age=31536000';}
      var tab=document.querySelector('#settingsTabs .active');
      var key=tab?tab.getAttribute('data-tab'):null;
      render();
      if(key){var t2=document.querySelector('#settingsTabs [data-tab="'+key+'"]');if(t2)t2.click();}
    });});
    document.querySelectorAll('[data-surface-set]').forEach(function(b){b.addEventListener('click',function(){
      var v=b.getAttribute('data-surface-set');
      if(v==='solid'){document.documentElement.setAttribute('data-panel-surface','solid');localStorage.setItem('akk-panel-surface','solid');}
      else{document.documentElement.setAttribute('data-panel-surface','glass');localStorage.setItem('akk-panel-surface','glass');}
      var tab=document.querySelector('#settingsTabs .active');
      var key=tab?tab.getAttribute('data-tab'):null;
      render();
      if(key){var t2=document.querySelector('#settingsTabs [data-tab="'+key+'"]');if(t2)t2.click();}
    });});
    document.querySelectorAll('[data-step]').forEach(function(b){b.addEventListener('click',function(){
      var d=JSON.parse(localStorage.getItem('akk_roadmap')||'[]'),i=+b.getAttribute('data-step'),k=d.indexOf(i);
      if(k<0)d.push(i);else d.splice(k,1);localStorage.setItem('akk_roadmap',JSON.stringify(d));render();});});
    document.querySelectorAll('[data-pref]').forEach(function(b){b.addEventListener('click',function(){
      var p=JSON.parse(localStorage.getItem('akk_prefs')||'{}'),k=b.getAttribute('data-pref');p[k]=!p[k];localStorage.setItem('akk_prefs',JSON.stringify(p));
      if(k==='sidebarGlass'||k==='waterNav')applySidebarGlass();
      b.classList.toggle('on');b.setAttribute('aria-pressed',String(!!p[k]));});});
    document.querySelectorAll('#settingsTabs [data-tab]').forEach(function(b){b.addEventListener('click',function(){
      document.querySelectorAll('#settingsTabs [data-tab]').forEach(function(x){x.classList.remove('active');});b.classList.add('active');
      document.querySelectorAll('.px-tabpane').forEach(function(p){p.classList.toggle('active',p.getAttribute('data-pane')===b.getAttribute('data-tab'));});
      if(b.scrollIntoView)try{b.scrollIntoView({behavior:'smooth',inline:'nearest',block:'nearest'});}catch(e){}});});
     /* Bölüm sekmeleri: Hesap'tan başlayıp sağa kayan görünür kaydırma çubuğu + ok düğmeleri */
     (function(){
       var nav=document.getElementById('settingsTabs');if(!nav)return;
       function syncArrows(){
         var max=nav.scrollWidth-nav.clientWidth;
         document.querySelectorAll('.px-tab-arrow').forEach(function(a){
           var d=+a.getAttribute('data-tabscroll');
           a.disabled=(d<0&&nav.scrollLeft<=2)||(d>0&&nav.scrollLeft>=max-2);});
         nav.classList.toggle('is-scrollable',max>4);}
       document.querySelectorAll('.px-tab-arrow').forEach(function(a){a.addEventListener('click',function(){
         nav.scrollBy({left:260*(+a.getAttribute('data-tabscroll')),behavior:'smooth'});});});
       nav.addEventListener('scroll',syncArrows,{passive:true});
       setTimeout(syncArrows,60);
     })();
    document.querySelectorAll('[data-accent]').forEach(function(b){b.addEventListener('click',function(){
      var key=b.getAttribute('data-accent');
      var pal={teal:['#16B8B0','#0E918B','#E4F7F6'],blue:['#2D7DD2','#1B5EA8','#E9F2FC'],violet:['#8B5CF6','#6D3FD4','#F1EBFE'],rose:['#E05A4E','#B83E34','#FDECEA'],amber:['#F0A43A','#C98217','#FEF4E4']}[key];
      if(pal){document.documentElement.style.setProperty('--c-accent',pal[0]);document.documentElement.style.setProperty('--c-accent-dark',pal[1]);document.documentElement.style.setProperty('--c-accent-soft',pal[2]);localStorage.setItem('akk-accent',key);}
      document.querySelectorAll('[data-accent]').forEach(function(x){x.classList.remove('active');});b.classList.add('active');
    });});
    function exportData(){var o={session:S.get(),favorites:favs(),roadmap:JSON.parse(localStorage.getItem('akk_roadmap')||'[]'),prefs:JSON.parse(localStorage.getItem('akk_prefs')||'{}')};
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download='akilli-kariyer-verilerim.json';a.click();URL.revokeObjectURL(a.href);}
    ['exportData','exportData2','exportData3'].forEach(function(id){var b=document.getElementById(id);if(b)b.addEventListener('click',exportData);});
    ['resetData','resetData2'].forEach(function(id){var b=document.getElementById(id);if(b)b.addEventListener('click',function(){
      ['akk_favorites','akk_roadmap','akk_prefs','akk-accent'].forEach(function(k){localStorage.removeItem(k);});
      b.textContent='Temizlendi ✓';setTimeout(function(){b.textContent=id==='resetData2'?'Sıfırla':'Tüm veriyi sıfırla';},1800);});});
    document.querySelectorAll('[data-faq]').forEach(function(b){b.addEventListener('click',function(){
      var item=b.parentElement,open=item.classList.toggle('open');
      document.querySelectorAll('.px-faq-item').forEach(function(x){if(x!==item)x.classList.remove('open');});
    });});
    var accent=localStorage.getItem('akk-accent');
    if(accent&&accent!=='teal'){var pal={blue:['#2D7DD2','#1B5EA8','#E9F2FC'],violet:['#8B5CF6','#6D3FD4','#F1EBFE'],rose:['#E05A4E','#B83E34','#FDECEA'],amber:['#F0A43A','#C98217','#FEF4E4']}[accent];
      if(pal){document.documentElement.style.setProperty('--c-accent',pal[0]);document.documentElement.style.setProperty('--c-accent-dark',pal[1]);document.documentElement.style.setProperty('--c-accent-soft',pal[2]);}}
    var cv=document.getElementById('cvForm'),cvTimer=null;
    if(cv){
      function persistCv(){
        if(!window.MemberData)return;
        var d=new FormData(cv);
        var saved=MemberData.saveCV({name:d.get('name')||'',email:d.get('email')||'',phone:d.get('phone')||'',city:d.get('city')||'',
          edu:d.get('edu')||'',skills:d.get('skills')||'',summary:d.get('summary')||''});
        var st=document.getElementById('cvSavedAt');
        if(st&&saved&&saved.updatedAt)st.textContent='✓ Son kaydetme: '+new Date(saved.updatedAt).toLocaleString('tr-TR');
      }
      cv.addEventListener('input',function(){cvPreviewUpdate(cv);clearTimeout(cvTimer);cvTimer=setTimeout(persistCv,500);});
      cv.addEventListener('submit',function(e){e.preventDefault();clearTimeout(cvTimer);cvPreviewUpdate(cv);persistCv();
        var s=S.get()||{},d=new FormData(cv);s.name=d.get('name')||s.name;S.set(s);
        document.querySelectorAll('[data-user-name]').forEach(function(n){if(n.tagName!=='INPUT')n.textContent=s.name;});
        var st=document.getElementById('cvSavedAt');
        if(st)st.textContent='✓ Bilgiler güncellendi · üye verilerine yansıdı';
        window.AK && window.AK.toast && window.AK.toast('Bilgiler güncellendi; demo hesabındaki üye verilerinde görebilirsin.','success');
      });
    }
    var pr=document.getElementById('cvPrint');if(pr)pr.addEventListener('click',function(){window.print();});
    document.querySelectorAll('[data-switch-account]').forEach(function(b){b.addEventListener('click',function(){
      var email=b.getAttribute('data-switch-account');
      var acc=(window.MemberData?MemberData.identities():[]).filter(function(x){return x.email===email;})[0];
      if(!acc||!S)return;
      var old=S.get()||{};
      S.set({email:acc.email,name:acc.name||old.name||acc.email.split('@')[0],demo:!!acc.demo,
        provider:acc.provider||old.provider||'',registeredAt:acc.registeredAt||old.registeredAt||new Date().toISOString()});
      document.querySelectorAll('[data-user-name]').forEach(function(n){if(n.tagName!=='INPUT')n.textContent=acc.name||acc.email;});
      document.querySelectorAll('[data-user-email]').forEach(function(n){n.textContent=acc.email;});
      var ini=(acc.name||acc.email||'AK').split(' ').map(function(x){return x[0];}).slice(0,2).join('').toLocaleUpperCase('tr-TR');
      document.querySelectorAll('[data-user-initials]').forEach(function(n){n.textContent=ini;});
      render();
      window.AK && window.AK.toast && window.AK.toast(acc.name||acc.email+' hesabına geçildi.','success');
    });});
    var pf=document.getElementById('profileForm');if(pf)pf.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(pf),s=S.get()||{};
      s.name=d.get('name')||s.name;S.set(s);
      if(window.MemberData)MemberData.saveProfile({name:d.get('name')||'',phone:d.get('phone')||'',city:d.get('city')||'',interest:d.get('interest')||'',bio:d.get('bio')||''});
      document.querySelectorAll('[data-user-name]').forEach(function(n){if(n.tagName!=='INPUT')n.textContent=s.name;});
      document.getElementById('profileMsg').textContent='✓ Değişiklikler kaydedildi ve üye verilerine yansıdı.';});
    initCityPickers();
    document.querySelectorAll('[data-start-exam]').forEach(function(b){b.addEventListener('click',function(){startExam(+b.getAttribute('data-start-exam'));});});
    document.querySelectorAll('[data-note]').forEach(function(b){b.addEventListener('click',function(){var a=SLS.get('akk_notifications_v1',[]),i=+b.getAttribute('data-note');if(a[i]){a[i].is_read=true;SLS.set('akk_notifications_v1',a);render();}});});
    document.querySelectorAll('[data-cmp]').forEach(function(b){b.addEventListener('click',function(){if(window.TestRetry){var k=b.getAttribute('data-cmp');var t={career:'Kariyer Testi',personality:'Kişilik Testi',interview:'Mülakat'}[k];TestRetry.compare(k,t+' — Deneme Karşılaştırması');}});});
    document.querySelectorAll('[data-member-test]').forEach(function(b){b.addEventListener('click',function(){openMemberFullscreen(b.getAttribute('data-member-test'),b.getAttribute('data-email'));});});
    document.querySelectorAll('[data-cert]').forEach(function(b){b.addEventListener('click',function(){
      var code=b.getAttribute('data-cert'),c=SLS.get('akk_certificates_v1',[]).filter(function(x){return x.code===code;})[0];if(!c)return;
      var u=window.URL||window.webkitURL,blob=new Blob(['<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sertifika</title></head><body><h1>Akıllı Kariyer — Başarı Sertifikası</h1><h2>'+c.exam+'</h2><p>Sertifika kodu: '+c.code+'</p><p>Tarih: '+c.date+'</p></body></html>'],{type:'text/html'});
      var a=document.createElement('a');a.href=u.createObjectURL(blob);a.download='sertifika-'+code+'.html';a.click();u.revokeObjectURL(a.href);
    });});
    initAdvancedSettings();
    var mod=window.AKKPages&&window.AKKPages[page];
    if(mod&&typeof mod.bind==='function')mod.bind();
  }

  /* Gelişmiş ayarlar — Supabase user_preferences (kullanıcı + site bazlı). */
  function initAdvancedSettings(){
    if(page!=='settings')return;
    var f=document.getElementById('advPrefsForm');if(!f)return;
    var D=window.AKKData,msg=document.getElementById('advPrefsMsg');
    function say(t){if(msg)msg.textContent=t;}
    if(!D||!D.uid()){say('Bu ayarlar için giriş yapmalısın.');return;}
    var row=null;
    function fill(){
      if(!row)return;
      f.querySelector('[name=profile_privacy]').value=row.profile_privacy||'private';
      f.querySelector('[name=portfolio_visibility]').value=row.portfolio_visibility||'private';
      var n=row.email_notifications||{};
      f.querySelector('[name=mailTips]').checked=!!n.tips;
      f.querySelector('[name=career]').checked=!!n.career;
      f.querySelector('[name=support]').checked=n.support!==false;
      f.querySelector('[name=share_data_with_ai]').checked=!!row.share_data_with_ai;
    }
    D.list('user_preferences',D.ownFilter('select=*')).then(function(a){row=a[0]||null;fill();}).catch(function(){say('Tercihler yüklenemedi.');});
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var d=new FormData(f),data={
        profile_privacy:d.get('profile_privacy'),portfolio_visibility:d.get('portfolio_visibility'),
        email_notifications:{tips:d.has('mailTips'),career:d.has('career'),support:d.has('support')},
        share_data_with_ai:d.has('share_data_with_ai')
      };
      say('Kaydediliyor…');
      var req=row?D.update('user_preferences',D.ownFilter(),data):D.create('user_preferences',D.ownRow(data));
      req.then(function(r){row=r||row;say('✓ Tercihler kaydedildi.');
        if(window.AKKUI)AKKUI.toast('Tercihler kaydedildi.','success');}).catch(function(err){say('Kaydetme hatası: '+err.message);});
    });
    var dr=document.getElementById('deleteRequest');
    if(dr)dr.addEventListener('click',function(){
      function send(){var no='AK-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
        D.create('support_tickets',D.ownRow({ticket_no:no,subject:'Hesap silme talebi',category:'Hesap',
          description:'Kullanıcı kendi hesabının ve ilgili verilerinin silinmesini talep ediyor.',status:'open'}))
          .then(function(t){return D.create('support_messages',{ticket_id:t.id,user_id:D.uid(),sender:'user',body:'Hesabımın ve verilerimin silinmesini talep ediyorum.'});})
          .then(function(){say('✓ Silme talebin oluşturuldu; destek sayfasından takip edebilirsin.');if(window.AKKUI)AKKUI.toast('Talebin oluşturuldu.','success');})
          .catch(function(err){say('Talep oluşturulamadı: '+err.message);});}
      if(window.AKKUI&&AKKUI.confirm)AKKUI.confirm('Hesap silme talebi oluşturulsun mu?').then(function(ok){if(ok)send();});else if(window.confirm('Hesap silme talebi oluşturulsun mu?'))send();
    });
    var so=document.getElementById('signOutAll');
    if(so)so.addEventListener('click',function(){
      if(window.AKKUI&&AKKUI.confirm)AKKUI.confirm('Tüm oturumlar kapatılsın mı?').then(function(ok){if(ok&&S)S.clear();});
      else if(window.confirm('Tüm oturumlar kapatılsın mı?')&&S)S.clear();
    });
  }

  function fileFor(key){for(var f in PAGE_BY_PATH)if(PAGE_BY_PATH[f]===key)return f;return 'index.html';}
  function animatePage(){var m=document.querySelector('.panel-main');if(!m)return;m.classList.remove('page-in');void m.offsetWidth;m.classList.add('page-in');}
  /* Yeni modül sayfalarının betikleri yalnızca kendi sayfalarında yüklenir.
     SPA geçişinde modül yüklü değilse tam sayfa gezinmesi yapılır; aksi halde
     içerik istenmeden ana panele düşer (ör. rapor sayfasına menüden tıklanınca). */
  var MODULE_PAGES={portfolio:1,learning:1,jobs:1,calendar:1,achievements:1,advisor:1,report:1,support:1,admin:1,'company-profile':1,'my-listings':1,applications:1};
  /* İş yeri hesabında öğrenci sayfaları ne menüde ne gezinmede görünür. */
  var EMPLOYER_BLOCK={tests:1,results:1,recommendations:1,explore:1,favorites:1,activities:1,roadmap:1,
    'skill-gap':1,'cv-builder':1,'interview-sim':1,'personality-test':1,portfolio:1,learning:1,
    achievements:1,report:1,exams:1,certificates:1,skills:1,leaderboard:1,'test-compare':1,'member-data':1};
  function navigate(target,push){
    var file=fileFor(target);
    if(!PAGE_BY_PATH[file])return;
    if(window.AKK_ACCOUNT_TYPE==='employer'&&EMPLOYER_BLOCK[target]){
      if(window.AKKUI&&AKKUI.toast)AKKUI.toast('Bu sayfa iş yeri hesabında bulunmuyor; İlanlarım açılıyor.', 'error');
      target='my-listings';file=fileFor(target);
    }
    if(MODULE_PAGES[target]&&!(window.AKKPages&&window.AKKPages[target])){window.location.href='/dashboard/'+file;return;}
    page=target;document.body.setAttribute('data-dashboard',target);
    if(push)history.pushState({page:target},'','/dashboard/'+file);
    var t=TITLES[target]||TITLES.index;document.title=t[0]+' — Akıllı Kariyer';
    render();
    document.querySelectorAll('[data-nav].is-active').forEach(function(a){a.classList.remove('is-active');});
    var a=document.querySelector('[data-nav="'+target+'"]');if(a)a.classList.add('is-active');
    var l=document.getElementById('panel-layout');if(l)l.classList.remove('nav-open');
    animatePage();window.scrollTo({top:0,behavior:'smooth'});
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-nav]');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    var k=a.getAttribute('data-nav');if(!PAGE_BY_PATH[fileFor(k)])return;e.preventDefault();navigate(k,true);});
  window.addEventListener('popstate',function(){var f=location.pathname.split('/').pop()||'index.html';navigate(PAGE_BY_PATH[f]||'index',false);});

  applySidebarGlass();
  if(careers.length){render();animatePage();}
  else fetch('/assets/data/careers.json').then(function(r){return r.json();}).then(function(d){careers=d;render();animatePage();}).catch(function(){render();animatePage();});
})();

/* Premium panel: specular sheen that follows the pointer over glass surfaces */
(function(){
  var last=0;
  document.addEventListener('pointermove',function(e){
    var now=Date.now();
    if(now-last<40)return;
    last=now;
    document.body.style.setProperty('--gx',e.clientX+'px');
    document.body.style.setProperty('--gy',e.clientY+'px');
    var el=e.target&&e.target.closest?e.target.closest('.panel-card,.ov-stat,.sg-card'):null;
    if(!el)return;
    var r=el.getBoundingClientRect();
    if(!r.width||!r.height)return;
    el.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
    el.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
  },{passive:true});
})();

/* Ambient collage: mini photos, brand marks and icons drifting behind panel pages */
(function(){
  if(!document.body||!document.body.hasAttribute('data-dashboard'))return;
  if(document.querySelector('.px-float-layer'))return;
  var photos=[
    '/assets/img/careers/yazilim-muhendisi.jpg',
    '/assets/img/careers/veri-bilimci.jpg',
    '/assets/img/careers/mimar.jpg',
    '/assets/img/careers/hemsire.jpg',
    '/assets/img/careers/ogretmen.jpg',
    '/assets/img/careers/siber-guvenlik-uzmani.jpg',
    '/assets/img/careers/makine-muhendisi.jpg',
    '/assets/img/careers/icerik-editoru.jpg'
  ];
  var icons=[
    '<svg viewBox="0 0 24 24"><path d="M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="m8 17-5-5 5-5M16 7l5 5-5 5"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M3 3v18h18M7 16l4-5 3 3 5-7"/></svg>'
  ];
  var layer=document.createElement('div');
  layer.className='px-float-layer';
  layer.setAttribute('aria-hidden','true');
  for(var i=0;i<16;i++){
    var el=document.createElement('span');
    var isPhoto=i%2===0&&i%7!==0;
    el.className='px-float'+(isPhoto?' photo':'');
    if(isPhoto)el.style.backgroundImage='url("'+photos[(i/2)%photos.length]+'")';
    else if(i%7===0){el.className+=' brand';el.textContent='\u2726';}
    else el.innerHTML=icons[i%icons.length];
    el.style.left=(30+((i*37+11)%69))+'%';
    el.style.top=((i*53+7)%90)+'%';
    el.style.setProperty('--sz',(10+(i%4)*4)+'px');
    el.style.setProperty('--dur',(54+(i%6)*7)+'s');
    el.style.setProperty('--del',(-(i*5))+'s');
    el.style.setProperty('--dx',(((i%3)-1)*34)+'px');
    el.style.setProperty('--dy',(((i%4)-1.5)*24)+'px');
    layer.appendChild(el);
  }
  (document.querySelector('.panel-layout')||document.body).appendChild(layer);
})();
