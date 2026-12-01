export function normalize(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/\btaco bell\b/g,'').replace(/&/g,' and ').replace(/\bfive\b/g,'5').replace(/\bseven\b/g,'7')
    .replace(/[^a-z0-9]/g,'');
}
export function distance(a,b) {
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++) {const next=[i];for(let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];
}
export function matchAnswer(input,answers) {
 const value=normalize(input);if(!value)return null;
 const exact=answers.find(a=>[a.name,...a.aliases].some(s=>normalize(s)===value));if(exact)return exact;
 const candidates=answers.filter(a=>[a.name,...a.aliases].some(s=>{const n=normalize(s);return n.length>=6 && value.length>=6 && distance(n,value)<=(n.length>=14?2:1);}));
 return candidates.length===1?candidates[0]:null;
}
export function shuffle(items,random=Math.random) {const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function selectRound(questions,recent=[],random=Math.random) {
 const unseen=shuffle(questions.filter(q=>!recent.includes(q.id)),random);
 const old=shuffle(questions.filter(q=>recent.includes(q.id)),random);
 return [...unseen,...old].slice(0,7);
}
export function rarity(score){return score>=85?'Deep cut':score>=60?'Extra spicy':score>=35?'Fan favorite':'Classic';}
export function rank(score){return score>=560?'Bell legend':score>=420?'Sauce boss':score>=280?'Drive-thru regular':score>=140?'Late-night enthusiast':'Fresh to the Bell';}
