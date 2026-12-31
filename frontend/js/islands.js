// Les repères sont aussi des points de passage protégés lors de la décoration.
// Le trésor ramassé laisse place à un petit atelier. On réutilise sa position libre.
const workshops = {
  lagoon:[["boat","sharing"],["beacon","reading"],["chest","doubles"]],
  grove:[["mushome","noun"],["bee","plural"],["hive","synonyms"]],
  frost:[["cabin","clock"],["sled","order"],["penguin","duration"]],
  sky:[["rocket","hundreds"],["balloon","sentence"],["owl","present_er"]]
};
export const islandWorkshop=(scene,key)=>workshops[scene]?.[Number(key.slice(-1))];
export const islands = {
  lagoon: { ground:"#e9cd8c", name:"Baie des perles", short:"Ma plage", gem:"Perle", spots:[[2,3],[13,5],[4,10]] },
  grove: { ground:"#8cc748", name:"Bois des lucioles", short:"Mon bois", gem:"Ambre", spots:[[13,3],[2,8],[11,10]] },
  frost: { ground:"#cbe0ea", name:"Mont Flocon", short:"Ma montagne", gem:"Cristal", spots:[[4,4],[12,3],[13,10]] },
  sky: { ground:"#ecd4de", name:"Île des songes", short:"Mes nuages", gem:"Étoile", spots:[[2,6],[11,3],[6,10]] }
};
export const countFound = (w,id) => islands[id].spots.filter((_,i)=>w.found?.includes(id+i)).length;
export const validFinds = Object.entries(islands).flatMap(([id,v])=>v.spots.map((_,i)=>id+i));
const light = [0.8,2.6,"255,211,113"];
const groups = {
  lagoon:[
    ["shell","Coquille rose",3,.74],["starfish","Étoile de mer",5,.82],["buoy","Bouée cerise",7,1],
    ["palm","Cocotier",14,1.65],["boat","Petit voilier",12,1.45],["umbrella","Parasol rayé",16,1.72],
    ["castle","Château de sable",18,1.52],["beacon","Phare marin",26,1.32,light],["chest","Coffre pirate",20,1.1]],
  grove:[
    ["acorn","Gland doré",3,.65],["snail","Escargot bleu",5,.95],["berry","Fraise géante",8,.9],
    ["hive","Ruche à miel",12,1.2],["owl","Hibou du soir",14,1.06],["mushome","Maison des fées",24,1.62,light],
    ["tent","Tente de scout",18,1.8],["fire","Feu de camp",16,1.12,light],["oak","Pommier",21,1.94]],
  frost:[
    ["fir","Petit sapin",4,1.32],["penguin","Bébé manchot",7,.88],["gift","Cadeau rubis",8,.9],
    ["snowman","Bonhomme de neige",10,1.16],["ice","Glace magique",12,1.25,[.7,3,"109,244,255"]],
    ["sled","Luge rouge",14,1.35],["igloo","Igloo",18,1.85],["cabin","Chalet",27,1.78,light],["bear","Ourson polaire",20,1.18]],
  sky:[
    ["moon","Lune de miel",4,.94,light],["cloud","Petit nuage",6,1.16],["planet","Saturne",10,1.25],
    ["rocket","Fusée",15,1.28],["rainbow","Arc-en-ciel",19,1.78],["balloon","Montgolfière",24,1.52],
    ["ufo","Soucoupe",16,1.48,[.5,2.8,"160,255,194"]],["cat","Chat cosmique",12,1],["tower","Tour des rêves",28,1.48,light]],
  in:[["panda","Peluche panda",4,.78],["fish","Aquarium",10,1.18,[.6,2,"105,224,255"]],["radio","Petite radio",8,.81],["cake","Gâteau de fête",6,.84],["piano","Mon piano",20,1.42]],
  out:[["duck","Caneton",3,.78],["cactus","Cactus fleuri",5,.8],["mill","Moulin",22,1.56],["bee","Abeille",6,.82],["pumpkin","Citrouille",9,1,light]]
};
export const extras = Object.entries(groups).flatMap(([tab,items])=>items.map(([id,name,price,w,light])=>({id,art:id,tab,name,price,w,d:Math.min(.88,w*.54),light})));

