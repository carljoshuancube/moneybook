'use strict';
/* Share any page as a picture: captures the current screen's content, adds a branded header and footer,
   then offers WhatsApp (via the phone's share sheet), Save JPEG and a WhatsApp link. Uses html-to-image (MIT, js/vendor). */

const PAGE_TITLES={home:'Dashboard',records:'Records',docs:'Papers',plan:'Budgets & goals',hundred:'0–100',insights:'Insights',calc:'Calculators',tips:'Money tips',deals:'Deals',card:'Loyalty card',reports:'Reports',partners:'Joint book'};
async function capturePage(){
  const view=$('#view');if(!window.htmlToImage){toast('Image tools are still loading, try again');return}
  toast('Making the picture…');
  const bg=getComputedStyle(document.body).backgroundColor,ink=getComputedStyle(document.body).color;
  const W=1080,pad=48,inner=W-pad*2,cssW=view.clientWidth,maxCss=2000,cssH=Math.min(view.scrollHeight,maxCss),ratio=inner/cssW;
  const opts={pixelRatio:ratio,backgroundColor:bg,cacheBust:false,width:cssW,height:cssH,style:{margin:'0'},filter:n=>!(n.classList&&(n.classList.contains('noshot')||n.classList.contains('notice')&&MODE!=='demo'))};
  let shot;
  try{await htmlToImage.toCanvas(view,opts);shot=await htmlToImage.toCanvas(view,opts)}
  catch(e){try{shot=await htmlToImage.toCanvas(view,{...opts,skipFonts:true})}catch(e2){console.error(e2);toast('Could not make the picture on this phone');return}}
  await document.fonts.ready;
  const head=170,foot=150,H=head+shot.height+foot,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,W,H);
  const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#c6f432',on=getComputedStyle(document.documentElement).getPropertyValue('--on').trim()||'#11160e';
  x.fillStyle=acc;x.beginPath();x.roundRect(pad,48,76,76,20);x.fill();x.fillStyle=on;x.font='800 32px Manrope, sans-serif';x.textAlign='center';x.fillText('MB',pad+38,98);
  x.textAlign='left';x.fillStyle=ink;x.font='800 40px Manrope, sans-serif';x.fillText(PAGE_TITLES[ui.view]||'Money Book',pad+100,86);
  x.globalAlpha=.6;x.font='600 26px Manrope, sans-serif';x.fillText('Ncube Money Book · '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+(MODE==='demo'?' · demo':''),pad+100,124);x.globalAlpha=1;
  x.save();x.beginPath();x.roundRect(pad,head,inner,shot.height,28);x.clip();x.drawImage(shot,pad,head);x.restore();
  if(view.scrollHeight>maxCss){const g=x.createLinearGradient(0,head+shot.height-160,0,head+shot.height);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,bg);x.fillStyle=g;x.fillRect(pad,head+shot.height-160,inner,160)}
  x.fillStyle=acc;x.fillRect(pad,H-foot+28,inner,3);
  x.fillStyle=ink;x.font='800 30px Manrope, sans-serif';x.fillText(view.scrollHeight>maxCss?'See the full page in the app':'Made with Ncube Money Book',pad,H-foot+86);
  x.globalAlpha=.65;x.font='600 26px Manrope, sans-serif';x.textAlign='right';x.fillText(location.host,W-pad,H-foot+86);x.globalAlpha=1;x.textAlign='left';
  sharePreview(c,'money-book-'+(ui.view||'page')+'-'+td()+'.jpg',location.origin,(PAGE_TITLES[ui.view]||'Money Book')+' from my Money Book');
}
function shareMenu(){open('Share to WhatsApp',`<button type="button" class="row" data-sharepage><span class="ri in">${ic('share')}</span><span class="rt"><b>Share this page as a picture</b><small>${esc(PAGE_TITLES[ui.view]||'This page')}, ready for WhatsApp</small></span></button>
  <button type="button" class="row" data-sendtoday><span class="ri">${ic('wa')}</span><span class="rt"><b>Send today's report</b><small>WhatsApp text and a PDF</small></span></button>
  <p class="hint">Check the picture before you send it: it shows the figures on your screen.</p>`,null)}
$('#sendToday').onclick=()=>{if(MODE)shareMenu()};
ACT.sharePage=()=>{close();if(innerWidth<900)fmState('folded');setTimeout(capturePage,250)};
CLICK.unshift((b,d)=>{
  if(b.hasAttribute('data-sharepage')){close();setTimeout(capturePage,250);return true}
  if(b.hasAttribute('data-sendtoday')){close();ui.per='day';ui.from=td();ui.rOwn='All';setTimeout(()=>send("Send today's report",repText(),repPdf,'daily-report-'+td()+'.pdf'),200);return true}
});
/* menu entry */
{const base=renderMenu;const neo=function(){base();const fm=$('#fm');const set=fm.querySelector('[data-act=settings][aria-label=Settings]');if(set&&!fm.querySelector('[data-act=sharePage]'))set.insertAdjacentHTML('beforebegin',`<button class="fmi" data-act="sharePage" aria-label="Share this page"><span class="fic">${ic('share')}</span><span class="fl"><b>Share this page</b><small>As a picture for WhatsApp</small></span></button>`)};
 const i=AFTER.indexOf(base);if(i>=0)AFTER[i]=neo;renderMenu=neo}
{const t=TOUR.find(t=>t.s==='#sendToday');if(t){t.t='Share to WhatsApp';t.x='Share any page as a picture, or send today\'s report as text and a PDF.'}}
