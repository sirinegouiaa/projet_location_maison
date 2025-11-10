import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { Residence } from '../models/residence';
import { Apartment } from '../models/apartment';
import { Reservation } from '../models/reservation';

@Injectable({
  providedIn: 'root'
})
export class ChartDataService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  // Récupérer les données pour le graphique des résidences par nombre d'appartements
  getResidencesByApartmentCount(): Observable<any> {
    return this.http.get<Residence[]>(`${this.apiUrl}/residence`).pipe(
      map(residences => {
        const labels = residences.map(r => r.name);
        const data = residences.map(r => r.nbreAppartements || 0);

        return {
          labels,
          datasets: [{
            label: 'Nombre d\'appartements',
            data,
            backgroundColor: [
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(153, 102, 255, 0.6)',
              'rgba(255, 159, 64, 0.6)'
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)',
              'rgba(255, 159, 64, 1)'
            ],
            borderWidth: 1
          }]
        };
      })
    );
  }

  // Récupérer les données pour le graphique des réservations par mois
  getReservationsByMonth(): Observable<any> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations`).pipe(
      map(reservations => {
        // Initialiser les compteurs pour chaque mois
        const monthCounts = Array(12).fill(0);

        // Compter les réservations par mois
        reservations.forEach(reservation => {
          const date = new Date(reservation.dateReservation);
          const month = date.getMonth(); // 0-11
          monthCounts[month]++;
        });

        const monthNames = [
          'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
          'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
        ];

        return {
          labels: monthNames,
          datasets: [{
            label: 'Réservations par mois',
            data: monthCounts,
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
            tension: 0.4,
            fill: true
          }]
        };
      })
    );
  }

  // Récupérer les données pour le graphique des statuts de réservation
  getReservationsByStatus(): Observable<any> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations`).pipe(
      map(reservations => {
        // Compter les réservations par statut
        const statusCounts = {
          pending: 0,
          confirmed: 0,
          cancelled: 0
        };

        reservations.forEach(reservation => {
          if (reservation.status === 'pending') statusCounts.pending++;
          else if (reservation.status === 'confirmed') statusCounts.confirmed++;
          else if (reservation.status === 'cancelled') statusCounts.cancelled++;
        });

        return {
          labels: ['En attente', 'Confirmées', 'Annulées'],
          datasets: [{
            data: [statusCounts.pending, statusCounts.confirmed, statusCounts.cancelled],
            backgroundColor: [
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(255, 99, 132, 0.6)'
            ],
            borderColor: [
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(255, 99, 132, 1)'
            ],
            borderWidth: 1
          }]
        };
      })
    );
  }

  // Récupérer les données pour le graphique des appartements par catégorie
  getApartmentsByCategory(): Observable<any> {
    return this.http.get<Apartment[]>(`${this.apiUrl}/Apartment`).pipe(
      map(apartments => {
        // Compter les appartements par catégorie
        const categoryCounts: {[key: string]: number} = {};

        apartments.forEach(apartment => {
          const category = apartment.category || 'Non spécifié';
          categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        });

        const categories = Object.keys(categoryCounts);
        const counts = categories.map(category => categoryCounts[category]);

        return {
          labels: categories,
          datasets: [{
            label: 'Appartements par catégorie',
            data: counts,
            backgroundColor: [
              'rgba(153, 102, 255, 0.6)',
              'rgba(255, 159, 64, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)'
            ],
            borderColor: [
              'rgba(153, 102, 255, 1)',
              'rgba(255, 159, 64, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)'
            ],
            borderWidth: 1
          }]
        };
      })
    );
  }

  // Récupérer toutes les données pour les graphiques
  getAllChartData(): Observable<any> {
    return forkJoin({
      residencesByApartmentCount: this.getResidencesByApartmentCount(),
      reservationsByMonth: this.getReservationsByMonth(),
      reservationsByStatus: this.getReservationsByStatus(),
      apartmentsByCategory: this.getApartmentsByCategory()
    });
  }
}
