(()=>{
const by=id=>document.getElementById(id)
const list=by('list'), video=by('video'), studio=by('studio')
const title=by('intro')
const lang=document.documentElement.lang
const labels=({
 ja:['集中モード','前のラリー','次のラリー'],ko:['집중 모드','이전 랠리','다음 랠리'],
 'zh-CN':['沉浸播放','上一组回合','下一组回合'],'zh-Hant':['沉浸播放','上一組回合','下一組回合']
})[lang]||['Cinema mode','Previous rallies','Next rallies']
const homeCopy={
 en:['Your volleyball','Highlights','Keep the epic saves. Cut the water breaks.','OR','Video file','Drop a video here','Nice play!','Highlights'],
 'zh-CN':['你的排球','高光时刻','神救球值得回放，捡球就算了。','或','本地视频','把视频拖到这里','好球！','高光集锦'],
 'zh-Hant':['你的排球','精彩瞬間','神救球值得重播，撿球就跳過吧。','或','本機影片','將影片拖到這裡','好球！','精彩集錦'],
 ja:['バレーの','ハイライト','スーパーセーブは何度でも。球拾いはカット。','または','動画ファイル','ここに動画をドロップ','ナイスプレー！','ハイライト'],
 ko:['나의 배구','하이라이트','멋진 디그는 다시 보고, 공 주우러 가는 시간은 건너뛰세요.','또는','동영상 파일','여기에 동영상 놓기','나이스 플레이!','하이라이트']
}
const [lead,highlight,tagline,or,fileTitle,dropHint,cheer,issue]=homeCopy[lang]||homeCopy.en
const accent=document.createElement('em')
accent.textContent=highlight
title.replaceChildren(lead+' ',accent)
title.nextElementSibling.textContent=tagline
document.querySelector('.issue').textContent='VOL. 01　 /　 '+issue
document.querySelector('.cover i').textContent=cheer
document.querySelector('#drop h2').textContent=fileTitle
document.querySelector('#hint .desktop').textContent=dropHint
const divider=document.createElement('div')
divider.className='sourceDivider'
divider.textContent=or
document.querySelector('.sources').firstElementChild.after(divider)
;['cinema','prevClip','nextClip'].forEach((id,i)=>{
 by(id).setAttribute('aria-label',labels[i])
 by(id).title=labels[i]
})
function focusMode(enabled){
 studio.classList.toggle('cinema',enabled)
 by('cinema').setAttribute('aria-pressed',String(enabled))
}
by('cinema').onclick=()=>focusMode(!studio.classList.contains('cinema'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')focusMode(false)})
by('prevClip').onclick=()=>list.scrollBy({left:-list.clientWidth*.85,behavior:'smooth'})
by('nextClip').onclick=()=>list.scrollBy({left:list.clientWidth*.85,behavior:'smooth'})
// Use one muted decoder for visible clips. Never seek the playback video.
const decoder=document.createElement('video')
decoder.muted=true
decoder.playsInline=true
decoder.preload='metadata'
const canvas=document.createElement('canvas')
canvas.width=320; canvas.height=180
const ctx=canvas.getContext('2d')
const visible=new Set(),frames=new Map()
let busy=false,source='',pending
function reset(){
 clearTimeout(pending)
 busy=false;source='';frames.clear()
 decoder.onseeked=null
 decoder.removeAttribute('src');decoder.load()
}
function draw(){
 if(busy||!ctx||!video.src.startsWith('blob:')||studio.hidden||!video.paused)return
 if(source!==video.src){
  reset();source=video.src;decoder.src=source
 }
 if(!decoder.readyState)return
 for(const row of visible){
  if(!row.isConnected||row.hidden||row.style.getPropertyValue('--frame'))continue
  const start=Number(row.dataset.start),end=Number(row.dataset.end)
  if(!Number.isFinite(start+end))continue
  const key=start+':'+end
  if(frames.has(key)){row.style.setProperty('--frame',frames.get(key));continue}
  busy=true
  const finish=()=>{
   clearTimeout(pending);decoder.onseeked=null
   let value='none'
   if(decoder.readyState>=2){
    try{
     const w=decoder.videoWidth,h=decoder.videoHeight,scale=Math.max(320/w,180/h)
     ctx.drawImage(decoder,(320-w*scale)/2,(180-h*scale)/2,w*scale,h*scale)
     value='url('+canvas.toDataURL('image/jpeg',.72)+')'
    }catch{}
   }
   if(frames.size>=120)frames.delete(frames.keys().next().value)
   frames.set(key,value);row.style.setProperty('--frame',value)
   busy=false;requestAnimationFrame(draw)
  }
  decoder.onseeked=finish
  pending=setTimeout(finish,3000)
  decoder.currentTime=start+Math.min(1,(end-start)/2)
  break
 }
}
decoder.onloadedmetadata=draw
video.addEventListener('pause',draw)
video.addEventListener('loadeddata',draw)
const observer=new IntersectionObserver(entries=>{
 for(const item of entries){
  if(item.isIntersecting)visible.add(item.target)
  else visible.delete(item.target)
 }
 draw()
},{root:list,rootMargin:'0px 200px'})
new MutationObserver(()=>{
 observer.disconnect();visible.clear()
 for(const row of list.children)observer.observe(row)
 if(!list.children.length)reset()
}).observe(list,{childList:true})
new MutationObserver(()=>{if(studio.hidden){focusMode(false);reset()}}).observe(studio,{attributes:true,attributeFilter:['hidden']})
})()

;(()=>{
 const all=document.getElementById('allMode')
 const browse=document.createElement('button')
 browse.textContent=all.textContent+' →'
 browse.onclick=()=>{all.click();all.focus({preventScroll:true})}
 document.getElementById('empty').append(browse)
})()
