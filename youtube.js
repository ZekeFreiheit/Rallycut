(()=>{
const el=id=>document.getElementById(id)
function youtubeLink(input){
 const url=new URL(/^https?:\/\//i.test(input)?input:'https://'+input)
 const host=url.hostname.replace(/^(www|m|music)\./,'')
 const [,kind,id]=url.pathname.split('/')
 const key=host==='youtu.be'?kind:host==='youtube.com'?
  kind==='watch'?url.searchParams.get('v'):['live','shorts','embed'].includes(kind)?id:null:null
 if(!key || !/^[\w-]{11}$/.test(key)) throw Error('Enter a YouTube video link.')
 return key
}
const button=el('ytAnalyze'),status=el('ytStatus'),url=el('ytUrl')
const copy={
 en:['Upload video','Public video link','Paste a YouTube link','Analyze →','Enter a valid public YouTube link.','Importing…','Fetching video · {s}s elapsed. Analysis starts automatically.','Another import is running. Try again shortly.','Could not import. Check that the video is public and finished, or upload an MP4.','Starting analysis…','Connection lost. Restart Rallycut and try again.'],
 ja:['動画をアップロード','公開動画のリンク','YouTubeのリンクを貼り付け','解析する →','有効な公開YouTube動画のリンクを入力してください。','読み込み中…','動画を取得中 · {s}秒経過。自動で解析を開始します。','別の動画を読み込み中です。しばらくお待ちください。','配信終了済みの公開動画か確認するか、MP4を選択してください。','解析を開始しています…','接続が切れました。Rallycutを再起動してください。'],
 ko:['동영상 업로드','공개 동영상 링크','YouTube 링크 붙여넣기','분석하기 →','유효한 공개 YouTube 링크를 입력하세요.','가져오는 중…','영상 가져오는 중 · {s}초 경과. 분석이 자동으로 시작됩니다.','다른 영상을 가져오는 중입니다. 잠시 후 다시 시도하세요.','공개된 영상이며 방송이 종료되었는지 확인하거나 MP4를 선택하세요.','분석 시작 중…','연결이 끊겼습니다. Rallycut를 다시 시작하세요.'],
 'zh-CN':['上传视频','公开视频链接','粘贴 YouTube 链接','分析 →','请输入有效的 YouTube 公开视频链接。','导入中…','正在获取视频 · 已用 {s} 秒，随后自动分析。','正在导入其他视频，请稍后重试。','请确认视频公开且直播已结束，或选择 MP4。','开始分析…','连接中断，请重启 Rallycut。'],
 'zh-Hant':['上傳影片','公開影片連結','貼上 YouTube 連結','分析 →','請輸入有效的 YouTube 公開影片連結。','匯入中…','正在取得影片 · 已用 {s} 秒，隨後自動分析。','正在匯入其他影片，請稍後再試。','請確認影片公開且直播已結束，或選擇 MP4。','開始分析…','連線中斷，請重新啟動 Rallycut。']
}
const words=copy[document.documentElement.lang]||copy.en
document.querySelector('#drop h2').textContent=words[0]
document.querySelector('#drop label').setAttribute('aria-label',words[0])
document.querySelector('#yt h2 label').textContent=words[1]
url.placeholder=words[2]
button.textContent=words[3]
if(!['http://127.0.0.1:8765','http://127.0.0.1:8766'].includes(location.origin)){
 const [message,action]=({
 ja:['YouTubeの動画を取り込むには、パソコンでRallycutを起動してください。','設定手順を見る'],
 ko:['YouTube 영상을 가져오려면 컴퓨터에서 Rallycut을 실행하세요.','설치 방법 보기'],
 'zh-CN':['导入 YouTube 视频需要在电脑上运行 Rallycut。','查看安装说明'],
 'zh-Hant':['匯入 YouTube 影片需要在電腦上執行 Rallycut。','查看安裝說明']
 })[document.documentElement.lang]||['Run Rallycut on your computer to import public YouTube videos.','View setup guide']
 const guide=document.createElement('a')
 guide.href='https://github.com/ZekeFreiheit/Rallycut#import-a-public-youtube-video'
 guide.textContent=action+' ↗'
 guide.target='_blank'
 guide.rel='noopener'
 guide.style.cssText='min-height:24px;margin-left:5px'
 const note=document.createElement('small')
 note.style.cssText='grid-column:1/-1;margin-top:8px;color:var(--sub)'
 note.append(message,' ',guide)
 el('courtFoot').prepend(note)
 button.textContent=({ja:'ローカルで開く ↗',ko:'로컬 앱에서 열기 ↗','zh-CN':'在本机打开 ↗','zh-Hant':'在本機開啟 ↗'})[document.documentElement.lang]||'Open in local app ↗'
 el('yt').onsubmit=event=>{
  event.preventDefault()
  let id
  try{id=youtubeLink(url.value.trim())}catch{status.textContent=words[4];return}
  status.textContent=message
  window.open('http://127.0.0.1:8765/#youtube='+id,'_blank','noopener,noreferrer')
 }
 return
}
const quality=document.createElement('select')
quality.setAttribute('aria-label','YouTube import and export resolution')
const modes=({ja:['高速','高画質'],ko:['빠르게','고화질'],'zh-CN':['快速','高清'],'zh-Hant':['快速','高畫質']})[document.documentElement.lang]||['Fast','Sharper']
quality.add(new Option(modes[0]+' · 360–480p','fast/'))
quality.add(new Option(modes[1]+' · 720p',''))
quality.style.cssText='background:#111933;color:white;border:1px solid #ffbf62;border-radius:8px;padding:5px 8px;font-size:13px;appearance:auto'
const label=document.createElement('label')
label.style.cssText='display:flex;justify-content:center;align-items:center;gap:10px;margin:4px 0 10px;font-size:14px'
label.append('YouTube · MP4',quality)
el('courtFoot').prepend(label)
const incoming=location.hash.match(/^#youtube=([a-zA-Z0-9_-]{11})$/)
if(incoming){
 url.value='https://www.youtube.com/watch?v='+incoming[1]
 history.replaceState(null,'',location.pathname+location.search)
 button.focus()
}
el('yt').onsubmit=async event=>{
 event.preventDefault()
 let id
 try{id=youtubeLink(url.value.trim())}catch{status.textContent=words[4];return}
 if(button.disabled)return
 quality.disabled=button.disabled=url.disabled=el('pick').disabled=true
 button.textContent=words[5]
 const began=Date.now()
 let bytes=0,done=false
 async function update(){
  status.textContent=words[6].replace('{s}',Math.floor((Date.now()-began)/1000))+(bytes?' · '+(bytes/1000000).toFixed(1)+' MB':'')
  try{
   const progress=await fetch('/progress',{headers:{'X-Rallycut':'1'}})
   if(progress.ok&&!done)bytes=Number(await progress.text())
  }catch{}
 }
 update()
 const timer=setInterval(update,1000)
 try{
 const res=await fetch('/import/'+quality.value+id,{method:'POST'})
 if(!res.ok){
 status.textContent=res.status===409?words[7]:words[8]
 return
 }
 const blob=await res.blob()
 const data=new DataTransfer()
 data.items.add(new File([blob],id+'.mp4',{type:'video/mp4',lastModified:0}))
 el('file').files=data.files
 status.textContent=words[9]
 el('file').dispatchEvent(new Event('change'))
 }catch{status.textContent=words[10]}
 finally{
 done=true;clearInterval(timer)
 quality.disabled=button.disabled=url.disabled=el('pick').disabled=false
 button.textContent=words[3]
 }
}
})()

;(()=>{
const $=id=>document.getElementById('rs'+id)
const codes={Serve:['Ace','In','Error'],Receive:['3','2','1','0'],Set:['Assist','Error'],Attack:['Killed','Defended','Blocked','Error'],Block:['Solo','Assist','Touch','Error'],Dig:['Up','Error']}
const columns='Player SA SE SAtt Serve% Rec RE PassPts PassAvg Ast BHE K AE Att Hit% BS BA BE Dig PTS'.split(' ')
function score(name,events){
 const count=(a,o)=>events.filter(e=>e.action===a&&(o===undefined||e.outcome===o)).length
 const ratio=(a,b,p=false)=>b?(a/b*(p?100:1)).toFixed(p?1:2)+(p?'%':''):'—'
 const sa=count('Serve','Ace'),se=count('Serve','Error'),serves=count('Serve')
 const rec=count('Receive'),pass=events.reduce((n,e)=>n+(e.action==='Receive'?Number(e.outcome):0),0)
 const k=count('Attack','Killed'),ae=count('Attack','Error')+count('Attack','Blocked'),att=count('Attack')
 const bs=count('Block','Solo'),ba=count('Block','Assist')
 return [name,sa,se,serves,ratio(serves-se,serves,true),rec,count('Receive','0'),pass,ratio(pass,rec),count('Set','Assist'),count('Set','Error'),k,ae,att,ratio(k-ae,att,true),bs,ba,count('Block','Error'),count('Dig','Up'),k+sa+bs+ba/2]
}
const lang=document.documentElement.lang
const words=({
 ja:'自動集計|選手名を編集|選手|セット|全セット|ラリー|確認|記録|チーム|プレー|候補を確認し、選手と結果を指定してください。選手別の成績は記録したプレーから計算します。|候補|削除',
 ko:'자동 통계|선수 이름 편집|선수|세트|전체 세트|랠리|검토|기록|팀|플레이|후보를 검토하고 선수와 결과를 선택하세요. 기록한 플레이로 선수 통계를 계산합니다.|후보|삭제',
 'zh-CN':'自动统计|编辑球员姓名|球员|局|全部局|回合|查看|记录|全队|动作|请确认候选动作并选择球员和结果。球员统计按已记录的动作计算。|候选|删除',
 'zh-Hant':'自動統計|編輯球員姓名|球員|局|全部局|回合|查看|記錄|全隊|動作|請確認候選動作並選擇球員和結果。球員統計依記錄計算。|候選|刪除'
}[lang]||'Auto stats|Edit player names|Player|Set|All sets|Rallies|Review|Log action|Team|actions|Review suggested contacts. Choose a player and outcome for each action. Only logged actions count toward player stats.|suggested|Remove').split('|')
$('').querySelector('summary').firstChild.textContent=words[0]+' '
$('Roster').textContent=words[1]
$('Play').textContent='▶ '+words[6]
$('Add').textContent='+ '+words[7]
$('Note').textContent=words[10]
$('Info').textContent='Hit% = (K − AE) / Att · PTS = K + SA + BS + ½ BA'
const fill=(key,items)=>$(key).replaceChildren(...items.map((v,i)=>new Option(v,i)))
const sets=Array.from({length:5},(_,i)=>words[3]+' '+(i+1))
fill('Set',sets)
fill('Filter',[words[4],...sets])
const actions=Object.keys(codes)
fill('Action',actions)
const action=()=>actions[+$('Action').value]
function outcomes(){
 fill('Outcome',codes[action()])
 $('Outcome').selectedIndex=-1
 $('Add').disabled=true
}
$('Action').onchange=outcomes
$('Outcome').onchange=()=>{$('Add').disabled=$('Outcome').selectedIndex<0}
let names,events,key,clips=[],rows=[],fallback
const display=i=>names[i].trim()||words[2]+' '+(i+1)
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function save(){
 try{localStorage.setItem(key,JSON.stringify({names,events}))}
 catch{$('Save').textContent='Browser storage unavailable. Export CSV before leaving.'}
}
function roster(){
 const i=$('Player').selectedIndex
 fill('Player',names.map((_,j)=>(j+1)+' · '+display(j)))
 $('Player').selectedIndex=Math.max(0,i)
}
function render(){
 const f=+$('Filter').value
 const list=events.filter(e=>!f||e.set===f)
 rows=[columns,...names.map((_,i)=>score(display(i),list.filter(e=>e.player===i))),score(words[8],list)]
 $('Count').textContent=list.length+' '+words[9]
 const table=$('Table')
 table.replaceChildren()
 const head=table.createTHead(),body=table.createTBody()
 rows.forEach((r,i)=>{
  const tr=(i?body:head).insertRow()
  for(const value of r){
   const cell=document.createElement(i?'td':'th')
   cell.textContent=value
   tr.append(cell)
  }
 })
 $('Entries').replaceChildren(...list.slice().reverse().map(e=>{
  const line=document.createElement('div'),remove=document.createElement('button')
  line.className='entry'
  line.textContent=sets[e.set-1]+' · '+clock(e.time)+' · '+display(e.player)+' · '+e.action+' / '+e.outcome
  remove.textContent='×'
  remove.title=words[12]
  remove.onclick=()=>{events.splice(events.indexOf(e),1);save();render()}
  line.append(remove)
  return line
 }))
}
$('Filter').onchange=render
function suggest(){
 const c=clips[+$('Clip').value]
 $('Action').selectedIndex=c?.hit?.kind==='spike'?3:c?.hit?.kind==='pass'?1:0
 outcomes()
}
$('Clip').onchange=suggest
$('Play').onclick=()=>{
 const c=clips[+$('Clip').value],v=document.getElementById('video')
 if(!c)return
 v.currentTime=Math.max(c.start,(c.hit?.time??c.start)-1.5)
 v.play().catch(()=>{})
}
$('Add').onclick=()=>{
 const c=clips[+$('Clip').value]
 if(!c||$('Outcome').selectedIndex<0)return
 const v=document.getElementById('video')
 const time=v.currentTime>=c.start&&v.currentTime<c.end?v.currentTime:c.hit?.time??c.start
 events.push({set:1+ +$('Set').value,player:+$('Player').value,action:action(),outcome:codes[action()][+$('Outcome').value],time})
 $('Filter').value=$('Filter').value==='0'?'0':String(+$('Set').value+1)
 save();render();outcomes()
}
function download(label,data){
 const csv=data.map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
 a.download='Rallycut-'+label+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('CSV').onclick=()=>download('Stats-'+$('Filter').value,rows)
$('Log').onclick=()=>download('Log',[['Set','Player','Action','Outcome','Seconds'],...events.map(e=>[e.set,display(e.player),e.action,e.outcome,e.time.toFixed(2)])])
window.rallyStats={
 load(file){
  key='rallycut.stats.1:'+JSON.stringify([file.name,file.size,file.lastModified])
  let data
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  names=data?.names??Array.from({length:10},(_,i)=>words[2]+' '+(i+1))
  events=data?.events??[]
  clips=[];fallback=false
  $('Save').textContent=''
  $('Set').selectedIndex=$('Filter').selectedIndex=0
  $('Names').replaceChildren(...names.map((name,i)=>{
   const input=document.createElement('input')
   input.value=name;input.maxLength=40;input.placeholder=words[2]+' '+(i+1)
   input.setAttribute('aria-label',input.placeholder)
   input.oninput=()=>{names[i]=input.value;save();roster();render()}
   return input
  }))
  roster();render();outcomes()
 },
 fallback(){fallback=true},
 update(next){
  if(!names)return
  const prev=clips[+$('Clip').value]?.start
  clips=next
  const sec=clips.reduce((s,c)=>s+c.end-c.start,0)
  $('Summary').textContent=words[5]+' '+(fallback?0:clips.length)+' · '+clock(sec)+' · '+clips.filter(c=>c.hit).length+' '+words[11]
  fill('Clip',clips.map((c,i)=>'#'+(i+1)+' · '+clock(c.start)+' – '+clock(c.end)+(c.hit?' · '+c.hit.kind+' '+clock(c.hit.time):'')))
  const idx=clips.findIndex(c=>c.start===prev)
  $('Clip').selectedIndex=clips.length?Math.max(0,idx):-1
  $('Play').disabled=!clips.length
  if(idx<0)suggest()
 }
}
})()

if(location.hash==="#ytUrl"){document.getElementById("ytUrl").focus()}
