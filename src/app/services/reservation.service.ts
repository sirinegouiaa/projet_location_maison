import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Reservation } from '../models/reservation';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private apiUrl = 'http://localhost:3000/reservations';

  constructor(private http: HttpClient) {}

  createReservation(reservation: Reservation): Observable<Reservation> {
    // Générer un ID unique basé sur un timestamp
    const newReservation = {
      ...reservation,
      id: Date.now().toString() // Utiliser un timestamp comme ID unique
    };
    return this.http.post<Reservation>(this.apiUrl, newReservation);
  }

  // Vérifier la disponibilité d'un appartement pour une période donnée
  checkAvailability(apartmentId: string | number, dateDebut: Date, dateFin: Date): Observable<boolean> {
    return this.getReservations().pipe(
      map(reservations => {
        // Filtrer les réservations pour l'appartement spécifié qui sont confirmées ou en attente
        const apartmentReservations = reservations.filter(res =>
          res.apartmentId === apartmentId &&
          (res.status === 'confirmed' || res.status === 'pending') &&
          res.dateDebut && res.dateFin
        );

        // Vérifier s'il y a des chevauchements de dates
        const isAvailable = !apartmentReservations.some(res => {
          const resStart = new Date(res.dateDebut!);
          const resEnd = new Date(res.dateFin!);

          // Vérifier si les périodes se chevauchent
          return (
            (dateDebut >= resStart && dateDebut <= resEnd) || // La date de début est dans une période réservée
            (dateFin >= resStart && dateFin <= resEnd) || // La date de fin est dans une période réservée
            (dateDebut <= resStart && dateFin >= resEnd) // La période demandée englobe une période réservée
          );
        });

        return isAvailable;
      })
    );
  }

  // Calculer le prix total pour une période
  calculateTotalPrice(prixParNuit: number, dateDebut: Date, dateFin: Date): number {
    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return prixParNuit * diffDays;
  }

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  getReservationsByUserId(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}?userId=${userId}`);
  }

  // Récupérer les réservations en cours (status: pending)
  getPendingReservations(): Observable<Reservation[]> {
    return this.getReservations().pipe(
      map(reservations => reservations.filter(res => res.status === 'pending'))
    );
  }

  // Récupérer les réservations confirmées
  getConfirmedReservations(): Observable<Reservation[]> {
    return this.getReservations().pipe(
      map(reservations => reservations.filter(res => res.status === 'confirmed'))
    );
  }

  // Récupérer les réservations annulées
  getCancelledReservations(): Observable<Reservation[]> {
    return this.getReservations().pipe(
      map(reservations => reservations.filter(res => res.status === 'cancelled'))
    );
  }

  // Récupérer l'historique (confirmées + annulées)
  getHistoryReservations(): Observable<Reservation[]> {
    return this.getReservations().pipe(
      map(reservations => reservations.filter(res =>
        res.status === 'confirmed' || res.status === 'cancelled'))
    );
  }

  // Mettre à jour le statut d'une réservation
  updateReservationStatus(id: string | number, status: string): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.apiUrl}/${id}`, { status });
  }
}