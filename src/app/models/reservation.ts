import { Apartment } from "./apartment";

export interface Reservation {
  id: string | number;
  apartmentId: string | number;
  userId: string | number;
  dateReservation: Date;
  dateDebut?: Date; // Date de début de la réservation
  dateFin?: Date; // Date de fin de la réservation
  prixTotal?: number; // Prix total pour la période
  methodePaiement?: string; // 'cheque', 'especes', 'carte'
  status: string; // e.g., 'pending', 'confirmed', 'cancelled'
  apartment?: Apartment; // Optional: for joined apartment data
}