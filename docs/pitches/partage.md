# Pitch — Partager un séjour

## Le problème

Le lien d'un séjour est la porte d'entrée de toute la famille, mais il ne se partage pas depuis l'application :

- **À la création.** L'organisateur crée le séjour, atterrit dans l'espace organisateur et doit retrouver le lien famille, le sélectionner, le copier, puis revenir dans sa messagerie. Sur un téléphone, la barre d'adresse se manipule mal.
- **En cours de séjour.** Une tante demande « c'est quoi déjà le lien ? » dans le groupe familial. Chacun doit retrouver le message d'il y a trois semaines, ou recopier l'adresse à la main.
- **À table.** On veut inviter quelqu'un qui arrive le lendemain, sans lui envoyer un lien tronqué par un aperçu de messagerie.
- **Le mauvais lien.** Le lien organisateur traîne dans la même carte que le lien famille. Copié par erreur, il donne à tout le groupe le droit de relancer le tirage des corvées.

## La proposition

Un bouton « Partager » dans la barre du haut de chaque séjour ouvre la feuille de partage du système (SMS, WhatsApp, e-mail…) avec le nom, les dates et le lien famille. Un navigateur sans partage natif affiche une fenêtre avec le lien à copier. Dans « Organisation », le lien famille se partage de la même façon ; le lien organisateur reste à copier seul, avec un avertissement.

## User stories

**Participant**

1. En tant que participant, je veux partager le séjour en un geste depuis mon téléphone, afin d'inviter quelqu'un sans copier l'adresse du navigateur.
   *Critère : le bouton ouvre la feuille de partage native avec le lien famille et un message lisible.*
2. En tant que participant sur ordinateur, je veux obtenir le lien quand le navigateur ne sait pas partager, afin de l'envoyer par le moyen de mon choix.
   *Critère : une fenêtre affiche le lien, le sélectionne et propose « Copier le lien ».*
3. En tant que participant, je veux que le message partagé rappelle le nom et les dates du séjour, afin que le destinataire sache de quoi il s'agit avant d'ouvrir le lien.

**Organisateur**

4. En tant qu'organisateur, je veux partager le lien famille depuis « Organisation », afin de le diffuser juste après la création du séjour.
   *Critère : le bouton se trouve à côté du lien famille, sans passer par la barre d'adresse.*
5. En tant qu'organisateur, je veux que le lien organisateur ne soit jamais proposé au partage, afin de ne pas donner la configuration du séjour à toute la famille.
   *Critère : le lien organisateur reste flouté et copiable seul, avec la mention « donne tous les droits, à ne pas diffuser ».*

**Co-organisateur**

6. En tant que co-organisateur, je veux partager le séjour comme n'importe quel participant, afin d'aider à inviter la famille.

## Décisions

- **On partage le séjour, pas l'accueil.** Le lien `/` liste tous les séjours ; le lien famille `/s/<slug>` est le bon objet. Partager l'application entière reste hors périmètre.
- **Feuille native d'abord, copie ensuite.** `navigator.share` quand il existe ; sinon une fenêtre avec le lien. Une annulation ne montre aucune erreur.
- **Le lien organisateur ne se partage pas.** Il se copie depuis la carte des liens, avec un avertissement renforcé.
- **Pas de QR code.** Le lien et la feuille de partage suffisent ; le QR code ajouterait une dépendance pour un usage marginal.
- **Message court.** Le nom, les dates et une phrase ; l'adresse et les consignes restent dans le séjour, où elles sont à jour.

## Hors périmètre

- Un QR code, à l'écran ou sur une fiche imprimée.
- Le partage de l'accueil `/` et de la liste de tous les séjours.
- Des liens d'invitation nominatifs ou à durée limitée.
- Des boutons pré-remplis par messagerie (WhatsApp, SMS) en plus de la feuille native.
- Un compteur ou des statistiques de partage.
