import { skills } from "./content.js";
import { dayKey, mastered } from "./core.js";
import { difficulty } from "./revision.js";

const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const solo=e=>e.correct&&!e.skip&&!e.assisted;
const ways={field:"En atelier",input:"Écrire",choice:"Choisir",sortword:"Trier",blocks:"Construire",order:"Ordonner",exchange:"Regrouper"};
const ratio=list=>list.filter(solo).length+" / "+list.length;
export function varietyStats(state,now=Date.now()){
  const days=n=>{const d=new Date(now);d.setHours(0,0,0,0);return d.setDate(d.getDate()-n)};
  const since=days(6), before=days(13);
  const recent=state.history.filter(e=>e.at<=now+60000&&e.at>=before&&!e.probe&&!e.assessment&&!e.teach&&e.mission);
  const week=recent.filter(e=>e.at>=since), prior=recent.filter(e=>e.at<since);
  const tracked=week.filter(e=>Object.hasOwn(ways,e.gesture));
  const gestures=Object.entries(ways).map(([k,label])=>({label,n:tracked.filter(e=>e.gesture===k).length})).filter(row=>row.n);
  const rows=skills.filter(s=>state.skills[s.id].status==="seen").map(({id,name})=>{
    const sk=state.skills[id], samples=week.filter(e=>e.skill===id), last=state.history.findLast(e=>e.skill===id&&!e.probe&&!e.assessment&&!e.teach);
    const slip=difficulty(state.history,id,now);
    return {id,name,slip,samples,prior:prior.filter(e=>e.skill===id),last:last?.at,
      due:sk.due||0,mastered:mastered(sk,id),longAgo:last&&last.at<before};
  });
  const hands=week.filter(e=>["verification","entrainement","decouverte"].includes(e.scaffold));
  const letters=(state.world?.letters||[]).filter(e=>e.at>=since&&e.at<=now+60000);
  return {week,prior,gestures,tracked,rows,letters,hands,days:new Set(week.map(e=>dayKey(e.at))).size};
}
export function varietyReport(state,cases,now=Date.now(),village=""){
  const {week,prior,gestures,tracked,rows,letters,hands,days}=varietyStats(state,now);
  const worked=rows.filter(r=>r.samples.length).sort((a,b)=>b.samples.length-a.samples.length);
  const needs=rows.filter(r=>r.slip||r.due&&r.due<=now||r.longAgo)
    .sort((a,b)=>Number(!!b.slip)-Number(!!a.slip)||a.due-b.due).slice(0,3);
  const note=r=>r.slip?`Piste à vérifier sur plusieurs exemples · ${esc(r.slip.label)}. ${esc(r.slip.tip)}`:
    r.longAgo?"Aucun essai retrouvé depuis 14 jours. Proposer une courte révision.":"Le rappel est arrivé à échéance.";
  const next=r=>!r.due?"À observer":r.due<=now?"À revoir":new Date(r.due).toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
  return `<section class="panel rv-panel">
    <p class="eyebrow">Sur les sept derniers jours</p><h2>Comment elle révise</h2>
    ${week.length?`<div class="rv-stats"><div><strong>${days}</strong> jour${days>1?"s":""} de pratique</div><div><strong>${worked.length}</strong> ${worked.length===1?"notion travaillée":"notions travaillées"}</div><div><strong>${ratio(week)}</strong> sans aide</div></div>
    <p>${prior.length?"Sept jours précédents · "+ratio(prior)+" sans aide. Les notions et la difficulté peuvent changer.":"Pas encore de semaine de comparaison."}</p>`:"<p>Les réponses aux missions apparaîtront ici. Les bilans et les leçons au compagnon restent à part.</p>"}
    ${tracked.length?`<h3>Façons de répondre</h3><div class="rv-bars">${gestures.map(g=>`<div><span>${g.label}</span><meter min="0" max="${tracked.length}" value="${g.n}"></meter><b>${g.n}</b></div>`).join("")}</div>
    <p>Questions différentes · ${new Set(tracked.map(e=>e.fingerprint)).size} sur ${tracked.length}. Seuls les essais avec un format connu sont comptés.</p>`:""}
    ${hands.length?`<h3>Dans les ateliers</h3><p>Trouvés de tête avant de manipuler : ${hands.filter(e=>e.scaffold==="verification"&&solo(e)).length} · Corrigés en manipulant : ${hands.filter(e=>e.scaffold==="entrainement").length} · Découverts avec les objets : ${hands.filter(e=>e.scaffold==="decouverte").length}. Seules les réponses trouvées de tête comptent comme des réussites sans aide.</p>`:""}
    ${needs.length?`<h3>À essayer ensemble</h3>${needs.map(r=>`<div class="rv-tip"><b>${esc(r.name)}</b><p>${note(r)}</p><button class="small" data-action="digest-homework" data-id="${r.id}">Ajouter aux devoirs</button></div>`).join("")}`:""}
    ${worked.length?`<details><summary>Détail par notion</summary><p>Réussites sans aide sur le nombre d’essais, puis prochain rappel.</p>${worked.map(r=>`<div class="rv-line"><b>${esc(r.name)}</b><span>${ratio(r.samples)}${r.prior.length?" · avant "+ratio(r.prior):""}</span><small>${r.mastered?"Acquis · ":""}${next(r)}</small></div>`).join("")}</details>`:""}
    <h3>En explorant</h3><p>${esc(cases)}.</p>${village?`<p>Au village, les commandes font revoir en ce moment · ${esc(village)}.</p>`:""}
    <p>Courrier de Luna · ${letters.length?letters.filter(e=>e.alone).length+" / "+letters.length+" du premier coup sans indice cette semaine.":"Aucune lettre cette semaine."} Ces jeux restent hors évaluation.</p>
  </section>`;
}
