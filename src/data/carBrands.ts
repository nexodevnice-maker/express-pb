/**
 * Marques proposées au choix (ADR-049).
 *
 * Elles remplacent l'identification payante par la plaque : le SIV est une
 * base réglementée que les fournisseurs revendent sous licence, et 39 $/mois
 * pour préremplir un champ n'a pas de sens ici. Le client connaît sa voiture.
 *
 * C'est aussi **souvent plus juste** que le SIV, qui garde des erreurs après
 * une revente ou une réimmatriculation.
 *
 * Les marques présentes sur le parc français, classées alphabétiquement.
 * « Autre marque » ferme la liste : aucune liste ne couvre tout, et on ne
 * laisse personne dehors.
 */

export const OTHER_BRAND = "Autre marque";

export const carBrands: string[] = [
  "Abarth",
  "Alfa Romeo",
  "Alpine",
  "Audi",
  "BMW",
  "Chevrolet",
  "Chrysler",
  "Citroën",
  "Cupra",
  "Dacia",
  "DS",
  "Fiat",
  "Ford",
  "Honda",
  "Hyundai",
  "Isuzu",
  "Iveco",
  "Jaguar",
  "Jeep",
  "Kia",
  "Land Rover",
  "Lexus",
  "Mazda",
  "Mercedes-Benz",
  "MG",
  "Mini",
  "Mitsubishi",
  "Nissan",
  "Opel",
  "Peugeot",
  "Polestar",
  "Porsche",
  "Renault",
  "Seat",
  "Škoda",
  "Smart",
  "SsangYong",
  "Subaru",
  "Suzuki",
  "Tesla",
  "Toyota",
  "Volkswagen",
  "Volvo",
  OTHER_BRAND,
];
