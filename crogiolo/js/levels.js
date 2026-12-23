'use strict';
/* par = turni massimi per 3 stelle */
const CHAPTERS=[
 {
  "name": "L'apprendistato",
  "text": "Folgore per i sigilli, Linfa per la pressione. Niente fuoco."
 },
 {
  "name": "Il primo incendio",
  "text": "Il fuoco divora l'erba. Arriva il Vapore."
 },
 {
  "name": "La serra",
  "text": "Tanta erba: gli incendi corrono."
 },
 {
  "name": "Ghiaccio antico",
  "text": "Sigilli a doppio strato."
 },
 {
  "name": "Il grande crogiolo",
  "text": "Tutto insieme."
 }
];
const LEVELS=[
 {"id":"l1","ch":0,"name":"Prima scintilla","seals":[14],"book":["F"],"w":[10,30,20,40],"fires":[],"every":0,"rise":[4,0],"tip":"Tocca \"Folgore\" per vedere dove tracciarla, poi tocca due volte l'ampolla.","par":2},
 {"id":"l2","ch":0,"name":"Due cristalli","seals":[14,21],"book":["F"],"w":[10,30,20,40],"fires":[],"every":0,"rise":[5,0],"tip":"Scegli dove finire il percorso: la Folgore colpisce intorno all'ampolla.","par":2},
 {"id":"l3","ch":0,"name":"Linfa fresca","seals":[0,35],"book":["L","F"],"w":[0,34,33,33],"fires":[],"every":0,"rise":[8,0],"tip":"La Linfa abbassa la pressione.","par":3},
 {"id":"l4","ch":0,"name":"Ai quattro angoli","seals":[0,5,30,35],"book":["L","F"],"w":[0,35,25,40],"fires":[],"every":0,"rise":[7,0],"tip":"La Folgore si scarica anche lungo l'acqua collegata.","par":5},
 {"id":"l5","ch":0,"name":"L'esame","seals":[0,5,14,21,30,35],"book":["L","F"],"w":[0,34,33,33],"fires":[],"every":0,"rise":[8,0],"tip":"Sei sigilli: raggiungine più di uno alla volta.","par":7},
 {"id":"l6","ch":1,"name":"La prima fiamma","seals":[0,35],"book":["V","F"],"w":[25,27,25,23],"fires":[9],"every":0,"rise":[5,3],"tip":"Spegni con il Vapore, con l'acqua vicina o usando il fuoco in una formula.","par":7},
 {"id":"l7","ch":1,"name":"Scintille","seals":[7,10,25,28],"book":["V","L","F"],"w":[25,27,25,23],"fires":[15],"every":6,"rise":[5,3],"tip":"Il numero rosso annuncia un nuovo incendio.","par":7},
 {"id":"l8","ch":1,"name":"Doppio focolaio","seals":[0,5,30,35],"book":["V","L","F"],"w":[25,27,25,23],"fires":[14,21],"every":6,"rise":[5,3],"tip":"Spegnere due incendi in un turno crea Mercurio, il jolly.","par":17},
 {"id":"l9","ch":1,"name":"Fuoco incrociato","seals":[0,35,12,17],"book":["V","L","F"],"w":[25,27,25,23],"fires":[0,35],"every":5,"rise":[6,3],"tip":"Leggi le frecce prima di rilasciare.","par":13},
 {"id":"l10","ch":1,"name":"Il guardiano","seals":[0,5,14,21,30,35],"book":["V","L","F"],"w":[25,27,25,23],"fires":[15],"every":5,"rise":[6,3],"tip":"Tieni un Vapore di scorta.","par":18},
 {"id":"l11","ch":2,"name":"Germogli","seals":[7,10,25,28],"book":["V","L","F"],"w":[24,25,30,21],"fires":[2],"every":6,"rise":[5,3],"tip":"Lascia bruciare solo ciò che non ti serve.","par":9},
 {"id":"l12","ch":2,"name":"Sottobosco","seals":[2,12,17,32],"book":["V","L","F"],"w":[24,25,30,21],"fires":[14],"every":5,"rise":[5,3],"tip":"Separa il fuoco dall'erba.","par":10},
 {"id":"l13","ch":2,"name":"Radici","seals":[14,15,20,21,0,35],"book":["V","L","F"],"w":[24,25,30,21],"fires":[5,30],"every":5,"rise":[5,3],"tip":"L'acqua affiancata spegne da sola.","par":14},
 {"id":"l14","ch":2,"name":"Il labirinto verde","seals":[0,5,30,35,2,12,17,32],"book":["V","L","F"],"w":[24,25,30,21],"fires":[20],"every":5,"rise":[6,3],"tip":"Otto sigilli, muoviti con criterio.","par":22},
 {"id":"l15","ch":2,"name":"Albero madre","seals":[7,10,25,28,14,15,20,21],"book":["V","L","F"],"w":[24,25,30,21],"fires":[2,32],"every":4,"rise":[6,3],"tip":"Un incendio ignorato ne genera altri.","par":9},
 {"id":"l16","ch":3,"name":"Brina","seals":[14,14,21],"book":["V","L","F"],"w":[25,27,25,23],"fires":[],"every":6,"rise":[6,3],"tip":"Il 2 indica un doppio strato di ghiaccio.","par":3},
 {"id":"l17","ch":3,"name":"Specchio gelato","seals":[14,21,14,21],"book":["V","L","F"],"w":[25,27,25,23],"fires":[0],"every":6,"rise":[6,3],"tip":"Due Folgori sullo stesso punto.","par":4},
 {"id":"l18","ch":3,"name":"Morsa","seals":[2,32,2,32,12,17],"book":["V","L","F"],"w":[25,27,25,23],"fires":[14],"every":5,"rise":[6,3],"tip":"Usa l'acqua per allungare la scarica.","par":15},
 {"id":"l19","ch":3,"name":"Permafrost","seals":[14,15,20,21,14,15,20,21],"book":["V","L","F"],"w":[25,27,25,23],"fires":[5,30],"every":5,"rise":[6,3],"tip":"Il centro va colpito due volte.","par":5},
 {"id":"l20","ch":3,"name":"Cuore di ghiaccio","seals":[14,15,20,21,14,15,20,21,0,5,30,35],"book":["V","L","F"],"w":[25,27,25,23],"fires":[2],"every":5,"rise":[6,3],"tip":"Prepara le Folgori dove toccano più strati.","par":23},
 {"id":"l21","ch":4,"name":"Fumo nero","seals":[0,5,30,35,7,10,25,28],"book":["V","L","F"],"w":[25,27,25,23],"fires":[14,21],"every":4,"rise":[6,3],"tip":"La pressione sale in fretta.","par":18},
 {"id":"l22","ch":4,"name":"Tempesta","seals":[7,28,7,28,2,12,17,32],"book":["V","L","F"],"w":[25,27,25,23],"fires":[0,35],"every":4,"rise":[6,4],"tip":"Vapore prima, Folgore poi.","par":13},
 {"id":"l23","ch":4,"name":"La fornace","seals":[14,15,20,21,0,5,30,35,2,12,17,32],"book":["V","L","F"],"w":[30,27,23,20],"fires":[9,26],"every":4,"rise":[6,3],"tip":"Il fuoco è ovunque.","par":22},
 {"id":"l24","ch":4,"name":"Ultimo sigillo","seals":[7,10,25,28,7,10,25,28,14,15,20,21],"book":["V","L","F"],"w":[25,27,25,23],"fires":[2,32],"every":5,"rise":[6,3],"tip":"Ogni mossa conta.","par":18},
 {"id":"l25","ch":4,"name":"Pietra filosofale","seals":[14,15,20,21,14,15,20,21,0,5,30,35,2,12,17,32],"book":["V","L","F"],"w":[25,27,25,23],"fires":[0,35],"every":4,"rise":[6,4],"tip":"La prova finale.","par":22}
];
if(typeof module!=='undefined')module.exports={CHAPTERS,LEVELS};
