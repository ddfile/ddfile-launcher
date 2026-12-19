// Shared by the website and Discord. Prefer sentence evidence over UI locale.
// Technical terms, commands and player nicknames alone retain the previous language.
const SUPPORTED=['ru','en','de','zh'];
const EN_STRONG=new Set('how what who why when where which send give tell explain please show hello hi hey thanks'.split(' '));
const EN_WEAK=new Set('i me my mine you your is are was were do does did have has had can could would should want need much many time spent playing played created made get take on in for with from and more yes no'.split(' '));
const DE_STRONG=new Set('wie wer warum wann wo welche welcher welches bitte zeige nenne gib schick erkläre bedeutet danke hallo'.split(' '));
const DE_WEAK=new Set('ist sind kann kannst können ich mein meine meinen meiner mir mich du dein deine haben habe hat auf mit für ein eine einen der die das und mehr ja nein erstellt gegründet gespielt spielzeit karte karten spieler von neueste neuesten jüngste meiste rekorde teamrekorde abschlüsse durchschnittszeit meistgespielte meistgespielten'.split(' '));
const RU_STRONG=new Set('как что кто почему когда где какой какая какие сколько скинь дай покажи объясни подскажи назови расскажи карты привет спасибо'.split(' '));
const RU_WEAK=new Set('я мне меня мой моя мои моё у на в а и по за для это или есть хочу нужен нужно можешь значит такой такая автора игрок игрока'.split(' '));
const TECH=new Set('ddnet ddfile ddstats ddrank solo race novice moderate brutal insane dummy oldschool r1 pb rank team points playtime bind binds triple rocket jump deepfly grenade hook hammer laser fng'.split(' '));
export function detectAskLanguage(text,locale='en',explicit='') {
 if(SUPPORTED.includes(explicit))return explicit;
 const fallback=SUPPORTED.find(lang=>String(locale).toLowerCase().startsWith(lang)) || 'en';
 const q=String(text || '').normalize('NFKC').replace(/```[\s\S]*?```/g,' ').replace(/`[^`]*`/g,' ').replace(/https?:\/\/\S+|<[@#][^>]+>/g,' ').toLowerCase();
 const words=q.match(/[\p{L}]+/gu) || [];
 if(words.length===1 && ['was','die','so'].includes(words[0]))return fallback;
 const unique=[...new Set(words)],score={en:0,de:0,ru:0,zh:0};
 for(const w of unique){score.en+=EN_STRONG.has(w)?4:EN_WEAK.has(w)?1:0;score.de+=DE_STRONG.has(w)?4:DE_WEAK.has(w)?2:0;score.ru+=RU_STRONG.has(w)?4:RU_WEAK.has(w)?1:0;}
 const cyrillic=unique.filter(w=>/[а-яё]/u.test(w)),han=(q.match(/[\u3400-\u9fff]/gu)||[]).length;
 if(score.ru)score.ru+=cyrillic.length*.2;
 // A Cyrillic/Chinese nickname inside an English or German sentence is not its language.
 if(!score.en && !score.de && !score.ru && cyrillic.length)score.ru=2;
 const chineseMarkers=q.match(/如何|什么|怎么|多少|为什么|我的|请|能否|哪个|哪里|多久|是谁|是否|谢谢/gu) || [];
 if(chineseMarkers.length)score.zh=chineseMarkers.length*4+Math.min(han,20)*.2;
 else if(han && Math.max(score.en,score.de,score.ru)<2)score.zh=3;
 if(/[äöüß]/u.test(q) && !score.en && !score.ru && !score.zh)score.de+=2;
 const ranked=Object.entries(score).sort((a,b)=>b[1]-a[1]);
 if(ranked[0][1]>0 && ranked[0][1]>ranked[1][1])return ranked[0][0];
 if(ranked[0][1]>0)return score[fallback]===ranked[0][1]?fallback:ranked[0][0];
 // Short English bind requests often consist entirely of shared game vocabulary.
 // A lone technical term/nickname still keeps the conversation language.
 if(!cyrillic.length && !han && /\b(?:binds?\s+(?:triple|deepfly|rocket|hook|grenade|hammer|laser|emote)|(?:deepfly|rocket|hook|grenade|hammer|laser|emote)\s+binds?|triple\s+(?:wall\s+rocket|rocket\s+(?:wall|jump)))\b/.test(q))return 'en';
 const prose=words.filter(w=>/^[a-z]+$/.test(w) && !TECH.has(w) && w.length>1);
 return prose.length>=3?'en':fallback;
}

export function detectGameReplyLanguage(text) {
 return /^(?:moin|servus|guten (?:morgen|abend))(?:[,\s]+(?:ai tee|bot))?[\s.!?]*$/iu.test(text)
  ? 'de' : detectAskLanguage(text,'en');
}
