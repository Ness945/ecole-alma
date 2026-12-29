import { pick, between, shuffled, parseBank, grow, fromBank } from "./curriculum-core.js";

const banks = {
  sentence_types: parseBank([
    "« Quelle heure est-il » : quel signe met-on à la fin ?|le point d’interrogation|le point|le point d’exclamation|Une question se termine par un point d’interrogation.",
    "« Le chat dort » : quel signe met-on à la fin ?|le point|le point d’interrogation|le point d’exclamation|Une phrase qui raconte quelque chose se termine par un point.",
    "« Quel beau dessin » : quel signe met-on à la fin ?|le point d’exclamation|le point|le point d’interrogation|Pour montrer qu’on est surpris ou content, on met un point d’exclamation.",
    "Quelle phrase pose une question ?|As-tu faim ?|J’ai faim.|Quelle belle journée !|Une question demande quelque chose et finit par « ? ».",
    "Quelle phrase montre une émotion ?|Quel beau château !|Où est le château ?|Le château est grand.|Le point d’exclamation « ! » montre une émotion, comme la joie ou la surprise.",
    "« Range tes crayons. » Que fait cette phrase ?|elle donne un ordre|elle pose une question|elle raconte|On demande de faire quelque chose : c’est un ordre.",
    "« Ferme la porte ! » Que fait cette phrase ?|elle donne un ordre|elle pose une question|elle raconte|Le « ! » ajoute une émotion, mais la phrase donne toujours un ordre.",
    "Quelle phrase raconte quelque chose ?|Luna cueille des fleurs.|Luna cueille-t-elle des fleurs ?|Que de fleurs !|Elle dit ce que fait Luna et finit par un point.",
    "Une phrase commence toujours par …|une majuscule|une virgule|un point|Au début d’une phrase, on écrit une majuscule.",
    "Que faut-il écrire pour que « le dragon dort » soit bien écrit ?|une majuscule au début et un point à la fin|rien du tout|des majuscules partout|Il y a une majuscule au début et un point à la fin.",
    "Que faut-il écrire pour que « où vas-tu » soit bien écrit ?|une majuscule et un point d’interrogation|une majuscule et un point|rien du tout|Une question : majuscule au début et « ? » à la fin.",
    "« Tu viens jouer » : quel signe met-on à la fin pour poser une question ?|le point d’interrogation|le point|le point d’exclamation|Quand on demande quelque chose, on met un point d’interrogation.",
    "Combien de phrases y a-t-il ? « Luna rit. Le dragon dort. »|2|1|3|Chaque phrase finit par un point : il y en a deux.",
    "À la fin d’une phrase qui raconte quelque chose, on met …|un point|une virgule|un tiret|Une phrase qui raconte se termine par un point.",
  ]),
  clues: parseBank([
    "Le chat et le lapin portent un chapeau. Le renard n’en porte pas. Le coupable porte un chapeau. Ce n’est pas le chat. Qui est-ce ?|le lapin|le chat|le renard|Avec un chapeau, il reste le chat et le lapin. Ce n’est pas le chat : c’est le lapin.",
    "Mila a une écharpe rouge. Tom a une écharpe bleue. Zoé n’a pas d’écharpe. Qui n’a rien autour du cou ?|Zoé|Mila|Tom|« Zoé n’a pas d’écharpe » : c’est elle.",
    "Le trésor n’est ni dans le coffre, ni sous le lit. Il est dans le coffre, sous le lit ou derrière la porte. Où est-il ?|derrière la porte|dans le coffre|sous le lit|On écarte le coffre et le lit : il reste la porte.",
    "Consigne : « Entoure tous les animaux, sauf le chien. » Il y a un chat, un chien et une fleur. Qu’est-ce que tu entoures ?|le chat|le chien|la fleur|« Sauf le chien » veut dire que le chien n’est pas entouré. La fleur n’est pas un animal.",
    "Consigne : « Avant de colorier, écris ton prénom. » Que fais-tu en premier ?|j’écris mon prénom|je colorie|je découpe|« Avant de colorier » : on écrit d’abord son prénom.",
    "Consigne : « Souligne les verbes en rouge et les noms en bleu. » De quelle couleur soulignes-tu le mot « maison » ?|en bleu|en rouge|en vert|« Maison » est un nom, et les noms sont en bleu.",
    "Le dragon est plus grand que le panda. Le panda est plus grand que la souris. Qui est le plus petit ?|la souris|le panda|le dragon|La souris est plus petite que le panda, qui est plus petit que le dragon.",
    "Rose dit : « Je garde les poires. Apporte-moi des fraises. » Que faut-il apporter ?|des fraises|des poires|des pommes|Rose garde les poires. Elle demande des fraises.",
    "Il a quatre pattes et il ne miaule pas. Qui est-ce ?|le chien|le chat|le canard|Le canard a deux pattes et le chat miaule. C’est le chien.",
    "Les traces viennent de bottes mouillées. Lina a des bottes sèches, Hugo des sandales, Sam des bottes mouillées. Qui est passé ?|Sam|Lina|Hugo|Les traces viennent de bottes mouillées : ce sont celles de Sam.",
    "Consigne : « Colorie deux étoiles sur les cinq. » Combien d’étoiles restent blanches ?|trois|deux|cinq|On en colorie deux sur cinq : il en reste trois.",
    "Le goûter de Nina n’est pas un fruit et il se boit. Lequel est-ce ?|le lait|la banane|le gâteau|La banane est un fruit et le gâteau se mange. Le lait se boit.",
    "Léo arrive avant Maya. Noé arrive après Maya. Qui arrive en premier ?|Léo|Maya|Noé|Léo est avant Maya, et Noé est après elle : Léo est le premier.",
    "Consigne : « Réponds par oui ou par non. » Quelle réponse suit la consigne ?|non|peut-être|un dragon|On ne peut répondre que « oui » ou « non ».",
  ]),
  pronoun: parseBank([
    "Dans « Luna chante », par quel mot peut-on remplacer « Luna » ?|elle|il|ils|Luna est une fille : on dit « elle ».",
    "Dans « Le garçon court », par quel mot remplace-t-on « Le garçon » ?|il|elle|elles|Un garçon : on dit « il ».",
    "« Les filles dansent » : on peut dire …|elles dansent|ils dansent|elle danse|Plusieurs filles : « elles ».",
    "« Les chats dorment » : on peut dire …|ils dorment|il dort|elles dorment|Plusieurs animaux mâles ou un groupe mélangé : « ils ».",
    "Quel pronom utilise-t-on pour parler de soi ?|je|tu|il|Quand je parle de moi, je dis « je ».",
    "Quel pronom utilise-t-on pour parler à une personne ?|tu|je|nous|On dit « tu » à quelqu’un à qui on parle.",
    "Mon frère et moi, on peut dire …|nous|vous|ils|Moi et un autre : « nous ».",
    "Toi et ton ami, on peut dire …|vous|nous|ils|Plusieurs personnes à qui on parle : « vous ».",
    "« Papa lit » : on peut dire …|il lit|elle lit|ils lisent|Papa : « il ».",
    "« Maman cuisine » : on peut dire …|elle cuisine|il cuisine|ils cuisinent|Maman : « elle ».",
    "« Luna et son frère jouent » : on peut dire …|ils jouent|elles jouent|il joue|Un groupe avec une fille et un garçon : « ils ».",
    "Dans « Elle chante », « elle » est un …|pronom|nom|verbe|Un pronom remplace un nom.",
  ]),
  gender: parseBank([
    "Quel est le féminin de « roi » ?|reine|roie|rois|Le roi et la reine.",
    "Quel est le féminin de « père » ?|mère|pèrette|pairesse|Le père et la mère.",
    "Quel est le féminin de « frère » ?|sœur|frèrette|mère|Le frère et la sœur.",
    "Quel est le féminin de « garçon » ?|fille|garçonne|garçone|Le garçon et la fille.",
    "Quel est le féminin de « coq » ?|poule|coque|coqette|Le coq et la poule.",
    "Quel est le féminin de « chien » ?|chienne|chiene|chienette|La chienne est la femelle du chien.",
    "Quel est le féminin de « lion » ?|lionne|lione|lionette|Le lion et la lionne.",
    "Quel est le féminin de « ami » ?|amie|amiette|amisse|Un ami, une amie : on ajoute un « e ».",
    "Quel est le féminin de « voisin » ?|voisine|voisinne|voisinette|Un voisin, une voisine.",
    "Quel est le féminin de « cheval » ?|jument|chevale|chevaline|Le cheval et la jument.",
    "Quel est le féminin de « oncle » ?|tante|oncle|tonte|Un oncle, une tante.",
    "Quel est le féminin de « taureau » ?|vache|taurelle|taurine|Le taureau et la vache.",
  ]),
  plural: parseBank([
    "Écris au pluriel : « chat ».|chats|chat|chatx|Beaucoup de noms prennent un « s » au pluriel.",
    "Écris au pluriel : « cheval ».|chevaux|chevals|chevalx|Beaucoup de noms en -al font -aux : un cheval, des chevaux.",
    "Écris au pluriel : « bateau ».|bateaux|bateaus|bateau|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « jeu ».|jeux|jeus|jeu|Beaucoup de noms en -eu prennent un « x ».",
    "Écris au pluriel : « animal ».|animaux|animals|animalx|Beaucoup de noms en -al font -aux.",
    "Écris au pluriel : « journal ».|journaux|journals|journalx|Beaucoup de noms en -al font -aux.",
    "Écris au pluriel : « gâteau ».|gâteaux|gâteaus|gâteau|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « fleur ».|fleurs|fleur|fleurx|Pas d’exception ici : on ajoute un « s ».",
    "Écris au pluriel : « souris ».|souris|sourit|sourix|Les noms qui finissent par « s » ne changent pas.",
    "Écris au pluriel : « nez ».|nez|nezs|nezx|Les noms qui finissent par « z » ne changent pas.",
    "Écris au pluriel : « château ».|châteaux|châteaus|château|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « livre ».|livres|livre|livrex|On ajoute un « s ».",
  ]),
  homophones: parseBank([
    "Choisis le bon mot : « Luna … un chapeau rouge. »|a|à|a|« a » peut se remplacer par « avait » : Luna avait un chapeau. C’est le verbe avoir.",
    "Choisis le bon mot : « Je vais … l’école. »|à|a|à|On ne peut pas dire « je vais avait l’école » : on écrit « à ».",
    "Choisis le bon mot : « Le chat … le chien jouent. »|et|est|et|« et » veut dire « et aussi » : le chat et le chien.",
    "Choisis le bon mot : « Le dragon … très grand. »|est|et|est|« est » peut se remplacer par « était » : le dragon était grand.",
    "Choisis le bon mot : « Mes amis … gentils. »|sont|son|sont|« sont » peut se remplacer par « étaient ».",
    "Choisis le bon mot : « Luna prend … sac. »|son|sont|son|« son » peut se remplacer par « mon » : Luna prend mon sac.",
    "Choisis le bon mot : « Ils … un chien. »|ont|on|ont|« ont » peut se remplacer par « avaient ».",
    "Choisis le bon mot : « … joue dans le jardin. »|On|Ont|On|« on » peut se remplacer par « il » : il joue dans le jardin.",
    "Choisis le bon mot : « Paul … content. »|est|et|est|On peut dire « Paul était content ».",
    "Choisis le bon mot : « Du pain … du fromage. »|et|est|et|« et » relie deux choses : du pain et du fromage.",
    "Choisis le bon mot : « Je donne une pomme … Luna. »|à|a|à|On ne peut pas dire « avait Luna » : on écrit « à ».",
    "Choisis le bon mot : « Ma sœur … six ans. »|a|à|a|Ma sœur avait six ans : c’est le verbe avoir.",
    "Choisis le bon mot : « Les enfants … faim. »|ont|on|ont|Les enfants avaient faim : « ont ».",
    "Choisis le bon mot : « Marie range … cartable. »|son|sont|son|Marie range mon cartable : « son ».",
    "Choisis le bon mot : « … va au parc ? »|On|Ont|On|Il va au parc ? On peut remplacer par « il » : « On ».",
  ]),
  synonyms: parseBank([
    "Quel mot a presque le même sens que « joli » ?|beau|laid|triste|Joli et beau veulent dire presque la même chose.",
    "Quel mot a presque le même sens que « content » ?|heureux|fâché|fatigué|Content et heureux sont proches.",
    "Quel mot a presque le même sens que « grand » ?|immense|minuscule|rond|Immense veut dire très grand.",
    "Quel mot a presque le même sens que « petit » ?|minuscule|énorme|haut|Minuscule veut dire très petit.",
    "Quel mot a presque le même sens que « triste » ?|malheureux|joyeux|calme|Malheureux et triste se ressemblent.",
    "Quel mot a presque le même sens que « rire » ?|rigoler|pleurer|crier|Rire et rigoler : même idée.",
    "Quel mot a presque le même sens que « parler » ?|bavarder|dormir|courir|Parler et bavarder se ressemblent.",
    "Quel mot a presque le même sens que « sauter » ?|bondir|tomber|ramper|Bondir, c’est sauter haut.",
    "Quel mot a presque le même sens que « regarder » ?|observer|oublier|écrire|Observer, c’est regarder avec attention.",
    "Quel mot a presque le même sens que « fort » ?|puissant|fragile|lent|Puissant et fort sont proches.",
    "Quel mot a presque le même sens que « froid » ?|glacé|brûlant|tiède|Glacé veut dire très froid.",
    "Quel mot a presque le même sens que « gentil » ?|aimable|méchant|bruyant|Gentil et aimable se ressemblent.",
  ]),
  antonyms: parseBank([
    "Quel est le contraire de « grand » ?|petit|haut|long|Grand ↔ petit.",
    "Quel est le contraire de « chaud » ?|froid|tiède|brûlant|Chaud ↔ froid.",
    "Quel est le contraire de « jour » ?|nuit|soir|matin|Jour ↔ nuit.",
    "Quel est le contraire de « ouvrir » ?|fermer|casser|pousser|Ouvrir ↔ fermer.",
    "Quel est le contraire de « monter » ?|descendre|sauter|marcher|Monter ↔ descendre.",
    "Quel est le contraire de « rapide » ?|lent|vite|fort|Rapide ↔ lent.",
    "Quel est le contraire de « content » ?|triste|heureux|joyeux|Content ↔ triste.",
    "Quel est le contraire de « plein » ?|vide|rempli|lourd|Plein ↔ vide.",
    "Quel est le contraire de « haut » ?|bas|grand|long|Haut ↔ bas.",
    "Quel est le contraire de « gentil » ?|méchant|aimable|doux|Gentil ↔ méchant.",
    "Quel est le contraire de « avant » ?|après|pendant|hier|Avant ↔ après.",
    "Quel est le contraire de « entrer » ?|sortir|rentrer|arriver|Entrer ↔ sortir.",
    "Quel est le contraire de « dur » ?|mou|lourd|froid|Dur ↔ mou.",
    "Quel est le contraire de « sec » ?|mouillé|chaud|léger|Sec ↔ mouillé.",
  ]),
  word_family: parseBank([
    "Quel mot est de la même famille que « dent » ?|dentiste|danse|dedans|Dentiste vient de dent.",
    "Quel mot est de la même famille que « fleur » ?|fleuriste|flèche|fleuve|Le fleuriste vend des fleurs.",
    "Quel mot est de la même famille que « lait » ?|laitier|laid|lacet|Le laitier apporte le lait.",
    "Quel mot est de la même famille que « jardin » ?|jardinier|jarre|journal|Le jardinier s’occupe du jardin.",
    "Quel mot est de la même famille que « terre » ?|terrain|tirer|terrible|Un terrain est de la terre.",
    "Quel mot est de la même famille que « chant » ?|chanteur|champ|chance|Le chanteur chante.",
    "Quel mot est de la même famille que « danse » ?|danseur|dense|dans|Le danseur danse.",
    "Quel mot est de la même famille que « neige » ?|neiger|nager|nuage|Il va neiger : le verbe de la neige.",
    "Quel mot est de la même famille que « montagne » ?|montagnard|montre|monnaie|Un montagnard vit à la montagne.",
    "Quel mot est de la même famille que « peindre » ?|peinture|pendre|peine|La peinture vient de peindre.",
    "Quel mot est de la même famille que « livre » ?|librairie|libre|lèvre|On achète des livres à la librairie.",
    "Quel mot est de la même famille que « sable » ?|sablier|table|stable|Un sablier contient du sable.",
  ]),
  syllables: parseBank([
    "Combien de syllabes dans « chat » ?|1|2|3|chat : une seule syllabe.",
    "Combien de syllabes dans « lapin » ?|2|1|3|la-pin : 2 syllabes.",
    "Combien de syllabes dans « cheval » ?|2|1|3|che-val : 2 syllabes.",
    "Combien de syllabes dans « papillon » ?|3|2|4|pa-pil-lon : 3 syllabes.",
    "Combien de syllabes dans « éléphant » ?|3|2|4|é-lé-phant : 3 syllabes.",
    "Combien de syllabes dans « chocolat » ?|3|2|4|cho-co-lat : 3 syllabes.",
    "Combien de syllabes dans « ananas » ?|3|2|4|a-na-nas : 3 syllabes.",
    "Combien de syllabes dans « ordinateur » ?|4|3|5|or-di-na-teur : 4 syllabes.",
    "Combien de syllabes dans « soleil » ?|2|1|3|so-leil : 2 syllabes.",
    "Combien de syllabes dans « kangourou » ?|3|2|4|kan-gou-rou : 3 syllabes.",
    "Combien de syllabes dans « pain » ?|1|2|3|pain : une syllabe.",
    "Combien de syllabes dans « parapluie » ?|3|2|4|pa-ra-pluie : 3 syllabes.",
  ]),
  sounds: parseBank([
    "Quel mot commence par le son « ch » comme dans « chat » ?|chapeau|sapin|cerise|Chapeau commence par « ch ».",
    "Quel mot contient le son « ou » ?|loup|lune|lit|Loup : on entend « ou ».",
    "Quel mot contient le son « on » ?|ballon|bateau|balai|Ballon : on entend « on ».",
    "Quel mot contient le son « an » ?|maman|moto|mur|Maman : on entend « an ».",
    "Quel mot contient le son « oi » ?|poisson|pomme|poule|Poisson : on entend « oi ».",
    "Quel mot contient le son « eau » ?|gâteau|gare|girafe|Gâteau : on entend « o » écrit « eau ».",
    "« poi…on » : que faut-il écrire pour lire le son « s » ?|ss|s|z|Poisson : entre deux voyelles, « ss » fait le son « s ». Un seul « s » ferait le son « z ».",
    "« gar…on » : quelle lettre fait le son « s » devant « o » ?|ç|c|k|Garçon : le « ç » garde le son « s » devant a, o, u.",
    "« …itare » : que faut-il écrire au début de cet instrument ?|gu|g|j|Guitare : devant e, i, y, il faut « gu » pour garder le son de « gare ».",
    "Devant « p » ou « b », on écrit …|m|n|nn|On écrit « lampe », « jambe » : « m » devant p et b.",
    "Quel mot se termine par le son « eur » ?|fleur|fleuve|feu|Fleur finit par « eur ».",
    "Quel mot contient le son « ai » comme dans « lait » ?|maison|mouton|lune|Maison : on entend « è » écrit « ai ».",
  ]),
  noun_types: parseBank([
    "Quel mot est un nom propre ?|Léa|table|chat|Un nom propre désigne une personne, une ville… et commence par une majuscule.",
    "Quel mot est un nom commun ?|maison|Paris|Marie|Maison désigne n’importe quelle maison : c’est un nom commun.",
    "Un nom propre commence par …|une majuscule|une virgule|un point|Les noms propres ont une majuscule.",
    "Le nom d’une ville s’écrit …|avec une majuscule au début|sans majuscule|tout en majuscules|Un nom de ville commence par une majuscule.",
    "Quel mot est un nom propre ?|France|pays|rue|France est le nom d’un pays précis.",
    "Quel mot est un nom commun ?|chien|Rex|Tom|Rex et Tom sont des prénoms. Chien est un nom commun.",
    "Quel mot est un nom propre ?|Luna|fée|fleur|Luna est un prénom.",
    "« Le dragon s’appelle Braise » : quel est le nom propre ?|Braise|dragon|appelle|Braise est le prénom du dragon.",
    "Quel mot est un nom commun ?|ville|Lyon|Paris|Ville est commun, Lyon est un nom propre.",
    "Quel mot est un nom propre ?|Pierre|garçon|enfant|Pierre est un prénom précis.",
  ]),
};

// Ajouts (0.28) : placés après les questions d'origine, qui gardent leur numéro.
const more = {
  sentence_types: [
    "« Où est mon sac » : quel signe met-on à la fin ?|le point d’interrogation|le point|le point d’exclamation|« Où » pose une question : on met un point d’interrogation.",
    "« Écoute bien. » Que fait cette phrase ?|elle donne un ordre ou un conseil|elle pose une question|elle raconte|On demande à quelqu’un de faire quelque chose.",
    "« Le vent souffle. » Que fait cette phrase ?|elle raconte|elle pose une question|elle donne un ordre|Elle dit ce qui se passe.",
    "« Veux-tu une pomme ? » Que fait cette phrase ?|elle pose une question|elle raconte|elle donne un ordre|On attend une réponse, et il y a un point d’interrogation.",
    "Quelle phrase donne un ordre ?|Ferme ton livre.|Tu fermes ton livre.|Fermes-tu ton livre ?|On demande à quelqu’un de fermer son livre.",
    "Quelle phrase dit le contraire de « Je dors. » ?|Je ne dors pas.|Je dors bien.|Dors-tu ?|Avec « ne… pas », la phrase dit non : c’est la forme négative.",
    "Quelle phrase est à la forme négative ?|Il ne pleut pas.|Il pleut.|Pleut-il ?|On entend « ne… pas » : la phrase dit non.",
  ],
  clues: [
    "Le livre n’est ni rouge ni vert. Il est rouge, vert ou jaune. De quelle couleur est-il ?|jaune|rouge|vert|On écarte le rouge et le vert : il reste le jaune.",
    "Consigne : « Barre les mots qui ne sont pas des animaux : chat, table, lapin. » Que barres-tu ?|table|chat|lapin|Chat et lapin sont des animaux. On barre donc « table ».",
    "Lou a plus de billes que Sami. Sami a plus de billes qu’Eva. Qui a le plus de billes ?|Lou|Sami|Eva|Lou en a plus que Sami, qui en a plus qu’Eva.",
    "Consigne : « Après la lecture, range ton livre. » Que fais-tu en premier ?|je lis|je range mon livre|je dessine|« Après la lecture » : on lit d’abord, on range ensuite.",
    "Il a des plumes et il ne sait pas voler. Qui est-ce ?|l’autruche|l’hirondelle|la chauve-souris|L’hirondelle vole, et la chauve-souris n’a pas de plumes. C’est l’autruche.",
    "Le rendez-vous n’est ni lundi ni mardi. Il est lundi, mardi ou jeudi. Quel jour est-ce ?|jeudi|lundi|mardi|On écarte lundi et mardi : il reste jeudi.",
    "Consigne : « Entoure le plus grand nombre : 12, 30, 21. » Qu’entoures-tu ?|30|12|21|Le plus grand des trois nombres est 30.",
  ],
  pronoun: [
    "Dans « La souris grignote », par quel mot remplace-t-on « La souris » ?|elle|il|elles|On dit « la souris » : c’est « elle ».",
    "Dans « Les fleurs poussent », par quel mot remplace-t-on « Les fleurs » ?|elles|ils|elle|On dit « une fleur », et il y en a plusieurs : « elles ».",
    "Dans « Le train arrive », par quel mot remplace-t-on « Le train » ?|il|elle|ils|On dit « le train », et il y en a un seul : « il ».",
    "« Léa et Zoé chantent » : on peut dire …|elles chantent|ils chantent|elle chante|Deux filles : « elles ».",
    "« Tom et Léa marchent » : on peut dire …|ils marchent|elles marchent|il marche|Un garçon et une fille ensemble : « ils ».",
    "« Ma sœur et moi jouons » : on peut dire …|nous jouons|vous jouez|elles jouent|Moi et quelqu’un d’autre : « nous ».",
    "« Toi et Léo dansez » : on peut dire …|vous dansez|nous dansons|ils dansent|Toi et quelqu’un d’autre : « vous ».",
    "Dans « Nous rions », quel mot est le pronom ?|nous|rions|aucun|« Nous » remplace les personnes qui rient.",
  ],
  gender: [
    "Quel est le féminin de « cousin » ?|cousine|cousinne|cousinette|Un cousin, une cousine : on ajoute un « e ».",
    "Quel est le féminin de « marchand » ?|marchande|marchante|marchandeuse|Un marchand, une marchande : on ajoute un « e ».",
    "Quel est le féminin de « petit » ?|petite|petitte|petits|Un petit chat, une petite chatte : on ajoute un « e ».",
    "Quel est le féminin de « grand » ?|grande|grante|grands|Un grand frère, une grande sœur : on ajoute un « e ».",
    "Quel est le féminin de « prince » ?|princesse|princette|princeuse|Le prince et la princesse.",
    "Quel est le féminin de « chanteur » ?|chanteuse|chanteure|chanteresse|Un chanteur, une chanteuse : -eur devient -euse.",
    "Quel est le féminin de « danseur » ?|danseuse|danseure|danseresse|Un danseur, une danseuse : -eur devient -euse.",
    "Quel est le féminin de « boulanger » ?|boulangère|boulangeuse|boulangée|Un boulanger, une boulangère : -er devient -ère.",
  ],
  plural: [
    "Écris au pluriel : « table ».|tables|table|tablex|Une table, des tables : on ajoute un « s ».",
    "Écris au pluriel : « maison ».|maisons|maison|maisonx|Une maison, des maisons : on ajoute un « s ».",
    "Écris au pluriel : « jardin ».|jardins|jardin|jardinx|Un jardin, des jardins : on ajoute un « s ».",
    "Écris au pluriel : « oiseau ».|oiseaux|oiseaus|oiseau|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « cadeau ».|cadeaux|cadeaus|cadeau|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « cheveu ».|cheveux|cheveus|cheveu|Beaucoup de noms en -eu prennent un « x ».",
    "Écris au pluriel : « bras ».|bras|brass|brax|Les noms qui finissent par « s » ne changent pas.",
    "Écris au pluriel : « voix ».|voix|voixs|voies|Les noms qui finissent par « x » ne changent pas.",
    "Écris au pluriel : « chapeau ».|chapeaux|chapeaus|chapeau|Les noms en -eau prennent un « x ».",
    "Écris au pluriel : « tapis ».|tapis|tapiss|tapix|Les noms qui finissent par « s » ne changent pas.",
    "Écris au pluriel : « sapin ».|sapins|sapin|sapinx|Un sapin, des sapins : on ajoute un « s ».",
    "Écris au pluriel : « hôpital ».|hôpitaux|hôpitals|hôpital|Beaucoup de noms en -al font -aux.",
  ],
  homophones: [
    "Choisis le bon mot : « Tom … Léa jouent. »|et|est|et|« et » veut dire « et aussi » : Tom et Léa.",
    "Choisis le bon mot : « Le chat … un ami. »|a|à|a|Le chat avait un ami : c’est le verbe avoir.",
    "Choisis le bon mot : « Nous allons … la piscine. »|à|a|à|On ne peut pas dire « avait la piscine » : on écrit « à ».",
    "Choisis le bon mot : « Les fleurs … belles. »|sont|son|sont|Les fleurs étaient belles : « sont ».",
    "Choisis le bon mot : « Léo cherche … livre. »|son|sont|son|Léo cherche mon livre : « son ».",
    "Choisis le bon mot : « En été, … mange dehors. »|on|ont|on|Il mange dehors : « on ».",
  ],
  synonyms: [
    "Quel mot a presque le même sens que « maison » ?|habitation|jardin|route|Une habitation, c’est un lieu où l’on habite.",
    "Quel mot a presque le même sens que « peur » ?|crainte|joie|faim|La crainte est une peur.",
    "Quel mot a presque le même sens que « rapide » ?|vif|lent|lourd|Vif veut dire qui bouge vite.",
    "Quel mot a presque le même sens que « drôle » ?|amusant|triste|sérieux|Drôle et amusant : cela fait rire.",
    "Quel mot a presque le même sens que « commencer » ?|débuter|finir|oublier|Débuter, c’est commencer.",
    "Quel mot a presque le même sens que « terminer » ?|finir|débuter|choisir|Terminer et finir : même idée.",
    "Quel mot a presque le même sens que « chemin » ?|sentier|nuage|panier|Un sentier est un petit chemin.",
    "Quel mot a presque le même sens que « bateau » ?|navire|avion|vélo|Un navire est un grand bateau.",
  ],
  antonyms: [
    "Quel est le contraire de « visible » ?|invisible|lisible|joli|Avec in- devant, le mot dit le contraire : invisible.",
    "Quel est le contraire de « ranger » ?|déranger|manger|arranger|Avec dé- devant, le mot dit le contraire : déranger.",
    "Quel est le contraire de « possible » ?|impossible|facile|pareil|Avec im- devant, le mot dit le contraire : impossible.",
    "Quel est le contraire de « faire » ?|défaire|refaire|parler|Refaire, c’est faire encore. Défaire, c’est le contraire.",
    "Quel est le contraire de « heureux » ?|malheureux|content|joyeux|Avec mal- devant, le mot dit le contraire : malheureux.",
    "Quel est le contraire de « propre » ?|sale|neuf|clair|Propre ↔ sale.",
  ],
  word_family: [
    "Quel mot est de la même famille que « jouer » ?|jouet|jour|joli|Un jouet sert à jouer.",
    "Quel mot est de la même famille que « coiffer » ?|coiffeur|coffre|café|Le coiffeur coiffe les cheveux.",
    "Quel mot est de la même famille que « forêt » ?|forestier|fort|forme|Un chemin forestier passe dans la forêt.",
    "Quel mot est de la même famille que « poisson » ?|poissonnier|poison|boisson|Le poissonnier vend du poisson.",
    "Quel mot est de la même famille que « laver » ?|lavage|larve|avaler|Le lavage, c’est quand on lave.",
    "Quel mot est de la même famille que « bras » ?|bracelet|brosse|brise|On porte un bracelet au bras.",
    "Quel mot est de la même famille que « école » ?|écolier|écho|colle|Un écolier va à l’école.",
    "Quel mot est de la même famille que « grand » ?|grandir|grain|gronder|Grandir, c’est devenir grand.",
  ],
  syllables: [
    "Combien de syllabes dans « maison » ?|2|1|3|mai-son : 2 syllabes.",
    "Combien de syllabes dans « chapeau » ?|2|1|3|cha-peau : 2 syllabes.",
    "Combien de syllabes dans « animal » ?|3|2|4|a-ni-mal : 3 syllabes.",
    "Combien de syllabes dans « domino » ?|3|2|4|do-mi-no : 3 syllabes.",
    "Combien de syllabes dans « champignon » ?|3|2|4|cham-pi-gnon : 3 syllabes.",
    "Combien de syllabes dans « pantalon » ?|3|2|4|pan-ta-lon : 3 syllabes.",
    "Combien de syllabes dans « télévision » ?|4|3|5|té-lé-vi-sion : 4 syllabes.",
    "Combien de syllabes dans « loup » ?|1|2|3|loup : une seule syllabe.",
    "Combien de syllabes dans « caméléon » ?|4|3|5|ca-mé-lé-on : 4 syllabes.",
  ],
  sounds: [
    "Quel mot contient le son « ch » ?|vache|vague|valise|Vache : on entend « ch ».",
    "Quel mot contient le son « in » ?|lapin|lama|lune|Lapin : on entend « in ».",
    "Quel mot contient le son « gn » ?|montagne|montre|moteur|Montagne : on entend « gn ».",
    "Quel mot contient le son « eu » comme dans « feu » ?|bleu|blanc|blond|Bleu : on entend « eu ».",
    "Quel mot commence par le son « f » ?|photo|potage|patte|Photo : « ph » fait le son « f ».",
    "Quel mot commence par le son « k » ?|carotte|cerise|chaise|Devant « a », la lettre « c » fait le son « k ».",
    "Quel mot commence par le son « s » ?|citron|canard|chocolat|Devant « i », la lettre « c » fait le son « s ».",
    "Quel mot contient le son « z » ?|rose|tasse|poisson|Rose : un seul « s » entre deux voyelles fait le son « z ».",
  ],
  noun_types: [
    "Quel mot est un nom propre ?|Marseille|port|bateau|Marseille est le nom d’une ville.",
    "Quel mot est un nom propre ?|la Seine|le fleuve|la rivière|La Seine est le nom d’un seul fleuve.",
    "Quel mot est un nom propre ?|Italie|carte|voyage|Italie est le nom d’un pays précis.",
    "Quel mot est un nom propre ?|Médor|niche|os|Médor est le nom donné à un chien.",
    "Quel mot est un nom commun ?|rivière|Loire|Rhône|Loire et Rhône sont des noms de fleuves. Rivière est un nom commun.",
    "Quel mot est un nom commun ?|école|Hugo|Nice|Hugo est un prénom, Nice est une ville. École est un nom commun.",
    "Quel mot est un nom commun ?|pays|Espagne|Europe|Espagne et Europe sont des noms propres. Pays est un nom commun.",
    "« Ma cousine Nina habite Lille » : quel mot est un nom commun ?|cousine|Nina|Lille|Nina est un prénom et Lille est une ville.",
    "« Mon chat Filou dort » : quel est le nom propre ?|Filou|chat|dort|Filou est le nom de ce chat-là.",
    "Quel mot est un nom propre ?|Louise|élève|amie|Louise est un prénom : il commence par une majuscule.",
    "Quel mot prend toujours une majuscule ?|Bretagne|région|plage|Bretagne est le nom d’une région : c’est un nom propre.",
  ],
};
for (const [id, lines] of Object.entries(more)) grow(banks[id], lines);

const ER = ["chanter", "jouer", "danser", "regarder", "parler", "dessiner", "sauter", "marcher", "manger", "porter"];
const PRON = ["je", "tu", "il", "nous", "vous", "ils"];
const PRON_LABEL = ["Je", "Tu", "Il", "Nous", "Vous", "Ils"];
const FUT = ["ai", "as", "a", "ons", "ez", "ont"];
const IRR = {
  aller: ["vais", "vas", "va", "allons", "allez", "vont"],
  faire: ["fais", "fais", "fait", "faisons", "faites", "font"],
  dire: ["dis", "dis", "dit", "disons", "dites", "disent"],
  venir: ["viens", "viens", "vient", "venons", "venez", "viennent"],
};
const AUX = ["ai", "as", "a", "avons", "avez", "ont"];
const participle = (inf) => inf.slice(0, -2) + "é";

// Plusieurs mots seraient justes à l'écrit (tous les synonymes de « joli »…) : ces notions se font en choix.
const CHOICE = ["homophones", "sentence_types", "pronoun", "clues", "noun_types", "sounds", "synonyms", "antonyms", "word_family"];
const withPronoun = (i, form) => [`${i === 0 && /^[aeiou]/.test(form) ? "j’" : PRON[i] + " "}${form}`, ...(i === 2 ? [`elle ${form}`, `on ${form}`] : i === 5 ? [`elles ${form}`] : [])];
// Les pluriels en -al ont leur propre leçon facultative depuis la 0.29 ; une question déjà en pause garde l'ancienne liste.
const plainPlural = banks.plural.filter((x) => !/-aux/.test(x.hint));
export function frenchExercise(q, id, seed, turn, r, tier = 1, old = false) {
  if (banks[id]) {
    const item = fromBank(q, id === "plural" && !old ? plainPlural : banks[id], seed, turn, r, { writable: !CHOICE.includes(id), old });
    // Ici la terminaison est la notion : seul un accent oublié est toléré.
    if ((id === "plural" || id === "gender") && q.type === "input") {
      q.tolerant = "accents";
      q.accepted = (id === "plural" ? ["des ", "les "] : ["la ", "une ", "l’"]).map((a) => a + q.answer);
    }
    if (id === "syllables") q.numeric = true;
    return !!item;
  }
  const i = seed % 6,
    p = PRON[i];
  switch (id) {
    case "futur": {
      const verbs = [...ER, "être", "avoir"],
        v = verbs[Math.floor(seed / 6) % verbs.length];
      let forms;
      if (v === "être") forms = ["serai", "seras", "sera", "serons", "serez", "seront"];
      else if (v === "avoir") forms = ["aurai", "auras", "aura", "aurons", "aurez", "auront"];
      else forms = FUT.map((e) => v + e);
      const who = v === "avoir" && i === 0 ? "j’" : p + " ";
      q.prompt = `Demain, ${who}… (${v}). Écris le verbe au futur.`;
      q.answer = forms[i];
      q.options = [forms[i], forms[(i + 1) % 6], forms[(i + 3) % 6]];
      q.accepted = withPronoun(i, forms[i]);
      q.hint = v === "être" || v === "avoir" ? `Au futur, ${v} change beaucoup : ${forms.join(", ")}.` : `Au futur, on garde tout l’infinitif (${v}) et on ajoute : -ai, -as, -a, -ons, -ez, -ont. Ici : ${v} + ${FUT[i]}.`;
      return true;
    }
    case "passe_compose": {
      const v = ER[Math.floor(seed / 6) % ER.length],
        part = participle(v),
        ans = `${AUX[i]} ${part}`;
      q.prompt = `Hier, ${i === 0 ? "j’" : p + " "}… (${v}). Écris le verbe au passé composé.`;
      q.answer = ans;
      q.accepted = withPronoun(i, ans);
      q.options = [ans, `${AUX[(i + 1) % 6]} ${part}`, `${AUX[i]} ${v}`];
      q.hint = `Au passé composé : « avoir » au présent + le participe passé. Ici : ${AUX[i]} + ${part}.`;
      return true;
    }
    case "irregular": {
      const inf = Object.keys(IRR)[Math.floor(seed / 6) % 4],
        forms = IRR[inf];
      q.prompt = `Complète : « ${PRON_LABEL[i]} … » (verbe ${inf}, au présent).`;
      q.answer = forms[i];
      q.options = [...new Set([forms[i], forms[(i + 1) % 6], forms[(i + 2) % 6], forms[(i + 3) % 6]])].slice(0, 4);
      q.accepted = withPronoun(i, forms[i]);
      q.hint = `${inf} au présent : je ${forms[0]}, tu ${forms[1]}, il ${forms[2]}, nous ${forms[3]}, vous ${forms[4]}, ils ${forms[5]}.`;
      return true;
    }
    case "alphabet": {
      const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        v = seed % 4;
      if (v === 0 || v === 1) {
        const k = between(r, 1, 24);
        q.prompt = v === 0 ? `Quelle lettre vient juste après ${L[k]} dans l’alphabet ?` : `Quelle lettre vient juste avant ${L[k]} dans l’alphabet ?`;
        q.answer = v === 0 ? L[k + 1] : L[k - 1];
        q.options = [q.answer, L[(k + 3) % 26], L[(k + 5) % 26]];
        q.tolerant = false;
        q.hint = `L’alphabet : ${L.slice(Math.max(0, k - 2), k + 3).split("").join(", ")}…`;
      } else {
        const groups = [["arbre", "chat", "lune"], ["maison", "mouche", "mouton"], ["bateau", "bonbon", "bulle"], ["fée", "fleur", "forêt"], ["pomme", "poule", "prince"], ["lapin", "livre", "loup"],
          // Ajouts (0.28)
          ["ami", "école", "nuage"], ["balle", "bille", "boule"], ["cadeau", "cerise", "cube"], ["dame", "dent", "domino"], ["jardin", "jeu", "jupe"], ["table", "tigre", "tortue"], ["sable", "singe", "souris"], ["vache", "vélo", "violon"]].slice(0, old ? 6 : 14),
          g = groups[Math.floor(seed / 4) % groups.length];
        q.prompt = `Quel mot vient en premier dans le dictionnaire : ${shuffled(r, g).join(", ")} ?`;
        q.answer = g[0];
        q.options = [...g];
        q.tolerant = true;
        q.hint = `On regarde la première lettre ; si elle est pareille, on compare la suivante, et ainsi de suite. Dans l’ordre : ${g.join(", ")}.`;
      }
      return true;
    }
    default:
      return false;
  }
}
export const frenchIds = [...Object.keys(banks), "futur", "passe_compose", "irregular", "alphabet"];
