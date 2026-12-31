// L'ordre des notions reste distinct du choix de l'énoncé et de la maîtrise.
const day = 86400000;
export function variedPlan(state, pool, focus, priority, count, now) {
  const available = new Map(pool.map(s=>[s.id,s]));
  const ids = [...available.keys()];
  if (!ids.length) return priority ? Array(count).fill(priority) : [];
  const recent = state.history.filter(e=>!e.probe&&!e.teach).slice(-80);
  const last = new Map(recent.map((e,i)=>[e.skill,i]));
  const used = new Map(), queue=[];
  const need = new Map();
  for (const id of ids) {
    const s=state.skills[id], attempts=recent.filter(e=>e.skill===id).slice(-3);
    const latest=attempts.at(-1), age=latest?(now-latest.at)/day:30;
    // Faire revenir aussi les erreurs arrivées à échéance, sans noyer les autres notions.
    const due=s.due && s.due<=now, fragile=latest&&(!latest.correct||latest.assisted);
    // Une ou deux réponses ne disent presque rien : la notion revient vite pour confirmer.
    const thin=(s.evidence?.length||0)>0&&s.evidence.length<3&&age>=1;
    need.set(id,(due?9:0)+(thin?3:0)+(fragile?5:0)+(s.level<2?3:0)+Math.min(5,Math.max(0,age))+
      (focus.includes(id)?5:0)-(age<1&&!fragile?6:0));
  }
  for (let i=0;i<count;i++) {
    const prev=queue.at(-1), subject=available.get(prev)?.subject;
    const scheduled=priority&&prev!==priority&&i%3===0;
    let id=scheduled?priority:null;
    if(!id){
      const candidates=ids.filter(k=>ids.length===1||k!==prev);
      const target=focus[i];
      const score=k=>need.get(k)-12*(used.get(k)||0)
        -(queue.at(-2)===k?4:0)
        +(subject&&available.get(k).subject!==subject?5:0)
        +(target===k&&i%3!==2?6:0)
        -(priority===k&&(i+1)%3===0?18:0)
        -(i===0&&recent.at(-1)?.skill===k?6:0);
      // Conserver l'amorce personnalisée du bilan, puis ouvrir aux autres matières.
      id=i<2&&candidates.includes(target)&&target!==priority?target:
        candidates.sort((a,b)=>score(b)-score(a)||(last.get(a)??-1)-(last.get(b)??-1))[0];
    }
    queue.push(id);used.set(id,(used.get(id)||0)+1);
  }
  return queue;
}

// Une erreur ne fait pas reculer l'arrivée. On échange deux places ou on
// remplace une révision déjà prévue deux fois. Pas de changement de thème imposé.
export function revisit(s,id,pre) {
  if(s.imposed||s.adventure!==undefined||s.chapter!==undefined||!["normal","mini","weak","mix","discovery"].includes(s.mode))return;
  const q=s.queue, next=s.index+1;
  if(next>=q.length)return;
  if(pre&&pre!==id&&q[next]!==s.priority&&s.mixedPlan&&!(s.recalled||[]).includes(pre)){
    const pos=q.indexOf(pre,next);
    if(pos>=0)[q[next],q[pos]]=[q[pos],q[next]];
    else if(q.lastIndexOf(q[next])>next||q[next]===id)q[next]=pre;
    if(q[next]===pre){
      s.recalled=[...(s.recalled||[]),pre];
      return pre;
    }
  }
  if(!s.mixedPlan||next+1>=q.length)return;
  const future=q.indexOf(id,next);
  if(future===next&&id!==s.priority){
    const j=q.findIndex((v,i)=>i>next&&v!==id&&v!==s.priority);
    if(j>=0)[q[next],q[j]]=[q[j],q[next]];
  }else if(future===-1){
    const j=q.findIndex((v,i)=>i>next&&q.indexOf(v)<i&&v!==s.priority);
    if(j>=0)q[j]=id;
  }
}
