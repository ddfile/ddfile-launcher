import { connectionCopy, connectionSummaryCopy, kogCopy, labels, translateStatus } from './launcher-copy.js';
import {mountLive} from './live-flow.js';
import {accountCopy} from './ai-tee-account-copy.mjs';

const address = document.querySelector('#address');
const password = document.querySelector('#password');
const kogCode = document.querySelector('#kog-code');
const connect = document.querySelector('#connect');
const disconnect = document.querySelector('#disconnect');
const guestDialog=document.querySelector('#guest-dialog');
const guestButton=document.querySelector('#edit-guests');
const guestName=document.querySelector('#guest-name');
const guestList=document.querySelector('#guest-list');
const guestAdd=document.querySelector('#guest-add');
const guestApply=document.querySelector('#guest-apply');
const guestClose=document.querySelector('#guest-close');
const guestStatus=document.querySelector('#guest-status');
const greetOnJoin=document.querySelector('#greet-on-join');
let savedGuestList=[],guestDraft=[],guestBusy=false,guestError='',settingsReady=false;
const nickname = document.querySelector('#nickname');
const code = document.querySelector('#code');
const status = document.querySelector('#status');
const follow = document.querySelector('#follow');
const chooseLog = document.querySelector('#choose-log');
const followText = document.querySelector('#follow-text');
let logPath = '';
const followLabels = {
  en: ['Follow me', 'Browse…', 'Set up the game log'],
  ru: ['Следовать за мной', 'Обзор…', 'Настройка журнала игры'],
  de: ['Mir folgen', 'Durchsuchen…', 'Spielprotokoll einrichten'],
  zh: ['跟随我', '浏览…', '设置游戏日志'],
};
const followGuide = {
  en: ['To create the log, enter this in DDNet’s F1 console.', 'Restart DDNet. For a different log folder, use Browse.'],
  ru: ['Чтобы создать журнал, введи команду в консоли F1 в DDNet.', 'Перезапусти DDNet. Если журнал в другой папке, нажми «Обзор».'],
  de: ['Gib diesen Befehl in der F1-Konsole von DDNet ein.', 'Starte DDNet neu. Für einen anderen Ordner nutze „Durchsuchen“.'],
  zh: ['在 DDNet 中按 F1，输入以下命令。', '重启 DDNet。日志在其他目录时，点“浏览”。'],
};
const followSettings = document.querySelector('#follow-settings');
const optionalAddress = document.querySelector('#address-optional');
function renderFollowMode() {
  followSettings.hidden = !follow.checked;
  optionalAddress.hidden = !follow.checked;
  address.required = !follow.checked;
  nickname.required = follow.checked;
  address.placeholder = follow.checked ? {
    en: 'From the DDNet log', ru: 'Из журнала DDNet',
    de: 'Aus dem DDNet-Log', zh: '从 DDNet 日志自动读取',
  }[locale] : 'hostname:8303';
}
follow.addEventListener('change', () => {
  renderFollowMode();
});
chooseLog.addEventListener('click', async () => {
  const path = await window.tee.chooseDdnetLog();
  if (path) { logPath = path; follow.checked = true; renderText(); }
});
const diagnostic = document.querySelector('#copy-diagnostic');
let diagnosticState = 0;
const diagnosticLabels = {
  en: ['Copy diagnostics', 'Diagnostics copied', 'Could not copy diagnostics'],
  ru: ['Скопировать диагностику', 'Диагностика скопирована', 'Не удалось скопировать диагностику'],
  de: ['Diagnose kopieren', 'Diagnose kopiert', 'Diagnose konnte nicht kopiert werden'],
  zh: ['复制诊断信息', '诊断信息已复制', '无法复制诊断信息'],
};
const language = document.querySelector('#language');
const updates = document.querySelector('#updates');
const updateStatus = document.querySelector('#update-status');
const checkConnection = document.querySelector('#check-connection');
const connectionDialog = document.querySelector('#connection-check');
const connectionMessage = document.querySelector('#connection-message');
const connectionResults = document.querySelector('#connection-results');
const connectionFields = [...document.querySelectorAll('[data-health-field]')];
const passed = new Set(['addressReady', 'logReady', 'connected', 'accessValid', 'renewalSucceeded', 'replyReady']);
const failed = new Set(['invalidAddress', 'missingLog', 'missingNickname', 'malformedCode', 'accessDenied', 'sessionExpired', 'renewalDelayed', 'replyUnavailable']);
let locale = 'en';
try { locale = localStorage.getItem('ai-tee-language') || 'en'; } catch {}
if (!Object.hasOwn(labels,locale)) locale = 'en';
const tabAi = document.querySelector('#tab-ai');
const tabLive = document.querySelector('#tab-live');
let activeWorkspace = 'ai';
function selectWorkspace(next, focus = false) {
  activeWorkspace = next;
  for (const [name, tab] of [['ai', tabAi], ['live', tabLive]]) {
    const visible = name === next;
    tab.setAttribute('aria-selected', String(visible));
    tab.tabIndex = visible ? 0 : -1;
    document.querySelector('#workspace-' + name).hidden = !visible;
    if (visible && focus) tab.focus();
  }
}
for (const [name, tab] of [['ai', tabAi], ['live', tabLive]]) {
  tab.addEventListener('click', () => selectWorkspace(name));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    selectWorkspace(event.key === 'Home' ? 'ai' : event.key === 'End' ? 'live' : activeWorkspace === 'ai' ? 'live' : 'ai', true);
  });
}
let message = { key: 'ready' };
let updateMessage = '';
let available = null;
let version = '';
let accountState={state:'signed_out',account:null},activeConnection=false,activeAiChat;
const renderLive = mountLive({ language: () => locale, account: () => accountState });
const login=document.querySelector('#account-login'),logout=document.querySelector('#account-logout'),refreshAccount=document.querySelector('#account-refresh'),aiChat=document.querySelector('#ai-chat');
const manualAccess = document.querySelector('#manual-access');
const accountStatus = document.querySelector('#account-status');
const aiMode = document.querySelector('.ai-mode');
const aiHint = document.querySelector('#ai-mode-hint');
const accountLabels = {
  en: { cancel:'Cancel sign-in', options:'Connection settings', kog:'KoG login code', kogPlaceholder:'Code or /login …', kogHint:'Paste the code from kog.tw, including /login if copied.' },
  ru: { cancel:'Отменить вход', options:'Настройки подключения', kog:'Код входа KoG', kogPlaceholder:'Код или /login …', kogHint:'Вставь код с kog.tw. Можно вместе с /login.' },
  de: { cancel:'Anmeldung abbrechen', options:'Verbindungseinstellungen', kog:'KoG-Anmeldecode', kogPlaceholder:'Code oder /login …', kogHint:'Füge den Code von kog.tw ein, auch mit /login.' },
  zh: { cancel:'取消登录', options:'连接设置', kog:'KoG 登录码', kogPlaceholder:'登录码或 /login …', kogHint:'粘贴 kog.tw 的登录码，可以包含 /login。' },
};
const guestLabels={
  en:{title:'AI chat guests',note:'Exact in-game names. Saved on this PC for your DDFile account.',manual:'Exact in-game names for this launcher session.',name:'In-game nickname',add:'Add',remove:'Remove',close:'Cancel',apply:'Apply',failed:'Could not update guests. Try again.',invalid:'Enter a valid nickname.',greeting:'Greet players when they join'},
  ru:{title:'Гости ИИ-чата',note:'Точные игровые ники. Список сохранится на этом ПК для твоего аккаунта DDFile.',manual:'Точные игровые ники на время работы лаунчера.',name:'Игровой ник',add:'Добавить',remove:'Удалить',close:'Отмена',apply:'Применить',failed:'Не удалось обновить гостей. Попробуй ещё раз.',invalid:'Укажи корректный ник.',greeting:'Приветствовать игроков при входе'},
  de:{title:'KI-Chat-Gäste',note:'Exakte Spielernamen. Die Liste bleibt auf diesem PC für dein DDFile-Konto gespeichert.',manual:'Exakte Spielernamen für diese Launcher-Sitzung.',name:'Spielername',add:'Hinzufügen',remove:'Entfernen',close:'Abbrechen',apply:'Übernehmen',failed:'Gäste konnten nicht aktualisiert werden.',invalid:'Gib einen gültigen Namen ein.',greeting:'Spieler beim Beitritt begrüßen'},
  zh:{title:'AI 聊天访客',note:'请输入准确的游戏昵称。名单会按 DDFile 账号保存在此电脑。',manual:'请输入准确的游戏昵称，名单在本次启动器会话内有效。',name:'游戏昵称',add:'添加',remove:'移除',close:'取消',apply:'应用',failed:'无法更新访客，请重试。',invalid:'请输入有效昵称。',greeting:'玩家加入时打招呼'},
};
function renderGameSettings(){
  const c=guestLabels[locale];
  guestButton.textContent=c.title+' · '+savedGuestList.length+'/8';
  guestButton.disabled=!settingsReady;
  document.querySelector('#greet-on-join-label').textContent=c.greeting;
  if(!guestDialog.open)return;
  document.querySelector('#guest-title').textContent=c.title+' · '+guestDraft.length+'/8';
  document.querySelector('#guest-note').textContent=accountState.account?c.note:c.manual;
  guestName.placeholder=c.name;guestName.setAttribute('aria-label',c.name);
  guestAdd.textContent=c.add;guestClose.textContent=c.close;guestApply.textContent=c.apply;
  guestName.disabled=guestAdd.disabled=guestBusy||guestDraft.length>=8;
  guestClose.disabled=guestBusy;
  guestApply.disabled=guestBusy||JSON.stringify(guestDraft)===JSON.stringify(savedGuestList);
  guestStatus.hidden=!guestError;guestStatus.textContent=c[guestError]||'';
  guestList.replaceChildren(...guestDraft.map((name,index)=>{
    const row=document.createElement('li'),label=document.createElement('span'),remove=document.createElement('button');
    label.textContent=label.title=name;
    remove.type='button';remove.textContent='×';remove.disabled=guestBusy;
    remove.setAttribute('aria-label',c.remove+' '+name);
    remove.addEventListener('click',()=>{guestDraft.splice(index,1);guestError='';renderGameSettings();guestName.focus();});
    row.append(label,remove);return row;
  }));
}
async function refreshGameSettings(){
  const id=accountState.account?.id;
  settingsReady=false;
  renderGameSettings();
  const settings=await window.tee.gameSettings().catch(()=>null);
  if(!settings||accountState.account?.id!==id)return;
  greetOnJoin.checked=settings.greetOnJoin;
  savedGuestList=settings.guests;
  settingsReady=true;
  renderGameSettings();
}
guestButton.addEventListener('click',()=>{
  guestDraft=[...savedGuestList];guestError='';guestName.value='';guestDialog.showModal();renderGameSettings();
});
guestClose.addEventListener('click',()=>guestDialog.close());
guestDialog.addEventListener('cancel',event=>{if(guestBusy)event.preventDefault();});
document.querySelector('#guest-add-form').addEventListener('submit',event=>{
  event.preventDefault();
  const name=guestName.value.trim();
  if(guestBusy||!name||guestDraft.length>=8)return;
  if(/[\p{Cc}\p{Cf}]/u.test(name)){guestError='invalid';renderGameSettings();return;}
  if(!guestDraft.includes(name))guestDraft.push(name);
  guestName.value='';guestError='';renderGameSettings();
});
guestApply.addEventListener('click',async()=>{
  const accountId=accountState.account?.id;
  guestBusy=true;guestError='';renderGameSettings();
  const guests=await window.tee.setGuests(guestDraft).catch(()=>null);
  guestBusy=false;
  if(accountState.account?.id!==accountId)return;
  if(guests){savedGuestList=guests;guestDialog.close();}else guestError='failed';
  renderGameSettings();
});
greetOnJoin.addEventListener('change',async()=>{
  const enabled=greetOnJoin.checked;
  greetOnJoin.disabled=true;
  if(!await window.tee.setGreetings(enabled).catch(()=>false))greetOnJoin.checked=!enabled;
  greetOnJoin.disabled=false;
});
function renderAccount(){
  const c=accountCopy[locale],a=accountState.account,pending=accountState.state==='pending';
  login.textContent=c.login;logout.textContent=pending?accountLabels[locale].cancel:c.logout;refreshAccount.textContent=c.refresh;
  login.hidden=Boolean(a)||pending;login.disabled=activeConnection;logout.hidden=!a&&!pending;refreshAccount.hidden=!a;refreshAccount.disabled=activeConnection;
  const error=accountState.error;
  const mode=activeConnection&&typeof activeAiChat==='boolean'?activeAiChat:a?.aiChat;
  accountStatus.hidden=!pending&&!error&&!a;
  accountStatus.textContent=pending?c.pending+' · '+accountState.challenge:error?(error==='secure_storage_unavailable'?c.storage:error==='login_timeout'?c.timeout:c.unavailable):a?a.name+' · '+(!a.verified?c.verification:mode?c.chat+' · '+a.dailyLimit+' '+c.unit:c.commands):'';
  aiMode.hidden=!a?.verified;
  aiHint.hidden=!a?.verified||Boolean(a.aiChat);
  aiMode.title=c.hint;
  aiChat.disabled=activeConnection||!a?.verified;document.querySelector('#ai-mode-label').textContent=c.mode;aiHint.textContent=c.waitingGrant;
  manualAccess.hidden=Boolean(a)||pending;
  if(manualAccess.hidden){manualAccess.open=false;code.value='';}
  connect.disabled=activeConnection||pending;
  document.querySelector('#manual-access-label').textContent=c.manual;
  code.required=false;nickname.required=Boolean(a)||follow.checked;
  renderLive();
}
let checkState = '';
let connectionHealth;
const copy = key => labels[locale][key];

function renderConnection() {
  const text = connectionCopy[locale];
  checkConnection.textContent = document.querySelector('#connection-title').textContent = text.check;
  document.querySelector('#close-connection').textContent = text.close;
  document.querySelector('#connection-note').textContent = text.disclaimer;
  connectionMessage.textContent = text[checkState] || '';
  connectionMessage.hidden = !checkState;
  connectionResults.hidden = !connectionHealth;
  for (const el of document.querySelectorAll('[data-health-copy]')) el.textContent = text[el.dataset.healthCopy];
  for (const el of connectionFields) {
    const status = connectionHealth?.[el.dataset.healthField];
    el.textContent = text[status] || '';
    el.dataset.tone = passed.has(status) ? 'pass' : failed.has(status) ? 'fail' : 'neutral';
  }
}

function renderText() {
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale;
  language.value = locale;
  renderFollowMode();
  followText.textContent = followLabels[locale][0];
  chooseLog.textContent = followLabels[locale][1];
  document.querySelector('#follow-guide-label').textContent = followLabels[locale][2];
  const file = document.querySelector('#log-file');
  file.textContent = logPath || '%APPDATA%\\DDNet\\ai-tee-ddnet.log';
  file.title = file.textContent;
  document.querySelector('#follow-help').textContent = followGuide[locale][0];
  document.querySelector('#follow-restart').textContent = followGuide[locale][1];
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = copy(node.dataset.copy);
  nickname.placeholder = copy('nicknameHint');
  renderGameSettings();
  const kog = kogCopy[locale];
  document.querySelector('#connection-options-label').textContent = accountLabels[locale].options;
  document.querySelector('#kog-code-label').textContent = accountLabels[locale].kog;
  kogCode.placeholder = accountLabels[locale].kogPlaceholder;
  kogCode.title = accountLabels[locale].kogHint;
  const detail = message.key ? copy(message.key) : translateStatus(message.text, locale);
  const summary = connectionSummaryCopy[locale];
  if (message.summary && Object.hasOwn(summary, message.summary)) {
    const service = document.createElement('span');
    service.dataset.service = message.summary;
    service.textContent = summary[message.summary];
    status.replaceChildren((message.kog ? kog.ready : summary.game) + ' · ', service);
    status.title = detail;
  } else {
    status.textContent = detail;
    status.removeAttribute('title');
  }
  diagnostic.textContent = diagnosticLabels[locale][diagnosticState];
  updates.textContent = available ? copy('download') + ' ' + available : copy('check');
  updateStatus.textContent = updateMessage ? copy(updateMessage) : version ? 'v' + version : '';
  renderConnection();
  renderAccount();
}
language.addEventListener('change', () => {
  locale = language.value;
  try { localStorage.setItem('ai-tee-language',locale); } catch {}
  void window.tee.setLanguage(locale);
  renderText();
});
updates.addEventListener('click', async () => {
  updates.disabled = true;
  try {
    if (available) {
      updateMessage = 'downloading';
      renderText();
      await window.tee.downloadUpdate();
    } else {
      updateMessage = 'checking';
      renderText();
      available = await window.tee.checkUpdate();
      updateMessage = available ? '' : 'latest';
    }
  } catch {
    updateMessage = 'failed';
  } finally {
    updates.disabled = false;
    renderText();
  }
});
checkConnection.addEventListener('click', async () => {
  checkConnection.disabled = true;
  connectionHealth = null;
  checkState = 'pending';
  renderConnection();
  connectionDialog.showModal();
  try {
    connectionHealth = await window.tee.checkConnection(address.value, code.value, nickname.value, follow.checked);
    checkState = connectionHealth ? '' : 'failed';
  } catch {
    checkState = 'failed';
  } finally {
    checkConnection.disabled = false;
    renderConnection();
  }
});
void window.tee.version().then(value => { version = value; renderText(); });
window.tee.onAccount(value=>{const changed=value.account?.id!==accountState.account?.id;accountState=value;if(changed){aiChat.checked=Boolean(value.account?.verified);if(guestDialog.open)guestDialog.close();void refreshGameSettings();}renderAccount();});
void window.tee.account().then(value=>{accountState=value;aiChat.checked=Boolean(value.account?.verified);void refreshGameSettings();renderAccount();});
login.addEventListener('click',()=>void window.tee.signIn(locale).catch(()=>{}));
logout.addEventListener('click',()=>void window.tee.signOut().catch(()=>{}));
refreshAccount.addEventListener('click',()=>void window.tee.refreshAccount().catch(()=>{}));
renderText();
void window.tee.setLanguage(locale);
const mainContent=document.querySelector('main');
const fitMain=()=>void window.tee.fitContent(Math.ceil(mainContent.getBoundingClientRect().height),window.innerHeight).catch(()=>{});
window.addEventListener('resize',fitMain);
new ResizeObserver(fitMain).observe(mainContent,{box:'border-box'});
fitMain();
function setStatus(next) { message = next; renderText(); }
diagnostic.addEventListener('click', async () => {
  diagnosticState = await window.tee.copyDiagnostic().catch(() => false) ? 1 : 2;
  renderText();
});
window.tee.onStatus(({state,message,summary,kog,diagnostic: available,following,aiChat:sessionAi}) => {
  diagnostic.hidden = !available;
  diagnosticState = 0;
  const active = state === 'connecting' || state === 'online' || state === 'waiting';
  tabAi.dataset.running = String(state === 'online' || state === 'waiting');
  activeConnection=active||state==='stopping';
  activeAiChat=sessionAi;
  setStatus({text:message,summary,kog});
  status.dataset.state = state;
  address.disabled = password.disabled = kogCode.disabled = code.disabled = nickname.disabled = connect.disabled = active || state === 'stopping';
  follow.disabled = chooseLog.disabled = active || following || state === 'stopping';
  disconnect.disabled = !active && !following;
  disconnect.hidden = !activeConnection && !following;
  connect.hidden = !disconnect.hidden;
  renderAccount();
});
document.querySelector('#game-connection').addEventListener('submit', event => {
  event.preventDefault();
  if (activeConnection || accountState.state === 'pending') return;
  const secret = password.value;
  password.value = '';
  const access = code.value.trim();
  if (!accountState.account&&!/^[\w.-]{1,700}$/.test(access)) {
    if (manualAccess.open) { setStatus({key:'badCode'}); code.focus(); }
    else login.focus();
    return;
  }
  code.value = '';
  const kogLogin = kogCode.value.trim();
  kogCode.value = '';
  void window.tee.connect(address.value,secret,access,nickname.value.trim(),follow.checked,locale,accountState.account?aiChat.checked:undefined,kogLogin);
});
disconnect.addEventListener('click', () => void window.tee.disconnect());

document.querySelector('#open-code').addEventListener('click', () => void window.tee.openCode());
