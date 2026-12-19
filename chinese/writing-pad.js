// The small character cell and the desk share strokes in normalised coordinates.
// Pen lifts are separate paths; changing the size never rescales stored ink.
window.StarWritingPad=(()=>{
  const ink=new WeakMap();
  function paint(c,paths){
    const g=c.getContext('2d'), w=c.width;
    g.clearRect(0,0,w,w);g.fillStyle=g.strokeStyle='#234439';g.lineWidth=w*.014;g.lineCap=g.lineJoin='round';
    for(const p of paths){
      if(!p.length)continue;
      if(p.length===1){g.beginPath();g.arc(p[0][0]*w,p[0][1]*w,g.lineWidth/2,0,2*Math.PI);g.fill();continue;}
      g.beginPath();g.moveTo(p[0][0]*w,p[0][1]*w);
      for(let i=1;i<p.length;i++)g.lineTo(p[i][0]*w,p[i][1]*w);g.stroke();
    }
  }
  function attach(cell,index){
    ink.set(cell,[]);cell.tabIndex=0;cell.setAttribute('role','button');
    cell.setAttribute('aria-label','放大书写第 '+(index+1)+' 个字');
    cell.onclick=()=>open(cell);cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(cell);}};
  }
  function clear(cell){ink.set(cell,[]);paint(cell,[]);}
  function hasInk(cell){const p=ink.get(cell);return Array.isArray(p)&&p.length>0;}
  function open(cell){
    if(document.getElementById('starDesk'))return;
    const cells=[...document.querySelectorAll('.sheet canvas')];let i=cells.indexOf(cell), active=null, frame=0;
    const main=document.querySelector('main'),header=document.querySelector('header');
    const sheet=document.createElement('div');sheet.id='starDesk';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','deskTitle');
    sheet.innerHTML='<section><h2 id="deskTitle"></h2><div class="deskCue"></div><canvas class="gridbox" width="768" height="768" aria-label="放大田字格"></canvas><small>手指直接写 · 鼠标按住左键写，松开提笔</small><div class="deskBar"><button data-do="prev">上一字</button><button data-do="undo">撤销一笔</button><button data-do="next">下一字</button><button data-do="done">完成收起</button></div></section>';
    document.body.appendChild(sheet);document.documentElement.classList.add('desk-open');main.inert=true;if(header)header.inert=true;
    const cv=sheet.querySelector('canvas'), btn=k=>sheet.querySelector('[data-do="'+k+'"]');
    sheet.querySelector('.deskCue').textContent=main.querySelector('.question')?.textContent||'';
    function render(){frame=0;paint(cv,ink.get(cells[i]));btn('undo').disabled=!ink.get(cells[i]).length;}
    function requestPaint(){if(!frame)frame=requestAnimationFrame(render);}
    function select(j){i=j;sheet.querySelector('h2').textContent='写第 '+(i+1)+' 个字 / 共 '+cells.length+' 个字';btn('prev').disabled=i===0;btn('next').disabled=i===cells.length-1;render();}
    function sync(){paint(cells[i],ink.get(cells[i]));}
    function stop(){if(active!==null&&cv.hasPointerCapture(active))cv.releasePointerCapture(active);active=null;sync();}
    function close(){stop();if(frame)cancelAnimationFrame(frame);sheet.remove();main.inert=false;if(header)header.inert=false;document.documentElement.classList.remove('desk-open');cells[i].focus({preventScroll:true});}
    function point(e){const box=cv.getBoundingClientRect(),clip=x=>Math.min(1,Math.max(0,x));return [clip((e.clientX-box.left)/box.width),clip((e.clientY-box.top)/box.height)];}
    cv.onpointerdown=e=>{if(active!==null||e.button!==0)return;e.preventDefault();active=e.pointerId;cv.setPointerCapture(active);ink.get(cells[i]).push([point(e)]);requestPaint();};
    cv.onpointermove=e=>{if(e.pointerId!==active)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){stop();return;}e.preventDefault();const events=e.getCoalescedEvents?.();const stroke=ink.get(cells[i]).slice(-1)[0];for(const p of events?.length?events:[e])stroke.push(point(p));requestPaint();};
    cv.onpointerup=e=>{if(e.pointerId===active){ink.get(cells[i]).slice(-1)[0].push(point(e));stop();requestPaint();}};
    cv.onlostpointercapture=cv.onpointercancel=e=>{if(e.pointerId===active)stop();};
    sheet.onclick=e=>{const k=e.target.closest('button')?.dataset.do;if(!k)return;stop();if(k==='done')close();else if(k==='undo'){ink.get(cells[i]).pop();sync();render();}else select(i+(k==='next'?1:-1));};
    sheet.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){const list=[...sheet.querySelectorAll('button:not(:disabled)')];if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus();}else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus();}}};
    select(i);btn('done').focus({preventScroll:true});
  }
  return {attach,clear,hasInk};
})();
