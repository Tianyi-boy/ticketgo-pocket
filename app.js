
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),bj=t=>new Date(t+28800000).toISOString().slice(0,19),stamp=t=>bj(t).slice(5).replace('T',' ')
for(let j=0;j<50;j++)$('art').innerHTML+='<path d="M0 '+(235+j*2)+' C210 '+(300-j*6)+' 205 '+(15+j*9)+' 345 '+(131+j*2)+' S470 '+(305-j*6)+' 595 '+(40+j*3)+'" fill="none" stroke="#beff61" opacity="'+(.14+j*.009)+'"/>'
const railway='https://kyfw.12306.cn/otn/leftTicket/init'
let rail=false,linked=false
const trainTask=t=>t.kind==='rail',platform=t=>trainTask(t)?'12306':'大麦'
const safe=s=>{try{const u=new URL(s);return u.protocol==='https:'&&/(^|\.)damai\.cn$/.test(u.hostname)&&!u.username&&!u.password&&!u.port}catch{return false}}
let tasks=[]
try{tasks=JSON.parse(localStorage.ticketGo1||'[]').filter(t=>trainTask(t)?t.url===railway:safe(t.url))}catch{}
const demo={name:'夏夜音乐节 · 上海站（演示）',time:Date.now()+8130000,qty:2,prices:'980 / 680',checks:[],url:'https://www.damai.cn/',mode:-1}
let current=tasks.find(t=>t.time>Date.now())||tasks[0]||demo,active=false,editing=false,ctx,trial=0,warning=false
function save(){try{localStorage.ticketGo1=JSON.stringify(tasks)}catch{$('tip').textContent='浏览器无法保存任务，请保持页面打开。'}}
function sound(){
try{ctx??=new AudioContext();ctx.resume()
for(let i=0;i<2;i++){let osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.16
osc.frequency.value=740+i*190;osc.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);osc.start(t);osc.stop(t+.26)}
}catch{$('audioInfo').textContent='浏览器未允许声音'}}
$('sound').onclick=sound
function stop(msg=''){active=false;trial=0;warning=false;$('status').textContent=msg;$('arm').textContent=current===demo?'体验 5 秒倒计时':'启动提醒与跳转';if(current.mode<0&&current!==demo)$('arm').textContent='启动提醒'}
function render(){
stop();let c=current;linkUI()
$('prep').hidden=c===demo
$('railGuide').hidden=!trainTask(c)
$('liveGuide').hidden=trainTask(c)
$('prepTitle').textContent=trainTask(c)?'12306 官方预填与候补':'大麦开售准备'
$('planText').textContent=[c.name,trainTask(c)?[c.travel,c.trains,c.seat].filter(Boolean).join(' '):[c.show,c.prices].filter(Boolean).join(' '),c.qty+(trainTask(c)?' 人':' 张'),bj(c.time).replace('T',' ')+' 北京时间开售'].filter(Boolean).join(' · ')
$('copyHint').textContent=''
$('planCopy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('planText').textContent);$('copyHint').textContent='已复制，请在官方平台核对并填写。'}
 catch{$('copyHint').textContent='请长按上方清单复制。'}
}
$('dashboard').hidden=c===demo
$('welcome').hidden=c!==demo
$('practice').hidden=c!==demo
$('name').textContent=c.name;$('meta').textContent=platform(c)+'　·　'+stamp(c.time)+' 开售　·　'+c.qty+(trainTask(c)?' 人　'+c.travel+'　'+c.seat+'　'+c.trains:' 张　'+(c.show||'')+'　'+c.prices)
$('go').href=c.url;$('go').textContent='打开'+platform(c);$('edit').hidden=c===demo
$('tip').textContent=c===demo?'点击海报替换演示。':'点击切换任务，切换会停止当前提醒。'
$('list').replaceChildren()
for(let t of tasks.length?tasks:[demo]){
let b=document.createElement('button');b.className='row'+(t===c?' selected':'')
b.innerHTML='<b></b><span></span><small></small>'
b.firstChild.textContent=stamp(t.time).slice(6,11);b.children[1].textContent=t.name
let s=document.createElement('small');s.textContent=platform(t)+' · '+bj(t.time).slice(0,10)+' · '+t.qty+(trainTask(t)?' 人':' 张');b.children[1].append(s);b.lastChild.textContent=t===c?'当前':'选择'
b.onclick=()=>{if(t!==current&&canChange()){current=t;render()}};$('list').append(b)}
$('checks').replaceChildren()
function count(){$('count').textContent=c.checks.filter(Boolean).length+' / 4'}
;(trainTask(c)?['已登录铁路 12306','已核对乘车人和证件','已确认车站、日期及席别','已核对车站起售时间']:['已登录大麦，确认账号可用','已核对观演人和证件信息','已确认场次、票档和张数','已检查支付方式和网络']).forEach((v,i)=>{let l=document.createElement('label'),a=document.createElement('input');a.type='checkbox';a.checked=!!c.checks[i];a.onchange=()=>{c.checks[i]=a.checked;count();save()};l.append(a,v);$('checks').append(l)})
count();tick()}
function canChange(){return !active||confirm('停止当前提醒并继续？')}
function tick(){
let now=Date.now(),left=(trial||current.time)-now,n=Math.max(0,left),s=Math.floor(n/1000)
$('clock').textContent=bj(now).slice(11);$('caption').textContent=trial?'演示倒计时':left>0?'距离开售'+(s>=86400?'　'+Math.floor(s/86400)+' 天':''):'已到设定开售时间'
$('digits').textContent=[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(pad).join(':')
$('ms').textContent='.'+String(n%1000).padStart(3,'0')
if(!active)return
let until=left-Math.max(0,current.mode)*1000
if(until<=0){
let test=trial;stop(test?'演示结束，真实任务需先新建并启动。':left < -60000?'已错过开售时间，请手动打开官网。':'已到时间，请在官网购票。');sound()
if(!test&&current.mode>=0&&left>=-60000){
 if(!document.hidden)location.assign(current.url);else stop('请手动打开官网。')
}
}else if(until<=3000&&!warning){warning=true;sound()}}
$('arm').onclick=()=>{
if(active){stop('已停止');tick();return}
if(current===demo)trial=Date.now()+5000
else if(current.time<=Date.now()){stop('已到开售时间，请立即打开官网。');return}
active=true;sound();$('arm').textContent='停止倒计时提醒'

$('status').textContent=trial?'演示仅响铃，不跳转。':(current.mode<0?'开售时响铃':current.mode?'开售前 '+(current.mode>=60?current.mode/60+' 分钟':current.mode+' 秒')+'自动进入官网':'开售时自动进入官网')+' · 保持本页在前台，避免休眠或刷新。'
tick()}

function openForm(edit,isRail=false){
 if(!canChange())return
 if(active)stop('已停止，请重新启动')
 editing=edit;rail=edit?trainTask(current):isRail
 $('form').reset();
 const t=edit?current:{time:Date.now()+3600000,qty:1,mode:30,seat:'二等座'}
 for(const [id,hide] of [['train',!rail],['concert',rail]])$(id).disabled=$(id).hidden=hide
 $('heading').textContent=(edit?'编辑':'新增')+(rail?'火车票':'演出')+'任务'
 $('unit').textContent=rail?'成人数':'张数';$('qty').max=rail?5:99
 $('titleInput').value=t.name||'';$('date').value=bj(t.time);$('error').textContent=''
 $('travel').min=bj(Date.now()).slice(0,10)
 for(let k of ['prices','steps','total','qty','url','mode','show','from','to','trains','travel','seat'])$(k).value=t[k]??''

 $('del').hidden=!edit;$('modal').showModal();$('modal').scrollTop=0
}
$('practice').onclick=()=>{
 $('dashboard').hidden=false;$('welcome').hidden=true
 $('dashboard').scrollIntoView({block:'start'})
 if(!active)$('arm').click()
}
$('rail').onclick=()=>openForm(false,true)
$('swap').onclick=()=>{let x=$('from').value;$('from').value=$('to').value;$('to').value=x}
$('add').onclick=()=>openForm(false);$('edit').onclick=()=>openForm(true);$('closeForm').onclick=()=>$('modal').close()
$('del').onclick=()=>{if(confirm('删除这个任务？')){tasks=tasks.filter(t=>t!==current);current=tasks[0]||demo;$('modal').close();render();save()}}
$('form').onsubmit=e=>{
e.preventDefault()
let time=Date.parse($('date').value+'+08:00')
const get=k=>$(k).value.trim(),fail=s=>$('error').textContent=s
const fields={kind:rail?'rail':'damai',time,qty:+get('qty'),mode:+get('mode'),checks:[]}
if(!Number.isFinite(time)||time<=Date.now()||time>Date.now()+366*86400000)return fail('请选择未来一年内的开售时间。')
if(rail){
 const from=get('from'),to=get('to'),travel=get('travel'),trains=get('trains').toUpperCase().replace(/[，、]/g,',')
 if(!from||!to||from===to||travel<bj(time).slice(0,10))return fail('请核对车站，乘车日期不能早于开售日。')
 if(trains&&trains.split(',').some(x=>!/^([A-Z])?\d{1,5}$/.test(x.trim())))return fail('请用逗号分隔车次，例如 G1，G3。')
 Object.assign(fields,{name:from+' → '+to,url:railway,from,to,travel,trains,seat:get('seat')})
}else{
 if(!safe(get('url'))||!get('titleInput'))return fail('请填演出全名和 damai.cn 官方 HTTPS 链接。')
 Object.assign(fields,{name:get('titleInput'),url:get('url'),prices:get('prices'),show:get('show'),steps:get('steps'),total:get('total')})
}
if(editing)tasks=tasks.filter(t=>t!==current)
current=fields
tasks.push(current);tasks.sort((a,b)=>a.time-b.time);$('modal').close();render();save()
$('dashboard').scrollIntoView({block:'start'})
$('status').textContent='已保存，点击启动按钮后生效。'}

$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(new URL('.',location.href).href);$('copy').textContent='已复制'}
 catch{$('urlText').textContent=new URL('.',location.href).href;$('copy').textContent='长按下方网址复制'}
}
function linkUI(){
 $('send').hidden=!linked||current===demo
 $('orionHow').hidden=!linked
 $('how').hidden=linked
 $('linkState').textContent=linked?'Orion 3.0 已连接 · 使用说明':'Orion 3.0 · 安装与连接'
}
$('copyHome').onclick=async()=>{
 const url=new URL('.',location.href).href
 try{await navigator.clipboard.writeText(url);$('copyResult').textContent='已复制，请粘贴到 Orion 新标签页。'}
 catch{$('copyResult').textContent=url}
}
window.addEventListener('message',e=>{
 if(e.source!==window||e.origin!==location.origin)return
 if(e.data?.type==='tg-connected'&&e.data.info==='orion3'){linked=true;linkUI()}
 if(e.data?.type==='tg-receipt'&&!e.data.info)$('status').textContent='导入失败，请检查是否有未清除的任务。'
})
$('send').onclick=()=>{
 if(!linked||current===demo||!canChange())return
 const c=current
 if(c.time<=Date.now())return stop('请编辑任务并重新核对开售时间。')
 const d={kind:c.kind,url:c.url,when:bj(c.time)}
 if(trainTask(c))Object.assign(d,{route:[c.from,c.to,c.travel],seat:c.seat,trains:c.trains,qty:c.qty})
 else Object.assign(d,{event:c.name,show:c.show,tier:c.prices,steps:c.steps||[c.show,c.prices].filter(Boolean).join('\n'),total:c.total||'',qty:c.qty+'张'})
 stop('正在导入，请在官网核对并启动。')
 window.postMessage({type:'tg-transfer',info:d},location.origin)
 setTimeout(()=>{if(!active&&$('status').textContent.startsWith('正在导入'))$('status').textContent='未跳转？请检查扩展权限后重新打开本站。'},5000)
}
window.addEventListener('pageshow',()=>window.postMessage({type:'tg-ping'},location.origin))
render()
setInterval(tick,50)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
