// Récits originaux de « Je lis une histoire ». Chaque paragraphe est une liste de phrases ; les phrases sont numérotées à partir de 0.
// Une question : t (sorte), q (question), a (réponses, la bonne en premier ; pour « order », les événements dans l'ordre),
// p (phrases qui prouvent, la plus parlante en premier ; pour « order », la phrase de chaque événement), h (aide sans la réponse), w (explication).
const ask = (t) => (q, a, p, h, w) => ({ t, q, a, p, h, w });
const info = ask("info"), who = ask("pronoun"), infer = ask("infer"), word = ask("word");
const order = (a, p, h) => ({ t: "order", q: "Remets l’histoire dans l’ordre.", a, p, h, w: "" });
export const tales = [
  /* Niveau 1 : environ 40 mots */
  {
    id: "bonnet", level: 1, title: "Le bonnet qui bouge", kind: "À la maison", icon: "🧶",
    text: [
      ["Ce matin, Zoé cherche son bonnet rouge.", "Elle regarde sous le lit, mais il n’y est pas."],
      ["Soudain, un bonnet rouge traverse la cuisine !", "Zoé le suit sur la pointe des pieds."],
      ["Derrière la porte, elle soulève le bonnet.", "Dessous, son chaton Moustache la regarde et miaule."],
    ],
    q: [
      info("Où Zoé cherche-t-elle d’abord ?", ["sous le lit", "dans la cuisine", "derrière la porte"], [1], "Relis le tout début de l’histoire.", "Zoé commence par regarder sous le lit. La cuisine et la porte viennent après."),
      who("« Zoé le suit. » Que suit Zoé ?", ["le bonnet rouge", "le lit", "la cuisine"], [2], "Relis juste avant : qu’est-ce qui passe devant Zoé ?", "Le petit mot « le » remplace « un bonnet rouge ». C’est lui qui traverse la cuisine."),
      infer("Pourquoi le bonnet bouge-t-il ?", ["Un chaton est caché dessous.", "Le vent le pousse.", "Zoé le tire avec un fil."], [5], "Que découvre Zoé à la fin ?", "Moustache était sous le bonnet. En marchant, il le faisait bouger."),
      order(["Zoé regarde sous le lit.", "Le bonnet traverse la cuisine.", "Zoé trouve son chaton."], [1, 2, 5], "Cherche d’abord ce que fait Zoé au début."),
    ],
  },
  {
    id: "dragon", level: 1, title: "Le dragon enrhumé", kind: "Magie", icon: "🐉",
    text: [
      ["Un petit dragon est enrhumé.", "Quand il éternue, des bulles sortent de son nez !"],
      ["Les villageois ont peur et ferment leurs volets.", "Seule Lili ouvre sa fenêtre.", "« Tes bulles sont très jolies ! » crie la petite fille."],
      ["Alors le dragon sourit et éternue encore, exprès pour elle."],
    ],
    q: [
      info("Qu’est-ce qui sort du nez du dragon ?", ["des bulles", "des flammes", "de la fumée"], [1], "Que se passe-t-il quand il éternue ?", "Ce dragon ne crache pas de feu : il fait des bulles !"),
      word("« Un petit dragon est enrhumé. » Que veut dire « enrhumé » ?", ["Il a un rhume.", "Il est en colère.", "Il est très fort."], [1], "Que fait souvent le nez de ce dragon ?", "Le dragon éternue : c’est un signe de rhume."),
      who("« … exprès pour elle. » Qui est « elle » ?", ["Lili", "une villageoise qui a peur", "la maman du dragon"], [4, 3], "Qui vient de parler au dragon ?", "« Elle », c’est la petite fille à la fenêtre : Lili."),
      infer("Pourquoi le dragon éternue-t-il encore à la fin ?", ["pour faire plaisir à Lili", "pour faire peur au village", "pour ouvrir les volets"], [5, 4], "Que pense Lili des bulles ?", "Lili aime les bulles. Le dragon sourit et en refait, exprès pour elle."),
    ],
  },
  {
    id: "lune", level: 1, title: "Un caillou pour Papi", kind: "Espace", icon: "🚀",
    text: [
      ["La fusée de Nino se pose sur la Lune.", "Le petit astronaute sort et saute très haut."],
      ["Il ramasse un caillou gris et le glisse dans sa poche.", "Puis il remonte vite, car le dîner est prêt."],
      ["« Alors, ce voyage ? » demande Papi en ouvrant le grand carton."],
    ],
    q: [
      info("Que ramasse Nino ?", ["un caillou gris", "un drapeau", "une étoile"], [2], "Que met-il dans sa poche ?", "Nino glisse un caillou gris dans sa poche."),
      who("« Il ramasse un caillou gris. » Qui est « Il » ?", ["Nino", "Papi", "un ami de Nino"], [1, 0], "Relis juste avant : qui vient de sauter ?", "« Il », c’est le petit astronaute. Et cet astronaute, c’est Nino."),
      infer("Avec quoi Nino a-t-il fait sa fusée ?", ["un grand carton", "une couverture", "des chaises"], [4], "Relis la fin : où est Nino quand Papi arrive ?", "Papi ouvre le grand carton où se trouve Nino. Nino jouait à voyager dans l’espace !"),
      order(["Nino saute très haut.", "Nino ramasse un caillou.", "Papi ouvre le carton."], [1, 2, 4], "Que fait Nino juste après son arrivée ?"),
    ],
  },
  {
    id: "souris", level: 1, title: "Une souris dans l’assiette", kind: "Recette", icon: "🍐",
    text: [
      ["Il te faut une demi-poire, deux raisins secs et un brin de menthe."],
      ["Pose la poire sur une assiette, côté plat dessous.", "Place les raisins du côté pointu : ce sont les yeux.", "Derrière, ajoute le brin de menthe : c’est la queue."],
      ["Montre ta souris, puis croque-la !"],
    ],
    q: [
      info("Avec quoi fait-on les yeux ?", ["les raisins secs", "la menthe", "la poire"], [2], "Cherche le mot « yeux » dans la recette.", "Les deux raisins secs font les deux yeux."),
      word("« Un brin de menthe » : qu’est-ce que c’est ?", ["une petite tige", "un gros bonbon rond", "un verre de sirop"], [3], "Quelle partie de la souris fait-on avec ce brin ?", "Le brin sert de queue : c’est une petite tige, longue et fine."),
      order(["On pose la poire.", "On place les raisins.", "On ajoute la menthe."], [1, 2, 3], "Par quoi faut-il commencer ? Regarde ce qu’on met dans l’assiette."),
      infer("À quoi sert ce texte ?", ["à préparer un goûter rigolo", "à soigner une souris", "à dessiner une souris"], [4, 0], "Que fait-on avec cette souris, tout à la fin ?", "On croque la souris à la fin. C’est une recette avec des fruits !"),
    ],
  },
  {
    id: "luciole", level: 1, title: "La petite lumière", kind: "Une nuit", icon: "🌙",
    text: [
      ["Tom n’arrive pas à dormir, car sa chambre est trop noire."],
      ["Une luciole entre et se pose sur le réveil.", "Elle brille doucement, comme une petite lampe.", "Tom la regarde, bâille, puis ferme les yeux."],
      ["Au matin, la luciole est partie, mais Tom n’a plus peur du noir."],
    ],
    q: [
      info("Où se pose la luciole ?", ["sur le réveil", "sur une lampe", "sur le lit"], [1], "Relis le moment où elle entre.", "La luciole se pose sur le réveil. Elle brille comme une lampe, mais il n’y a pas de lampe."),
      who("« Elle brille doucement. » Qui est « Elle » ?", ["la luciole", "la chambre", "la lune"], [1], "Relis juste avant : qui vient d’entrer ?", "« Elle » remplace « une luciole »."),
      infer("Que fait Tom quand il ferme les yeux ?", ["Il s’endort.", "Il joue à cache-cache.", "Il pleure."], [3, 4], "Que fait Tom juste avant de fermer les yeux ?", "Tom bâille, puis ferme les yeux : le sommeil arrive enfin."),
      order(["La luciole entre.", "Tom ferme les yeux.", "La luciole est partie."], [1, 3, 4], "Au début, la chambre est toute noire. Que se passe-t-il ensuite ?"),
    ],
  },
  /* Niveau 2 : environ 70 mots */
  {
    id: "lettre", level: 2, title: "Une lettre de la mer", kind: "Lettre", icon: "💌",
    text: [
      ["Chère Mamie,"],
      ["Je suis arrivée hier chez Tonton Paul, au bord de la mer.", "Ce matin, j’ai ramassé vingt coquillages avec ma cousine Inès."],
      ["Après le repas, une grosse vague a renversé mon château de sable.", "J’étais triste, mais Inès m’a aidée à le reconstruire.", "Il est encore plus beau que le premier !"],
      ["Je t’ai gardé le coquillage le plus brillant.", "Il voyage avec cette lettre, bien caché dans du coton."],
      ["Gros bisous,", "Maya"],
    ],
    q: [
      info("Où est Maya quand elle écrit ?", ["chez Tonton Paul", "chez Mamie", "à la montagne"], [1], "Relis la première phrase, après « Chère Mamie ».", "Maya est chez Tonton Paul, au bord de la mer. Mamie, elle, va recevoir la lettre."),
      word("« Une vague a renversé mon château. » Que veut dire « renversé » ?", ["fait tomber", "décoré", "protégé"], [3, 4], "Qu’a fait Maya avec son château, après la vague ?", "La vague a fait tomber le château : il a fallu le reconstruire."),
      order(["Maya arrive au bord de la mer.", "Elle ramasse des coquillages.", "Une vague renverse le château.", "Inès aide Maya."], [1, 2, 3, 4], "Cherche les mots « hier », « ce matin » et « après le repas »."),
      who("« Il est encore plus beau que le premier. » Qui est « Il » ?", ["le nouveau château", "le coquillage", "Tonton Paul"], [4, 3], "Relis juste avant : qu’est-ce que Maya et Inès ont refait ?", "« Il », c’est le château que Maya et Inès ont reconstruit."),
      infer("Que va trouver Mamie avec la lettre ?", ["un coquillage", "un dessin", "une photo de Maya"], [7, 6], "Qu’est-ce qui voyage avec la lettre ?", "Maya a gardé un coquillage pour Mamie. Il voyage dans du coton."),
    ],
  },
  {
    id: "ecureuil", level: 2, title: "L’écureuil roux", kind: "Documentaire", icon: "🐿️",
    text: [
      ["L’écureuil roux vit dans les arbres de la forêt.", "Il construit son nid avec des branches et de la mousse.", "Sa queue touffue l’aide à garder l’équilibre quand il saute."],
      ["En automne, il cache des noisettes dans la terre.", "En hiver, il sort de son nid pour manger ses réserves.", "Mais il oublie parfois ses cachettes."],
      ["Au printemps, des noisettes oubliées se mettent à pousser.", "Sans le savoir, l’écureuil plante des arbres !"],
    ],
    q: [
      info("Avec quoi l’écureuil construit-il son nid ?", ["des branches et de la mousse", "des noisettes et de la terre", "des plumes et de la laine"], [1], "Cherche le mot « nid » au début du texte.", "Le nid est fait de branches et de mousse."),
      info("À quoi sert sa queue quand il saute ?", ["à garder l’équilibre", "à attraper des noisettes", "à creuser la terre"], [2], "Cherche la phrase qui parle de sa queue.", "Sa queue touffue l’aide à ne pas tomber."),
      word("« Il sort pour manger ses réserves. » Que sont ses réserves ?", ["la nourriture gardée pour plus tard", "les feuilles tombées des arbres", "les branches de son nid"], [3, 4], "Qu’a-t-il préparé en automne ?", "En automne, l’écureuil cache des noisettes. Il les mange en hiver : ce sont ses réserves."),
      order(["Il cache des noisettes.", "Il mange ses réserves.", "Des noisettes se mettent à pousser."], [3, 4, 6], "Cherche les noms des saisons."),
      infer("Comment l’écureuil fait-il pousser des arbres ?", ["Il oublie des noisettes dans la terre.", "Il arrose les petites plantes.", "Il plante des branches."], [6, 5, 7], "Que deviennent les cachettes qu’il ne retrouve pas ?", "Il oublie des noisettes sous la terre. Au printemps, elles poussent."),
    ],
  },
  {
    id: "savon", level: 2, title: "La planète blanche", kind: "Espace", icon: "🪐",
    text: [
      ["La capitaine Awa atterrit sur une planète toute blanche.", "Elle croit marcher dans la neige.", "Pourtant, il ne fait pas froid et le sol sent bon."],
      ["Tilt, son robot, glisse et tombe sur le derrière.", "Des centaines de bulles s’envolent autour de lui !", "Awa éclate de rire : cette planète est en savon !"],
      ["Au retour, elle découvre que sa vieille fusée brille comme neuve.", "« La prochaine fois, dit Tilt, j’apporte une éponge ! »"],
    ],
    q: [
      info("Qui tombe en glissant ?", ["le robot Tilt", "la capitaine Awa", "un habitant de la planète"], [3], "Cherche les mots « glisse et tombe ».", "C’est Tilt, le robot d’Awa, qui glisse."),
      infer("Quel indice montre que ce n’est pas de la neige ?", ["Il ne fait pas froid.", "Le sol est tout blanc.", "Awa marche sur le sol."], [2], "Comment est la neige quand on la touche ?", "La neige est froide. Ici, il ne fait pas froid et le sol sent bon."),
      who("« Des bulles s’envolent autour de lui. » Qui est « lui » ?", ["Tilt", "Awa", "un habitant de la planète"], [3], "Relis juste avant : qui vient de tomber ?", "« Lui », c’est Tilt, qui vient de tomber dans le savon."),
      order(["Awa croit marcher dans la neige.", "Tilt glisse et tombe.", "Des bulles s’envolent.", "Awa retrouve sa fusée brillante."], [1, 3, 4, 6], "Que pense Awa en arrivant ?"),
      infer("Pourquoi la fusée brille-t-elle à la fin ?", ["Le savon l’a lavée.", "Awa l’a repeinte.", "C’est une autre fusée."], [5, 6], "Sur quoi la fusée était-elle posée ?", "La vieille fusée était posée sur une planète en savon. La voilà toute propre !"),
    ],
  },
  {
    id: "marelle", level: 2, title: "La marelle", kind: "À l’école", icon: "🖍️",
    text: [
      ["Lundi, une nouvelle élève arrive dans la classe de Sami.", "Elle s’appelle Noor et ne parle pas encore français.", "À la récréation, elle reste seule près du mur."],
      ["Sami ne sait pas quoi lui dire.", "Alors il prend une craie et dessine une marelle.", "Il lance un caillou, saute, puis tend le caillou à Noor.", "Elle sourit et saute à son tour."],
      ["Le lendemain, Noor attend Sami dans la cour.", "Dans sa main, il y a une craie bleue."],
    ],
    q: [
      info("Que dessine Sami ?", ["une marelle", "un mur", "un bonhomme"], [4], "Que fait Sami avec sa craie ?", "Sami dessine une marelle pour jouer avec Noor."),
      who("« Sami ne sait pas quoi lui dire. » À qui veut-il parler ?", ["à Noor", "à la maîtresse", "à son frère"], [2, 1, 0], "Qui est toute seule à la récréation ?", "« Lui » remplace Noor, la nouvelle élève qui reste seule."),
      infer("Pourquoi Sami ne sait-il pas quoi dire à Noor ?", ["Elle ne parle pas encore français.", "Elle a mal à la gorge.", "La maîtresse demande le silence."], [1], "Que sait-on de Noor au début ?", "Noor ne parle pas encore français. Mais on peut jouer sans se parler !"),
      word("« Elle saute à son tour. » Que veut dire « à son tour » ?", ["Elle saute après Sami.", "Elle saute en tournant.", "Elle saute d’une tour."], [5, 6], "Qui a sauté en premier ?", "Sami saute, puis il donne le caillou à Noor. C’est à elle de sauter."),
      infer("À la fin, que veut sûrement faire Noor ?", ["dessiner une marelle avec Sami", "écrire au tableau de la classe", "rester seule près du mur"], [8, 7], "Que tient Noor dans sa main ?", "Noor attend Sami avec une craie : elle veut encore jouer avec lui."),
    ],
  },
  {
    id: "nuage", level: 2, title: "La graine de nuage", kind: "Magie", icon: "☁️",
    text: [
      ["Au marché, Malo achète une graine toute légère.", "« C’est une graine de nuage », murmure la vendeuse."],
      ["Il la plante dans un pot et l’arrose chaque jour.", "Une semaine plus tard, un petit nuage flotte au-dessus du pot.", "Malo est ravi : il rit et danse."],
      ["Un soir, le nuage devient gris et il pleut sur le tapis.", "« Tu te sens seul ? » demande Malo.", "Il ouvre la fenêtre et le nuage rejoint les autres."],
      ["Depuis, quand il pleut, Malo sort dire bonjour à son ami."],
    ],
    q: [
      info("Où Malo achète-t-il la graine ?", ["au marché", "à l’école", "dans la forêt"], [0], "Relis le tout début.", "Malo achète la graine au marché."),
      who("« Il la plante dans un pot. » Que plante Malo ?", ["la graine", "une fleur", "une branche"], [1, 0], "Relis juste avant : qu’a-t-il acheté ?", "« La » remplace la graine de nuage."),
      word("« Malo est ravi. » Que veut dire « ravi » ?", ["très content", "très fatigué", "très inquiet"], [4], "Que fait Malo dans la même phrase ?", "Malo rit et danse : il est très content."),
      infer("Pourquoi Malo ouvre-t-il la fenêtre ?", ["pour que le nuage retrouve les autres", "parce qu’il a trop chaud", "pour attraper un autre nuage"], [6, 7], "Que demande Malo au nuage, juste avant ?", "Malo pense que le nuage se sent seul. Il le laisse partir avec les autres nuages."),
      order(["Malo achète une graine.", "Malo arrose la graine.", "Un nuage flotte dans la maison.", "Le nuage part par la fenêtre."], [0, 2, 3, 7], "Pour avoir un nuage, que faut-il d’abord ?"),
    ],
  },
  /* Niveau 3 : environ 110 mots */
  {
    id: "chaussettes", level: 3, title: "L’affaire des chaussettes", kind: "Enquête", icon: "🔎",
    text: [
      ["Chez Léonie, les chaussettes disparaissent.", "Lundi, une rayée manque ; mardi, c’est une verte.", "Léonie sort son carnet et mène l’enquête."],
      ["Premier suspect : son frère Hugo.", "Mais il cherche lui aussi sa chaussette, un pied nu.", "Deuxième suspect : le chien Pacha.", "Dans son panier, Léonie ne trouve qu’un vieil os."],
      ["Près de la machine à laver, elle remarque des miettes de fromage et un petit trou dans le mur.", "Elle éclaire le trou avec sa lampe.", "Au fond, trois souriceaux dorment dans un nid très doux, rayé et vert."],
      ["Léonie referme son carnet en souriant.", "Le soir, elle dépose une autre chaussette devant le trou, car l’hiver est froid."],
    ],
    q: [
      info("Que trouve Léonie dans le panier de Pacha ?", ["un vieil os", "une chaussette", "du fromage"], [6], "Cherche le mot « panier ».", "Il n’y a qu’un vieil os : Pacha n’a pas pris les chaussettes."),
      word("« Trois souriceaux dorment. » Que sont des souriceaux ?", ["des bébés souris", "des petits oiseaux", "des petits chiens"], [9, 7], "Qui aime le fromage et passe par un petit trou ?", "Le fromage, le petit trou, le nid : ce sont des bébés souris."),
      infer("Qu’est devenue la chaussette verte ?", ["un nid pour les souris", "un jouet pour Pacha", "un cadeau pour Hugo"], [9], "Continue l’histoire : où voit-on encore du vert ?", "Le nid est rayé et vert, comme les deux chaussettes disparues."),
      order(["Léonie pense à son frère.", "Elle regarde dans le panier du chien.", "Elle éclaire le trou.", "Elle dépose une chaussette."], [3, 6, 8, 11], "Cherche les mots « premier suspect » et « deuxième suspect »."),
      infer("Pourquoi Léonie dépose-t-elle une chaussette ?", ["pour que les souriceaux aient chaud", "pour attraper les souriceaux", "pour boucher le trou"], [11], "Relis la toute dernière phrase : quel temps fait-il ?", "L’hiver est froid. Léonie offre une chaussette pour réchauffer les souriceaux."),
    ],
  },
  {
    id: "tomate", level: 3, title: "Allô, la Terre ?", kind: "Espace", icon: "🛰️",
    text: [
      ["Depuis trois mois, Anouk vit dans une station, loin au-dessus de la Terre.", "Chaque soir, elle arrose Gaston, son plant de tomates.", "C’est le seul être vert à bord, alors elle lui parle comme à un ami."],
      ["Un matin, toutes les lumières s’éteignent.", "Dans l’obscurité, Anouk allume sa lampe et cherche la panne.", "Elle répare un fil, puis un autre.", "Enfin, la lumière revient !"],
      ["Mais Gaston a eu froid : ses feuilles pendent tristement.", "Anouk l’enveloppe dans son pull et lui chante une chanson."],
      ["Le lendemain, elle se réveille et pousse un cri de joie.", "Au milieu des feuilles brille une petite boule rouge.", "« Allô, la Terre ? Nous sommes deux, et tout va bien ! »"],
    ],
    q: [
      info("Depuis combien de temps Anouk vit-elle dans la station ?", ["trois mois", "trois jours", "un an"], [0], "Relis la première phrase.", "Anouk vit dans la station depuis trois mois."),
      word("« Dans l’obscurité, Anouk allume sa lampe. » Que veut dire « l’obscurité » ?", ["le noir", "le froid", "le bruit"], [3, 4], "Qu’est-il arrivé aux lumières ?", "Les lumières sont éteintes : il fait noir. Anouk a besoin de sa lampe."),
      who("« Anouk l’enveloppe dans son pull. » Qui Anouk enveloppe-t-elle ?", ["Gaston", "Anouk", "un autre astronaute"], [7], "Relis juste avant : qui a eu froid ?", "« L’ » remplace Gaston, le plant de tomates qui a eu froid."),
      order(["Les lumières s’éteignent.", "Anouk répare des fils.", "Anouk met son pull autour de Gaston.", "Une petite boule rouge apparaît."], [3, 5, 8, 10], "Quel problème arrive un matin ?"),
      infer("Quelle est la petite boule rouge ?", ["une tomate", "une lampe", "une planète"], [10, 1], "Où se trouve cette boule ? Et quelle plante est Gaston ?", "Gaston est un plant de tomates. Sa première tomate est arrivée !"),
    ],
  },
  {
    id: "potion", level: 3, title: "La potion ratée", kind: "Magie", icon: "🧪",
    text: [
      ["Prune est une jeune sorcière, mais ses potions ratent toujours.", "Aujourd’hui, elle veut fabriquer une potion pour voler.", "Elle verse trois gouttes de rosée, une plume et du miel dans son chaudron.", "Elle remue, goûte une cuillère et attend.", "Rien ne se passe !"],
      ["Déçue, elle vide le chaudron dans l’herbe et rentre bouder.", "Soudain, elle entend des cris joyeux dehors.", "Au-dessus du toit, dix escargots volent en faisant la course !", "« Merci ! crie le plus vieux, nous allons enfin vite ! »"],
      ["Prune rit si fort qu’elle en oublie d’être triste.", "Sa potion n’est pas ratée : elle marche seulement pour les escargots.", "Elle accroche une pancarte : « École de vol pour escargots »."],
    ],
    q: [
      info("Que met Prune dans son chaudron ?", ["de la rosée, une plume et du miel", "de l’herbe, une plume et du lait", "de la rosée, un escargot et du miel"], [2], "Cherche ce que Prune verse dans le chaudron.", "Prune verse de la rosée, une plume et du miel."),
      word("« Déçue, elle rentre bouder. » Que veut dire « déçue » ?", ["triste, car elle espérait mieux", "contente de son travail", "pressée de rentrer jouer"], [4, 9, 5], "Est-ce que sa potion l’a fait voler ?", "Prune espérait voler, mais rien ne se passe. Elle est triste : elle est déçue."),
      infer("Comment les escargots ont-ils eu la potion ?", ["Prune l’a versée dans l’herbe.", "Ils sont montés dans le chaudron.", "Prune leur en a donné une cuillère."], [5], "Que fait Prune du chaudron avant de rentrer ?", "Prune vide le chaudron dans l’herbe. C’est là que les escargots l’ont trouvée."),
      who("« Nous allons enfin vite ! » Qui est « nous » ?", ["les escargots", "les sorcières", "les voisins"], [7], "Qui fait la course au-dessus du toit ?", "C’est le plus vieux des escargots qui parle pour tous les autres."),
      order(["Prune goûte la potion.", "Prune vide le chaudron.", "Les escargots volent.", "Prune accroche une pancarte."], [3, 5, 7, 11], "Que fait Prune juste après avoir remué ?"),
    ],
  },
  {
    id: "banc", level: 3, title: "Le livre du banc", kind: "Amitié", icon: "📕",
    text: [
      ["Chaque mercredi, Jules passe devant un banc où lit un vieux monsieur.", "Ils se disent bonjour, et c’est tout."],
      ["Un mercredi, le banc est vide.", "Un livre est resté là, sous la pluie.", "Jules le glisse sous son manteau et court jusqu’à la boulangerie.", "« C’est le livre de monsieur Kofi ! dit la boulangère. Il habite au numéro huit. »"],
      ["Devant la porte, Jules hésite, puis il sonne.", "Le vieux monsieur ouvre, un mouchoir à la main et le nez tout rouge.", "Quand il voit son livre, ses yeux pétillent de joie.", "« Il me manquait la fin ! » dit-il."],
      ["Comme sa voix est fatiguée, c’est Jules qui lit les dernières pages.", "Le mercredi suivant, sur le banc, il y a deux lecteurs."],
    ],
    q: [
      info("Qui dit à Jules où habite monsieur Kofi ?", ["la boulangère", "un voisin", "la maîtresse"], [5], "Où court Jules avec le livre ?", "La boulangère reconnaît le livre et donne le numéro de la maison."),
      who("« Jules le glisse sous son manteau. » Que glisse Jules ?", ["le livre", "le banc", "un pain"], [3], "Relis juste avant : que trouve-t-il sous la pluie ?", "« Le » remplace le livre. Jules le protège de la pluie."),
      word("« Jules hésite, puis il sonne. » Que veut dire « hésite » ?", ["Il attend, car il n’ose pas tout de suite.", "Il s’en va en courant.", "Il crie très fort."], [6], "Que fait Jules après avoir hésité ?", "Jules ne sonne pas tout de suite. Il se demande d’abord s’il va oser."),
      infer("Pourquoi monsieur Kofi n’est-il pas sur son banc ?", ["Il est malade.", "Il n’aime plus lire.", "Il a changé de ville."], [7, 10], "Comment est-il quand il ouvre la porte ?", "Il a un mouchoir, le nez rouge et la voix fatiguée : il est malade."),
      order(["Jules trouve un livre.", "Jules va à la boulangerie.", "Jules sonne à la porte.", "Jules lit la fin du livre."], [3, 4, 6, 10], "Qu’y a-t-il sur le banc vide ?"),
    ],
  },
  {
    id: "monstre", level: 3, title: "Le journal de Biscotte", kind: "Journal", icon: "🐾",
    text: [
      ["Je m’appelle Biscotte et je garde la maison.", "Ce matin, un monstre est entré dans le salon.", "Il ronflait très fort et avalait tout sur le tapis."],
      ["Mes poils se sont dressés sur mon dos.", "J’ai bondi sur l’armoire pour mieux le surveiller.", "Le monstre a mangé une miette, puis ma petite balle en mousse !", "Alors j’ai craché et montré mes griffes."],
      ["Clac ! Papa a débranché un fil et le monstre s’est tu.", "Puis il a ouvert le ventre du monstre et m’a rendu ma balle, toute grise de poussière.", "« Pauvre Biscotte, a dit Papa, tu n’aimes pas le ménage ! »"],
      ["Moi, je crois que je l’ai sauvé du monstre.", "Maintenant, je surveille la porte du placard."],
    ],
    q: [
      info("Où Biscotte bondit-elle ?", ["sur l’armoire", "sur le tapis", "dans le placard"], [4], "Cherche les mots « j’ai bondi ».", "Biscotte bondit sur l’armoire pour surveiller le monstre."),
      infer("Biscotte écrit ce journal. Qui est-ce ?", ["une chatte", "une petite fille", "une chienne"], [6, 3, 4], "Que montre Biscotte pour faire peur au monstre ?", "Elle a des poils, des griffes, elle crache et saute très haut : Biscotte est une chatte."),
      infer("En vrai, qu’est-ce que ce monstre ?", ["un aspirateur", "un gros chien", "un voleur"], [7, 2, 9, 8, 5], "Comment Papa arrête-t-il le monstre ?", "Il fait du bruit, il avale les miettes et on le débranche : c’est un aspirateur !"),
      order(["Le monstre entre dans le salon.", "Biscotte bondit sur l’armoire.", "Le monstre avale la balle.", "Papa débranche le fil."], [1, 4, 5, 7], "Où Biscotte voit-elle le monstre pour la première fois ?"),
      who("« Je crois que je l’ai sauvé du monstre. » Qui Biscotte croit-elle avoir sauvé ?", ["Papa", "le monstre", "un autre chat"], [9, 8, 7], "Relis juste avant : qui est avec Biscotte dans le salon ?", "« L’ » remplace Papa. Biscotte est très fière d’elle !"),
    ],
  },
];
