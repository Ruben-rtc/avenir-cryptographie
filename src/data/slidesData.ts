export type Speaker = 'Arthur & Ruben' | 'Arthur' | 'Ruben';

export interface SlideNote {
  id: number;
  part: string;
  speaker: Speaker;
  title: string;
  durationSec: number;
  keyTakeaway: string;
  script: string[];
  transitionCue?: string;
}

export const SLIDES_META: SlideNote[] = [
  {
    id: 1,
    part: 'Introduction',
    speaker: 'Arthur & Ruben',
    title: 'Se préparer à l’avenir de la cryptographie',
    durationSec: 30,
    keyTakeaway: 'Poser le contexte : nos certificats et HTTPS reposent sur une crypto bientôt menacée.',
    script: [
      'Arthur : « Bonjour à toutes et à tous. Aujourd’hui, avec Ruben, nous allons vous présenter comment se préparer à l’avenir de la cryptographie, en lien direct avec les certificats numériques. »',
      'Ruben : « On va voir en deux parties simples : d’abord, avec Arthur, pourquoi nos certificats actuels sont menacés par l’ordinateur quantique. Ensuite, je vous montrerai les solutions concrètes qui existent déjà aujourd’hui. »',
    ],
    transitionCue: 'Arthur prend la parole pour la Partie 1.',
  },
  {
    id: 2,
    part: 'Partie 1 · La Menace',
    speaker: 'Arthur',
    title: 'Aujourd’hui : tout repose sur RSA et ECC',
    durationSec: 45,
    keyTakeaway: 'Expliquer simplement le rôle des certificats X.509, TLS/HTTPS et SSO.',
    script: [
      '« Chaque fois que vous voyez le cadenas HTTPS dans votre navigateur, que vous vous connectez avec un SSO ou que vous signez un document, vous utilisez un certificat numérique X.509. »',
      '« Ces certificats reposent sur la cryptographie asymétrique, surtout RSA et les courbes elliptiques (ECC). »',
      '« Aujourd’hui, ils sont solides parce que casser leurs maths demanderait des millions d’années à un ordinateur normal. Mais ça va changer. »',
    ],
  },
  {
    id: 3,
    part: 'Partie 1 · La Menace',
    speaker: 'Arthur',
    title: 'Le choc quantique : Shor vs Grover',
    durationSec: 60,
    keyTakeaway: 'Distinction clé pour le QCM : Shor casse l’asymétrique ; Grover divise juste la force du symétrique par 2.',
    script: [
      '« Avec l’ordinateur quantique, deux algorithmes changent les règles du jeu. »',
      '« Le premier, c’est l’algorithme de Shor : c’est le vrai danger. Il casse complètement RSA et ECC. Un attaquant pourrait donc falsifier de faux certificats X.509 ou lire des connexions HTTPS. »',
      '« Le deuxième, c’est Grover : il touche le chiffrement symétrique comme AES et le hachage. Mais pas de panique : il suffit de doubler la taille des clés — passer à AES-256 et SHA-384 ou 512 — pour rester en sécurité. »',
    ],
  },
  {
    id: 4,
    part: 'Partie 1 · La Menace',
    speaker: 'Arthur',
    title: 'Collecter maintenant, déchiffrer demain (HNDL)',
    durationSec: 50,
    keyTakeaway: 'Le risque existe DÉJÀ aujourd’hui même sans ordinateur quantique opérationnel.',
    script: [
      '« On pourrait se dire : "l’ordinateur quantique puissant n’existe pas encore, on a le temps !". Eh bien non. »',
      '« Il existe une attaque déjà en cours : HNDL — Harvest Now, Decrypt Later, ou "Collecter maintenant, déchiffrer demain". »',
      '« Des attaquants enregistrent aujourd’hui des données chiffrées qui transitent sur le réseau, les stockent, et attendent simplement le "Jour Q" pour les ouvrir. »',
    ],
  },
  {
    id: 5,
    part: 'Partie 1 · La Menace',
    speaker: 'Arthur',
    title: 'Pourquoi agir avant le « Jour Q » ?',
    durationSec: 45,
    keyTakeaway: 'Durée de vie des secrets (15-20 ans) + temps de migration mondiale = urgence immédiate.',
    script: [
      '« Pensez aux dossiers médicaux, aux secrets bancaires ou aux données d’État : ils doivent rester confidentiels 10, 20, parfois 30 ans. »',
      '« En plus, remplacer des milliards de certificats, de serveurs et d’appareils dans le monde prend des années. »',
      '« Alors, comment on protège nos certificats et nos données face à tout ça ? Je laisse maintenant la parole à Ruben pour les solutions ! »',
    ],
    transitionCue: 'Passage de relais : Ruben prend la parole pour la Partie 2.',
  },
  {
    id: 6,
    part: 'Partie 2 · Les Solutions',
    speaker: 'Ruben',
    title: 'La réponse : la Cryptographie Post-Quantique (PQC)',
    durationSec: 60,
    keyTakeaway: 'PQC = nouveaux algorithmes sur ordinateurs CLASSIQUES. Retenir ML-KEM, ML-DSA, SLH-DSA, HQC.',
    script: [
      '« Merci Arthur ! La bonne nouvelle, c’est que la solution existe déjà : c’est la cryptographie post-quantique, ou PQC. »',
      '« Attention au piège : on n’a PAS besoin d’ordinateur quantique pour l’utiliser ! Ce sont de nouveaux algorithmes mathématiques qui tournent sur nos PC et serveurs classiques, mais qu’un ordinateur quantique ne sait pas casser. »',
      '« Le NIST a publié les standards officiels : ML-KEM pour échanger des clés, ML-DSA pour signer les certificats, SLH-DSA basé sur le hachage en secours, et HQC ajouté en 2025 comme alternative. »',
    ],
  },
  {
    id: 7,
    part: 'Partie 2 · Les Solutions',
    speaker: 'Ruben',
    title: 'Les certificats X.509 deviennent hybrides',
    durationSec: 55,
    keyTakeaway: 'Mode hybride (ANSSI/BSI) + défi de la taille des signatures (64 o vs 2 420 o).',
    script: [
      '« Comment migrer nos certificats X.509 et TLS sans tout casser ? Avec le mode hybride, recommandé par l’ANSSI et le BSI. »',
      '« L’idée est simple : on combine un algorithme classique + un algorithme post-quantique dans le même échange ou certificat. Comme ça, même si l’un des deux a une faille, l’autre protège toujours. Chrome et Cloudflare le font déjà dans TLS 1.3 ! »',
      '« Seul défi technique : les signatures post-quantiques sont beaucoup plus lourdes — environ 2 420 octets contre 64 octets en ECDSA. Il faut donc vérifier les pare-feux et automatiser le renouvellement. »',
    ],
  },
  {
    id: 8,
    part: 'Partie 2 · Les Solutions',
    speaker: 'Ruben',
    title: 'La clé : la Crypto-Agilité',
    durationSec: 50,
    keyTakeaway: 'Pouvoir changer d’algorithme sans réécrire les apps + 4 étapes concrètes (CBOM, Prioriser, Hybride, ACME).',
    script: [
      '« Mais le concept le plus important pour une entreprise, c’est la crypto-agilité. »',
      '« Ça veut dire concevoir ses serveurs et ses applications pour pouvoir changer d’algorithme ou de certificat rapidement, sans rien coder en dur et sans couper le service. »',
      '« Concrètement, on procède en 4 étapes : 1) faire l’inventaire de ses certificats — le CBOM, 2) prioriser les données sensibles, 3) tester le mode hybride, et 4) automatiser la gestion des certificats avec un protocole comme ACME. »',
    ],
  },
  {
    id: 9,
    part: 'Partie 2 · Les Solutions',
    speaker: 'Ruben',
    title: 'Calendrier officiel : 2025 → 2035',
    durationSec: 45,
    keyTakeaway: 'Dates clés NIST IR 8547 pour le QCM : 2030 dépréciation, 2035 interdiction.',
    script: [
      '« Et ce n’est plus de la science-fiction, les dates officielles sont déjà fixées par le NIST dans son rapport IR 8547. »',
      '« Entre 2024 et 2026, on standardise, on inventorie et on active le TLS hybride. »',
      '« En 2030, RSA et ECDSA seront officiellement dépréciés. Et en 2035, ils seront complètement interdits. »',
    ],
  },
  {
    id: 10,
    part: 'Conclusion & Vidéo',
    speaker: 'Arthur & Ruben',
    title: 'Résumé en 1 minute & Essentiel',
    durationSec: 70,
    keyTakeaway: 'Lancer la vidéo résumé d’1 minute puis ouvrir aux questions de la classe.',
    script: [
      'Ruben : « Pour récapituler tout ce qu’on vient de voir de manière dynamique, voici notre vidéo résumé d’une minute ! » (Cliquer sur Lecture)',
      'Arthur (après la vidéo) : « Merci pour votre attention ! Vous retrouverez tous les points essentiels pour le QCM dans notre fiche PDF. Est-ce que vous avez des questions ? »',
    ],
  },
];
