(()=>{
const el=id=>document.getElementById(id)
function videoLink(input){
 const url=new URL(/^https?:\/\//i.test(input)?input:'https://'+input)
 const host=url.hostname.replace(/^(www|m|music)\./,'')
 const [,kind,id]=url.pathname.split('/')
 const vimeo=host==='vimeo.com'?url.pathname.match(/^\/(\d{1,12})\/?$/):
  host==='player.vimeo.com'?url.pathname.match(/^\/video\/(\d{1,12})\/?$/):null
 if(vimeo)return 'vimeo/'+vimeo[1]
 const key=host==='youtu.be'?kind:host==='youtube.com'?
  kind==='watch'?url.searchParams.get('v'):['live','shorts','embed'].includes(kind)?id:null:null
 if(!key || !/^[\w-]{11}$/.test(key)) throw Error('Enter a YouTube video link.')
 return key
}
const button=el('ytAnalyze'),status=el('ytStatus'),url=el('ytUrl')
const copy={
 en:['Upload video','Public video link','Paste a video link (e.g. YouTube)','Analyze →','Enter a valid public YouTube or Vimeo link.','Importing…','Fetching video · {s}s elapsed. Analysis starts automatically.','Another import is running. Try again shortly.','Could not import. Check that the video is public and finished, or upload an MP4.','Starting analysis…','Connection lost. Restart Rallycut and try again.'],
 ja:['動画をアップロード','公開動画のリンク','動画リンクを貼り付け（例：YouTube）','解析する →','有効な公開動画（YouTube・Vimeo）のリンクを入力してください。','読み込み中…','動画を取得中 · {s}秒経過。自動で解析を開始します。','別の動画を読み込み中です。しばらくお待ちください。','配信終了済みの公開動画か確認するか、MP4を選択してください。','解析を開始しています…','接続が切れました。Rallycutを再起動してください。'],
 ko:['동영상 업로드','공개 동영상 링크','동영상 링크 붙여넣기 (예: YouTube)','분석하기 →','유효한 공개 YouTube 또는 Vimeo 링크를 입력하세요.','가져오는 중…','영상 가져오는 중 · {s}초 경과. 분석이 자동으로 시작됩니다.','다른 영상을 가져오는 중입니다. 잠시 후 다시 시도하세요.','공개된 영상이며 방송이 종료되었는지 확인하거나 MP4를 선택하세요.','분석 시작 중…','연결이 끊겼습니다. Rallycut를 다시 시작하세요.'],
 'zh-CN':['上传视频','公开视频链接','粘贴视频链接（如 YouTube）','分析 →','请输入有效的 YouTube 或 Vimeo 公开视频链接。','导入中…','正在获取视频 · 已用 {s} 秒，随后自动分析。','正在导入其他视频，请稍后重试。','请确认视频公开且直播已结束，或选择 MP4。','开始分析…','连接中断，请重启 Rallycut。'],
 'zh-Hant':['上傳影片','公開影片連結','貼上影片連結（例如 YouTube）','分析 →','請輸入有效的 YouTube 或 Vimeo 公開影片連結。','匯入中…','正在取得影片 · 已用 {s} 秒，隨後自動分析。','正在匯入其他影片，請稍後再試。','請確認影片公開且直播已結束，或選擇 MP4。','開始分析…','連線中斷，請重新啟動 Rallycut。']
}
const words=copy[document.documentElement.lang]||copy.en
document.querySelector('#drop h2').textContent=words[0]
document.querySelector('#drop label').setAttribute('aria-label',words[0])
document.querySelector('#yt h2 label').textContent=words[1]
url.placeholder=words[2]
button.textContent=words[3]
const quality=el('linkQuality')
const modes=({
 ja:['高速','プレビュー向け','高画質','SNS投稿向け'],
 ko:['빠르게','빠른 미리보기용','선명하게','SNS 게시용'],
 'zh-CN':['更快','适合快速预览','更清晰','适合社交平台发布'],
 'zh-Hant':['更快','適合快速預覽','更清晰','適合社群分享']
})[document.documentElement.lang]
if(modes)quality.querySelectorAll('b,small').forEach((node,i)=>node.textContent=modes[i])
const choices=el('yt').elements.resolution
const resolution=()=>choices.value
const preferenceKey='rallycut.importQuality'
function saveQuality(){
 try{localStorage.setItem(preferenceKey,resolution())}catch{}
}
try{
 const saved=localStorage.getItem(preferenceKey)
 if(saved==='fast'||saved==='sharp')choices.value=saved
}catch{}
quality.addEventListener('change',saveQuality)
const incoming=location.hash.match(/^#(?:youtube=([a-zA-Z0-9_-]{11})|vimeo=(\d{1,12}))(?:&quality=(fast|sharp))?$/)
if(incoming){
 if(incoming[3]){
  choices.value=incoming[3]
  saveQuality()
 }
 url.value=incoming[2]?'https://vimeo.com/'+incoming[2]:'https://www.youtube.com/watch?v='+incoming[1]
 history.replaceState(null,'',location.pathname+location.search)

}
if(!['http://127.0.0.1:8765','http://127.0.0.1:8766'].includes(location.origin)){
 const [message,action]=({
 ja:['YouTubeやVimeoの動画を取り込むには、パソコンでRallycutを起動してください。','設定手順を見る'],
 ko:['YouTube 또는 Vimeo 영상을 가져오려면 컴퓨터에서 Rallycut을 실행하세요.','설치 방법 보기'],
 'zh-CN':['导入 YouTube 或 Vimeo 视频需要在电脑上运行 Rallycut。','查看安装说明'],
 'zh-Hant':['匯入 YouTube 或 Vimeo 影片需要在電腦上執行 Rallycut。','查看安裝說明']
 })[document.documentElement.lang]||['Run Rallycut on your computer to import public YouTube or Vimeo videos.','View setup guide']
 const guide=document.createElement('a')
 guide.href='https://github.com/ZekeFreiheit/Rallycut#import-a-public-video'
 guide.textContent=action+' ↗'
 guide.target='_blank'
 guide.rel='noopener'
 guide.style.cssText='min-height:24px;margin-left:5px'
 const note=document.createElement('small')
 note.style.cssText='grid-column:1/-1;margin-top:8px;color:var(--sub)'
 note.append(message,' ',guide)
 el('courtFoot').prepend(note)
 const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
 if(mobile){
  const [heading,info,send,copied]=({
   ja:['パソコンで開く','スマホでは動画ファイルを選択してください。リンクの解析にはパソコン版が必要です。','リンクを共有','リンクをコピーしました'],
   ko:['컴퓨터에서 열기','휴대폰에서는 영상 파일을 선택하세요. 링크 분석은 컴퓨터용 앱이 필요합니다.','링크 공유','링크 복사됨'],
   'zh-CN':['在电脑上打开','手机上请选择视频文件。链接分析需要在电脑上运行 Rallycut。','分享链接','链接已复制'],
   'zh-Hant':['在電腦上開啟','手機上請選擇影片檔案。連結分析需要在電腦上執行 Rallycut。','分享連結','連結已複製']
  })[document.documentElement.lang]||['Continue on desktop','Choose a video file to analyze on this phone. YouTube and Vimeo links require Rallycut on a computer.','Share desktop link','Desktop link copied']
  el('yt').before(el('drop'))
  document.querySelector('#yt h2 label').textContent=heading
  const help=document.createElement('small')
  help.textContent=info
  help.style.cssText='display:block;color:#dce5ff;margin:0 0 12px;font-size:14px;line-height:1.45'
  url.before(help)
  note.replaceChildren(guide)
  button.textContent=send
  el('yt').onsubmit=async event=>{
   event.preventDefault()
   let id
   try{id=videoLink(url.value.trim())}catch{status.textContent=words[4];return}
   const target=new URL(location.pathname,location.origin)
   target.hash=(id.startsWith('vimeo/')?'vimeo='+id.slice(6):'youtube='+id)+'&quality='+resolution()
   status.textContent=''
   try{
    if(navigator.share){await navigator.share({title:'Rallycut',url:target.href});return}
    await navigator.clipboard.writeText(target.href)
    status.textContent=copied
   }catch(error){
    if(error.name!=='AbortError')window.prompt(send,target.href)
   }
  }
  return
 }
 button.textContent=({ja:'ローカルで開く ↗',ko:'로컬 앱에서 열기 ↗','zh-CN':'在本机打开 ↗','zh-Hant':'在本機開啟 ↗'})[document.documentElement.lang]||'Open in local app ↗'
 el('yt').onsubmit=event=>{
  event.preventDefault()
  let id
  try{id=videoLink(url.value.trim())}catch{status.textContent=words[4];return}
  status.textContent=message
  window.open('http://127.0.0.1:8765/#'+(id.startsWith('vimeo/')?'vimeo='+id.slice(6):'youtube='+id)+'&quality='+resolution(),'_blank','noopener,noreferrer')
 }
 return
}
if(incoming)button.focus()
el('yt').onsubmit=async event=>{
 event.preventDefault()
 let id
 try{id=videoLink(url.value.trim())}catch{status.textContent=words[4];return}
 if(button.disabled)return
 quality.disabled=button.disabled=url.disabled=el('pick').disabled=true
 button.textContent=words[5]
 const labels=({
  ja:['動画を確認中…','ダウンロード中','残り約','計算中…','動画を準備中…'],
  ko:['영상 확인 중…','다운로드 중','남은 시간 약','계산 중…','영상 준비 중…'],
  'zh-CN':['正在检查视频…','正在下载','预计剩余','估算中…','正在准备视频…'],
  'zh-Hant':['正在檢查影片…','正在下載','預計剩餘','估算中…','正在準備影片…']
 })[document.documentElement.lang]||['Checking video…','Downloading','Time left ≈','Estimating…','Preparing video…']
 const panel=el('fetchPanel'),bar=el('fetchBar')
 status.textContent=''
 panel.hidden=false
 let done=false,timer
 function show(p){
  el('fetchLabel').textContent=p.complete?labels[4]:p.downloaded?labels[1]:labels[0]
  if(Number.isFinite(p.percent))bar.value=p.percent
  else bar.removeAttribute('value')
  el('fetchPercent').textContent=bar.hasAttribute('value')?bar.value+'%':''
  el('fetchSize').textContent=p.downloaded?(p.downloaded/1e6).toFixed(1)+' MB':''
  const t=p.eta
  const clock=Number.isFinite(t)?[...(t>=3600?[Math.floor(t/3600)]:[]),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':'):''
  el('fetchETA').textContent=p.complete?'':clock?labels[2]+' '+clock:labels[3]
 }
 async function update(){
  try{
   const response=await fetch('/progress',{headers:{'X-Rallycut':'1'}})
   if(response.ok){
    const snapshot=await response.json()
    if(!done)show(snapshot)
   }
  }catch{}
  if(!done)timer=setTimeout(update,450)
 }
 show({})
 timer=setTimeout(update,200)
 try{
 const res=await fetch('/import/'+(resolution()==='fast'?'fast/':'')+id,{method:'POST'})
 if(!res.ok){
 status.textContent=res.status===409?words[7]:words[8]
 return
 }
 done=true
 show({complete:true,percent:100,downloaded:Number(res.headers.get('Content-Length'))})
 const blob=await res.blob()
 const data=new DataTransfer()
 data.items.add(new File([blob],id.replace('/','-')+'.mp4',{type:'video/mp4',lastModified:0}))
 el('file').files=data.files
 status.textContent=words[9]
 el('file').dispatchEvent(new Event('change'))
 }catch{status.textContent=words[10]}
 finally{
 done=true;clearTimeout(timer);panel.hidden=true
 quality.disabled=button.disabled=url.disabled=el('pick').disabled=false
 button.textContent=words[3]
 }
}
})()

if(location.hash==="#ytUrl"){document.getElementById("ytUrl").focus()}
