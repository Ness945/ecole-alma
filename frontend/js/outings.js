// Les rayons référencent le catalogue commun. Les commandes sont des jeux gratuits.
export const shops = [
  ["La penderie","robe","robe cire fee astronaute bonnet fleurs couronne paille","robe bonnet cire","Habille les mannequins"],
  ["Animalerie","panier_osier","panier_osier panier_nuage panier_royal pelote cerceau tunnel fish feeder","pelote panier_osier cerceau","Prépare les paniers"],
  ["Jardinerie","arche","plante cactus arche fontaine champignons lanterne pot palm oak fir","soleil pivoine lilas","Compose le bouquet"],
  ["Boulangerie","pain","cake cuisine table terrasse","pain muffin miel","Rends la monnaie"],
  ["Jouets","panda","panda maisonnette swing jump radio piano scope","panda maisonnette radio","Range les jouets"],
  ["Mobilier","fauteuil","fauteuil etagere desk easel veilleuse lampadaire tapis_etoile lit banc","tabouret fauteuil veilleuse","Calcule la commande"],
  ["Le goûter","muffin","cuisine cake terrasse table tapis","pomme muffin berry","Sers le goûter"]
].map(([name,art,shelf,goods,task],index)=>({name,art,shelf:shelf.split(" "),goods:goods.split(" "),task,index,x:2.65+3.45*index}));
export const produce = ["orangeFish","blueFish","pinkFish","pomme","verte","pain","muffin","miel","soleil","pivoine","lilas"];
export const trips = {
  lagoon:[["Pêche en couleurs","orangeFish","fish"],["Le grand large","boat","route"],["Mon château de sable","castle","build"]],
  grove:[["Le verger","oak","pick"],["Le miel des fleurs","hive","route"],["La ronde des hiboux","owl","echo"]],
  frost:[["La piste de luge","sled","route"],["Mon bonhomme de neige","snowman","build"],["La pêche du manchot","penguin","serve"]],
  sky:[["Mission Saturne","rocket","route"],["La mémoire des étoiles","moon","echo"],["Les nuages arc-en-ciel","rainbow","color"]]
};
export const stampIds = [...shops.map(s=>"shop"+s.index),...Object.keys(trips).flatMap(k=>trips[k].map((_,i)=>k+"-"+i))];
export const validStamps = list=>stampIds.filter(id=>Array.isArray(list)&&list.includes(id));
export const objectTrips = Object.fromEntries(Object.entries(trips).flatMap(([k,games])=>games.map(([,art],i)=>[art,k+"-"+i])));
export const trails = {
  lagoon:["boat","shell","palm","beacon","Évite les palmiers et rapporte les 3 coquillages au phare."],
  grove:["bee","pivoine","oak","hive","Visite les 3 fleurs et apporte le nectar à la ruche."],
  frost:["sled","gift","fir","cabin","Ramasse les 3 cadeaux et glisse jusqu’au chalet."],
  sky:["rocket","etoile","moon","planet","Attrape les 3 étoiles avant de rejoindre Saturne."]
};
// Les quatre chemins sont accessibles dans les deux sens, sans chronomètre.
export const boards = [
  [".*#..",".*#..","#...#","..#*.","....."],
  ["..*..",".##..","*..#.","#.*..","...#."],
  [".*...","..##.",".#.*.","*..#.","....."],
  ["..#..","*...#",".##*.","...#.","..*.."]
];
export function trailStep(board,from,to){
  return Number.isInteger(to)&&to>=0&&to<25&&board[Math.floor(to/5)][to%5]!=="#"&&
    Math.abs(from%5-to%5)+Math.abs(Math.floor(from/5)-Math.floor(to/5))===1;
}


export const souvenirs=["rue","lagoon","grove","frost","sky"].map((zone,i)=>({
  zone,id:"prix_"+zone,name:["Panda des marchands","Voilier miniature","Hibou du bois","Petit bonhomme de neige","Fusée miniature"][i],
  need:stampIds.filter(k=>k.startsWith(zone==="rue"?"shop":zone+"-"))
}));
export const earned=(w,id)=>souvenirs.find(s=>s.id===id)?.need.every(k=>w?.stamps?.includes(k))??false;
