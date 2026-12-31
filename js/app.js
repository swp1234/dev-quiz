const stages=new Set();
// Never send answers or scores: the page says they stay in the browser.
function track(name,detail={}){if(stages.has(name))return;stages.add(name);if(typeof gtag==='function')gtag('event',name,{event_category:'dev_quiz',app_language:window.i18n?.getCurrentLanguage?.()||'en',...detail})}
const $=id=>document.getElementById(id);
class DevQuiz{
 constructor(){
  this.q=window.DEV_QUESTIONS;this.index=0;this.picks=[];this.answered=false;
  this.friend=Number.isInteger(window.DEV_FRIEND)?window.DEV_FRIEND:null;
  this.bind();this.renderFriend();track('dev_quiz_view');if(this.friend!==null)track('dev_quiz_friend_open');
 }
 get correct(){return this.q.filter((item,i)=>this.picks[i]===item.answer).length}
 bind(){
  $('start').addEventListener('click',()=>this.start());$('retry').addEventListener('click',()=>this.start());
  $('next').addEventListener('click',()=>this.next());$('share').addEventListener('click',()=>this.share());
  document.querySelectorAll('[data-target-slug]').forEach(a=>a.addEventListener('click',()=>track('dev_quiz_related_click',{target_slug:a.dataset.targetSlug})));
  document.addEventListener('devquiz:language',()=>{this.renderFriend();if($('quiz').classList.contains('active'))this.render(true);if($('result').classList.contains('active'))this.renderResult()});
 }
 show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));scrollTo(0,0)}
 renderFriend(){const box=$('friend');box.hidden=this.friend===null;if(this.friend!==null)box.textContent=i18n.format('friend.intro',{score:this.friend})}
 start(){this.index=0;this.picks=[];this.show('quiz');this.render();track('dev_quiz_start')}
 render(keep=false){
  const item=this.q[this.index],total=this.q.length;
  $('progress-label').textContent=i18n.format('quiz.progress',{current:this.index+1,total});$('category').textContent=item.category;
  $('bar').style.width=`${((this.index+1)/total)*100}%`;$('question-title').textContent=i18n.t('quiz.choose');$('snippet').textContent=item.code;
  $('choices').replaceChildren(...item.choices.map((text,index)=>{const button=document.createElement('button');button.type='button';button.className='choice';button.textContent=text;button.addEventListener('click',()=>this.answer(index));return button}));
  $('feedback').className='feedback';$('feedback').replaceChildren();$('next').classList.add('hidden');
  if(keep&&this.answered){this.mark();return}
  this.answered=false;this.shownAt=performance.now();requestAnimationFrame(()=>$('question-title').focus({preventScroll:true}));
 }
 // The second tap of a double tap on Start or Next must not answer the question that just appeared.
 answer(choice){if(this.answered||performance.now()-this.shownAt<350)return;this.answered=true;this.picks[this.index]=choice;this.mark();$('next').scrollIntoView({block:'nearest'})}
 mark(){
  const item=this.q[this.index],choice=this.picks[this.index],right=choice===item.answer,feedback=$('feedback');
  document.querySelectorAll('.choice').forEach((button,index)=>{button.disabled=true;if(index===item.answer)button.classList.add('correct');else if(index===choice)button.classList.add('wrong')});
  const verdict=document.createElement('strong'),why=document.createElement('span');
  verdict.textContent=right?i18n.t('quiz.correct'):i18n.format('quiz.incorrect',{answer:item.choices[item.answer]});why.textContent=i18n.t(`review.why.${item.id}`);
  feedback.replaceChildren(verdict,why);feedback.classList.add(right?'ok':'no');
  $('next').textContent=i18n.t(this.index===this.q.length-1?'quiz.finish':'quiz.next');$('next').classList.remove('hidden');
 }
 next(){if(!this.answered)return;if(++this.index<this.q.length)this.render();else{this.show('result');this.renderResult();$('band-title').focus({preventScroll:true});track('dev_quiz_complete');if(this.friend!==null)track('dev_quiz_friend_complete')}}
 get band(){const n=this.correct;return n<4?1:n<7?2:n<9?3:4}
 get grid(){return this.q.map((item,i)=>this.picks[i]===item.answer?'🟩':'⬛').join('')}
 renderResult(){
  const score=this.correct;
  $('result-count').textContent=i18n.format('result.summary',{correct:score,total:this.q.length});$('grid').textContent=this.grid;
  $('band-title').textContent=i18n.t(`result.band${this.band}.title`);$('band-text').textContent=i18n.t(`result.band${this.band}.text`);
  const duel=$('duel');duel.hidden=this.friend===null;
  if(this.friend!==null)duel.textContent=i18n.format(`friend.${score>this.friend?'win':score<this.friend?'lose':'tie'}`,{score:this.friend,correct:score});
  $('share').textContent=i18n.t(this.friend===null?'result.share':'result.back');this.renderReview();
 }
 renderReview(){
  $('review-list').replaceChildren(...this.q.map((item,i)=>{
   const right=this.picks[i]===item.answer,row=document.createElement('li'),add=(tag,text,name)=>{const node=document.createElement(tag);node.textContent=text;if(name)node.className=name;row.append(node)};
   row.className=right?'ok':'no';add('strong',`${right?'✓':'✗'} ${i+1}. ${item.category}`);add('code',item.code);
   if(!right)add('p',i18n.format('review.yours',{answer:item.choices[this.picks[i]]}),'mine');
   add('p',i18n.format('review.answer',{answer:item.choices[item.answer]}),'right');add('p',i18n.t(`review.why.${item.id}`));
   return row}));
 }
 async share(){
  const lang=i18n.getCurrentLanguage(),url=`https://dopabrain.com/dev-quiz/?lang=${lang}&source=friend&score=${this.correct}`;
  const text=`${i18n.t('share.text')}\n${this.grid} ${i18n.format('result.summary',{correct:this.correct,total:this.q.length})}\n${i18n.t(`result.band${this.band}.title`)}`;
  try{
   if(navigator.share)await navigator.share({title:i18n.t('app.title'),text,url});else if(!await SaveShare.copy(`${text}\n${url}`))return;
   track('dev_quiz_share');const button=$('share'),original=button.textContent;button.textContent=i18n.t('share.copied');setTimeout(()=>button.textContent=original,1500);
  }catch(error){if(error?.name!=='AbortError')console.warn('Share failed:',error?.message||error)}
 }
}
// Not on window load: that waits for ad, font and analytics files, which may never answer in some countries.
document.addEventListener('DOMContentLoaded',async()=>{await i18n.init();window.devQuiz=new DevQuiz();$('app-loader')?.remove();if('serviceWorker'in navigator)navigator.serviceWorker.register('/dev-quiz/sw.js',{scope:'/dev-quiz/'}).catch(()=>{})});
