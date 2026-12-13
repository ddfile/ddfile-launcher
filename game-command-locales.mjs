// Exact vocabulary, shared by the site, game API and desktop launcher.
const names = {
  ru: 'ранг тимранг ранкпоинты тимпоинты статистика плейтайм финиши последние чекпоинты прогресс активность напарники клан скин цвета смотреть карта статкарты карты подбор дальше пропустить таймер секундомер небеспокоить язык ещё сброс репорт оботе команды помощь',
  de: 'rang teamrang rangpunkte teampunkte statistik spielzeit abschlüsse zuletzt zwischenzeiten fortschritt aktivität partner clan skin farben ansehen karte kartenstatistik karten auswahl weiter überspringen timer stoppuhr ruhe sprache mehr zurücksetzen melden über befehle hilfe',
  zh: '排名 团队排名 排名积分 团队积分 统计 时长 通关 最近通关 分段 进度 活跃 队友 战队 皮肤 颜色 观看 地图 地图统计 地图列表 推荐 下一页 跳过 计时器 秒表 勿扰 语言 更多 重置 反馈 关于 命令 帮助',
};
const canonical = 'rank teamrank rankpoints teampoints stats playtime finishes last cp progress activity partners clan skin colors watch map mapstats maps pick next skip timer stopwatch dnd language more reset report about cmdlist help'.split(' ');
const extra={ru:{points:'очки',top:'топ',teamtop:'тимтоп','67':'67'},de:{points:'punkte',top:'top',teamtop:'teamtop','67':'67'},zh:{points:'积分',top:'前五',teamtop:'团队前五','67':'67'}};
Object.assign(extra.ru,{top5points:'топочков',top5rankpoints:'топранкпоинтов',top5teampoints:'топтимпоинтов'});
Object.assign(extra.de,{top5points:'punkterangliste',top5rankpoints:'rangpunkterangliste',top5teampoints:'teampunkterangliste'});
Object.assign(extra.zh,{top5points:'积分前五',top5rankpoints:'排名积分前五',top5teampoints:'团队积分前五'});
for(const [lang,rows] of Object.entries({"ru": {"wiki": "вики", "bind": "бинд", "version": "версия", "news": "новости", "streams": "стримы", "developers": "разработчики", "files": "файлы", "updates": "обновления"}, "de": {"wiki": "wiki", "bind": "belegung", "version": "version", "news": "neuigkeiten", "streams": "streams", "developers": "entwickler", "files": "dateien", "updates": "änderungen"}, "zh": {"wiki": "百科", "bind": "绑定", "version": "版本", "news": "新闻", "streams": "直播", "developers": "开发者", "files": "文件", "updates": "更新记录"}}))Object.assign(extra[lang],rows);
const primary = Object.fromEntries(Object.entries(names).map(([lang, value]) => [lang, Object.fromEntries(canonical.map((name, i) => [name, value.split(' ')[i]]))]));
for(const lang of Object.keys(extra))Object.assign(primary[lang],extra[lang]);
const aliases = new Map([...canonical,'points','top','teamtop','67',"wiki","bind","version","news","streams","developers","files","updates"].map(name => [name, {name, language:''}]));
for (const [language, rows] of Object.entries(primary)) for (const [name, alias] of Object.entries(rows)) {
  if (!aliases.has(alias)) aliases.set(alias, {name, language});
}
for (const [alias,name,language] of [
  ['поинты','points','ru'],['топ5','top','ru'],['top5','top',''],['teamtop5','teamtop',''],['teamrankpoints','teampoints',''],['топкоманд','teamtop','ru'],['топтим','teamtop','ru'],['teamtopfive','teamtop',''],['pt','playtime',''],['commands','cmdlist',''],['еще','more','ru'],
  ['очкиранга','rankpoints','ru'],['очкитимранга','teampoints','ru'],['о','about','ru'],
  ['top5team','teamtop',''],['top5teamrankpoints','top5teampoints',''],
  ['abschluesse','finishes','de'],['aktivitaet','activity','de'],['ueberspringen','skip','de'],
  ['zuruecksetzen','reset','de'],['ueber','about','de'],['指令','cmdlist','zh'],
]) aliases.set(alias,{name,language});
export const localizedCommandName = (name,lang='en') => primary[lang]?.[name] || name;
export const commandAlias = value => aliases.get(String(value).normalize('NFC').toLowerCase());
export const commandNameLanguage = value => /\p{Script=Cyrillic}/u.test(value)?'ru':/\p{Script=Han}/u.test(value)?'zh':/[äöüß]/iu.test(value)?'de':'';
const vocabulary = {
  language:{en:'en english английский englisch 英语 英文',ru:'ru russian русский russisch 俄语 俄文',de:'de german немецкий deutsch 德语 德文',zh:'zh cn chinese китайский chinesisch 中文 简体中文',auto:'auto авто автоматически automatisch 自动'},
  group:{stats:'stats статистика statistik 统计',maps:'maps карты karten 地图',skins:'skins скины 皮肤',community:'community сообщество gemeinschaft 社区',tools:'tools инструменты werkzeuge 工具',chat:'chat общение 聊天'},
  action:{start:'start старт запустить starten 启动 开始',stop:'stop стоп остановить stoppen 停止',status:'status статус состояние 状态',cancel:'cancel отмена отменить abbrechen 取消',on:'on вкл включить an 开启',off:'off выкл выключить aus 关闭',summary:'summary сводка zusammenfassung 摘要'},
  clan:{online:'online онлайн участники members 在线 成员',maps:'maps where карты где karten wo 地图',servers:'servers серверы server 服务器',activity:'activity активность aktivität aktivitaet 活跃'},
  pick:{unfinished:'unfinished непройденные непройденное offen 未通关',together:'together вместе gemeinsam 一起',rematch:'rematch реванш revanche 复赛'},
  board:{rank:'rank ранг rang 排名',team:'team teamrank тимранг командный teamrang 团队 团队排名'},
  source:{ddnet:'ddnet official официальный offiziell 官方',ddfile:'ddfile',ddstats:'ddstats'},
  category:{solo:'solo соло einzel 单人',race:'race рейс rennen 竞速',dummy:'dummy дамми 双控',novice:'novice новичок новички anfänger anfaenger 新手',moderate:'moderate умеренный mittel 中等',brutal:'brutal брутал 残酷',insane:'insane инсейн безумный wahnsinnig 疯狂',oldschool:'oldschool олдскул 经典',fun:'fun фан spaß spass 趣味',event:'event событие 活动',easy:'easy лёгкий легкий leicht 简单',hard:'hard сложный schwer 困难',extreme:'extreme экстрим экстремальный extrem 极难'},
  field:{player:'player игрок ник spieler 玩家',map:'map карта karte 地图',cp:'cp кп отсечки zwischenzeiten 分段',source:'source источник quelle 来源',project:'project проект projekt 项目',category:'category категория kategorie 类别',author:'author автор autor 作者',stars:'stars звезды звёзды sterne 星级',min:'min минимум mindestens 最低',max:'max максимум höchstens hoechstens 最高',metric:'metric показатель метрика wert 指标',offset:'offset сдвиг start 偏移'},
  metric:{overview:'overview summary обзор zusammenfassung 概览',records:'records rank ranks рекорды ранг rekord rekorde rang 纪录',teamrank:'team teamrank тимранг teamrang 团队排名',finishes:'finishes финиши abschlüsse abschluesse 通关次数',finishers:'finishers финишировавшие spieler 通关人数',average:'average среднее durchschnitt 平均',first:'first первый zuerst 首次',last:'last последний zuletzt 最近',most:'most maxfinishes häufigste haeufigste 最多通关',biggest:'biggest 最大队伍',active:'active playtime активные плейтайм aktiv 时长排名',hours:'hours часы stunden 总时长',median:'median медиана 中位数',demos:'demos демо 录像'},
};
const words = Object.fromEntries(Object.entries(vocabulary).map(([kind, entries]) => [kind, new Map(Object.entries(entries).flatMap(([value, text]) => text.split(' ').map(word => [word.toLowerCase(),value])))]));
for(const [phrase,value] of [['больше всего финишей','most'],['самая большая команда','biggest'],['meiste abschlüsse','most'],['meiste abschluesse','most'],['größtes team','biggest'],['groesstes team','biggest']])words.metric.set(phrase,value);
export const commandWord = (kind,value) => words[kind]?.get(String(value).normalize('NFC').toLowerCase()) || '';
export const isSelfWord = value => /^(?:me|myself|я|меня|себя|ich|mich|我|自己)$/iu.test(value);
export const isByWord = value => /^(?:by|from|от|автор|von|autor|作者)$/iu.test(value);
export const isVsWord = value => /^(?:vs|versus|против|gegen|对比|与)$/iu.test(value);

// Local actions contain no entity names. Entity-bearing arguments are interpreted
// by each command's grammar instead of replacing words inside nicknames/maps.
export function localCommandArguments(name,args) {
  if(name==='language')return commandWord('language',args.trim()) || args;
  if(!['timer','stopwatch','dnd'].includes(name))return args;
  return args.trim().split(/\s+/u).map(word=>commandWord('action',word)||word).join(' ')
    .replace(/(^|\s)(\d+)\s*(?:мин(?:ут[аы]?)?|min(?:ute[sn]?|uten|s)?|分钟)(?=$|\s)/giu,'$1$2m')
    .replace(/(^|\s)(\d+)\s*(?:с|сек(?:унд[аы]?)?|sec(?:ond[sn]?|s)?|sek(?:unden)?|秒)(?=$|\s)/giu,'$1$2s');
}

export const commandUsage = spec => spec.usage;
