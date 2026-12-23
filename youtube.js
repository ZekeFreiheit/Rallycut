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
if(location.origin!=='http://127.0.0.1:8765'){
 const [message,action]=({
 ja:['YouTubeの動画を取り込むには、パソコンでRallycutを起動してください。','設定手順を見る'],
 ko:['YouTube 영상을 가져오려면 컴퓨터에서 Rallycut을 실행하세요.','설치 방법 보기'],
 'zh-CN':['导入 YouTube 视频需要在电脑上运行 Rallycut。','查看安装说明'],
 'zh-Hant':['匯入 YouTube 影片需要在電腦上執行 Rallycut。','查看安裝說明']
 })[document.documentElement.lang]||['Run Rallycut on your computer to import public YouTube videos.','View setup guide']
 const note=document.createElement('span')
 note.textContent=message
 note.style.cssText='grid-column:1/-1;min-height:54px;margin-bottom:14px;color:var(--sub)'
 url.replaceWith(note)
 const link=document.createElement('a')
 link.id='ytAnalyze'
 link.className='primary'
 link.textContent=action+' ↗'
 link.href='https://github.com/ZekeFreiheit/Rallycut#user-content-import-a-public-youtube-video'
 button.replaceWith(link)
 return
}
el('yt').onsubmit=async event=>{
 event.preventDefault()
 let id
 try{id=youtubeLink(url.value.trim())}catch{status.textContent=words[4];return}
 if(button.disabled)return
 button.disabled=url.disabled=el('pick').disabled=true
 button.textContent=words[5]
 const began=Date.now()
 function update(){status.textContent=words[6].replace('{s}',Math.floor((Date.now()-began)/1000))}
 update()
 const timer=setInterval(update,1000)
 try{
 const res=await fetch('/import/'+id,{method:'POST'})
 if(!res.ok){
 status.textContent=res.status===409?words[7]:words[8]
 return
 }
 const blob=await res.blob()
 const data=new DataTransfer()
 data.items.add(new File([blob],id+'.mp4',{type:'video/mp4'}))
 el('file').files=data.files
 status.textContent=words[9]
 el('file').dispatchEvent(new Event('change'))
 }catch{status.textContent=words[10]}
 finally{
 clearInterval(timer)
 button.disabled=url.disabled=el('pick').disabled=false
 button.textContent=words[3]
 }
}
})()
