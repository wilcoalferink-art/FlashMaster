/* FlashMaster Woordenschieter v1.0
   Losstaande spelmodule. Geen externe bibliotheken, geen opslagwijzigingen.
   Gebruik: FlashMasterShooter.start(cards, {onFinish: result => console.log(result)});
   cards = [{q:'Vraag', a:'Antwoord', deck:'Onderwerp'}, ...]
*/
(function (global) {
  'use strict';
  let active = null;
  const clean = s => String(s == null ? '' : s).trim();
  const norm = s => clean(s).toLocaleLowerCase('nl').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '');
  const shuffle = a => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  function start(input, options = {}) {
    if (active) active.close();
    const cards = (Array.isArray(input) ? input : []).filter(c => c && clean(c.q) && clean(c.a));
    if (cards.length < 4) {
      alert('Woordenschieter heeft minimaal 4 kaarten met vragen en antwoorden nodig.');
      return false;
    }
    const settings = {rounds: Math.max(1, Math.min(30, Math.floor(Number(options.rounds) || 10))),
      speed: Math.max(10, Math.min(60, Number(options.speed) || 27))};
    const root = el('section', 'fm-shooter');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Woordenschieter');
    const style = el('style');
    style.textContent = `
      .fm-shooter{position:fixed;inset:0;z-index:9999;overflow:auto;background:#111a35;color:#fff;font:16px system-ui,-apple-system,sans-serif;padding:env(safe-area-inset-top) 12px env(safe-area-inset-bottom);box-sizing:border-box}
      .fm-shooter *{box-sizing:border-box}.fm-shooter .fm-wrap{max-width:760px;margin:0 auto;padding:14px 0}
      .fm-shooter .fm-top{display:flex;justify-content:space-between;gap:10px;align-items:center}
      .fm-shooter button{font:inherit;cursor:pointer;touch-action:manipulation}
      .fm-shooter button:focus-visible{outline:3px solid #ffd76a;outline-offset:3px}
      .fm-shooter .fm-btn{border:1px solid #8494c3;border-radius:12px;padding:10px 14px;background:#263761;color:#fff;min-height:44px}
      .fm-shooter .fm-question{background:#24345b;border:1px solid #4c6396;border-radius:16px;padding:18px;margin:16px 0;font-weight:700;font-size:clamp(18px,4vw,24px);text-align:center;overflow-wrap:anywhere}
      .fm-shooter .fm-board{position:relative;min-height:350px;height:min(55vh,480px);border:2px solid #6178b2;border-radius:18px;overflow:hidden;background:linear-gradient(#1a2850,#11192f)}
      .fm-shooter .fm-target{position:absolute;left:50%;transform:translateX(-50%);width:min(90%,350px);min-height:52px;border-radius:25px;border:2px solid #c1d0ff;background:#3655a3;color:#fff;padding:12px;font-weight:700;overflow-wrap:anywhere;box-shadow:0 4px 18px #0005}
      .fm-shooter .fm-target:active{background:#6d83dc}.fm-shooter .fm-hud{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px;margin-top:12px}
      .fm-shooter .fm-status{min-height:48px;padding:12px;color:#ffe29c;text-align:center}
      .fm-shooter .fm-progress{height:8px;background:#3d4a6c;border-radius:12px;overflow:hidden;margin-top:12px}
      .fm-shooter .fm-progress span{display:block;height:100%;background:#7de0ae}
      .fm-shooter .fm-result{background:#263761;border-radius:18px;padding:22px;margin-top:22px;text-align:center}
      @media(prefers-reduced-motion:reduce){.fm-shooter *{scroll-behavior:auto!important}}
    `;
    root.appendChild(style);
    const wrap = el('div','fm-wrap');root.appendChild(wrap);
    const top = el('div','fm-top');
    top.append(el('strong','', '🎯 Woordenschieter'));
    const closeBtn = el('button','fm-btn','✕ Sluiten');top.append(closeBtn);wrap.append(top);
    const question = el('div','fm-question');wrap.append(question);
    const board = el('div','fm-board');wrap.append(board);
    const hud = el('div','fm-hud');wrap.append(hud);
    const progress = el('div','fm-progress');const bar=el('span');progress.append(bar);wrap.append(progress);
    const status = el('div','fm-status');status.setAttribute('aria-live','polite');wrap.append(status);
    const chosen = shuffle(cards).slice(0, Math.min(settings.rounds, cards.length));
    let round = 0, score = 0, hits = 0, misses = 0, streak = 0, lives = 3;
    let frame = 0, timer = 0, lastTime = 0, y = 0, current = null, finished = false;
    const previousFocus = document.activeElement;
    const state = {close: () => {cancelAnimationFrame(frame);clearTimeout(timer);root.remove();active=null;if(previousFocus && previousFocus.focus)previousFocus.focus();}};
    active = state;
    closeBtn.addEventListener('click',state.close);
    document.body.appendChild(root);
    closeBtn.focus();
    const updateHud = () => {
      hud.textContent = '';
      [['Ronde',`${Math.min(round+1,chosen.length)}/${chosen.length}`],['Score',score],['Levens','❤️'.repeat(lives)||'0'],['Reeks',streak]].forEach(([k,v])=>hud.append(el('span','',`${k}: ${v}`)));
      bar.style.width = `${Math.round(round/chosen.length*100)}%`;
    };
    function end() {
      if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(timer);board.textContent='';
      question.textContent='Spel afgelopen!';status.textContent='';
      const result={score,hits,misses,rounds:round,accuracy:round?Math.round(hits/round*100):0};
      const box=el('div','fm-result');
      box.append(el('h2','',`${score} punten 🎉`),el('p','',`${hits} goed · ${misses} fout · ${result.accuracy}% raak`));
      const again=el('button','fm-btn','Opnieuw spelen');
      again.addEventListener('click',()=>{state.close();start(input,options)});
      box.append(again);board.append(box);updateHud();
      if(typeof options.onFinish==='function')try{options.onFinish(result)}catch(e){console.error(e)}
    }
    function advance(correct) {
      if(finished||!current)return;
      cancelAnimationFrame(frame);current=null;
      if(correct){hits++;streak++;score+=100+Math.min(streak-1,5)*20;status.textContent='✅ Raak! + punten';}
      else{misses++;streak=0;lives--;status.textContent='❌ Gemist! Het juiste antwoord was: '+chosen[round].a.split('|')[0];}
      round++;updateHud();
      if(lives<=0||round>=chosen.length){timer=setTimeout(end,850);return}
      timer=setTimeout(next,850);
    }
    function next(){
      if(finished)return;
      board.textContent='';const c=chosen[round];
      question.textContent=c.q;
      const right=clean(c.a.split('|')[0]);
      const pool=shuffle(cards.filter(x=>norm(x.a.split('|')[0])!==norm(right)))
        .map(x=>clean(x.a.split('|')[0]));
      const answers=shuffle([right,...[...new Map(pool.map(x=>[norm(x),x])).values()].slice(0,3)]);
      if(answers.length<2){status.textContent='Te weinig verschillende antwoorden.';end();return}
      const buttons=answers.map(a=>{
        const b=el('button','fm-target',a);board.append(b);
        b.addEventListener('click',()=>advance(norm(a)===norm(right)));
        return b;
      });
      current={buttons};y=-64;lastTime=0;
      status.textContent='Schiet het juiste antwoord weg door erop te tikken!';updateHud();
      function tick(t){
        if(!current||finished)return;
        if(lastTime)y+=Math.min(.06,(t-lastTime)/1000)*settings.speed;
        lastTime=t;
        const spacing=65;
        buttons.forEach((b,i)=>{b.style.top=`${y+i*spacing}px`});
        if(y+(buttons.length-1)*spacing>board.clientHeight-54){advance(false);return}
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    updateHud();next();return true;
  }
  global.FlashMasterShooter={start,stop:()=>{if(active)active.close()},version:'1.0'};
})(window);
