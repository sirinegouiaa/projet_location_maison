import { Component, OnInit } from '@angular/core';
import { ReservationService } from 'src/app/services/reservation.service';
import { ApartmentService } from 'src/app/services/apartment.service';
import { ResidenceService } from 'src/app/services/residence.service';
import { Reservation } from 'src/app/models/reservation';
import { Apartment } from 'src/app/models/apartment';
import { Residence } from 'src/app/models/residence';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.css']
})
export class HistoriqueComponent implements OnInit {
  historyReservations: Reservation[] = [];
  apartments: Apartment[] = [];
  residences: Residence[] = [];
  isLoading: boolean = true;
  error: string = '';

  // Filtres
  statusFilter: string = 'all'; // 'all', 'confirmed', 'cancelled'

  constructor(
    private reservationService: ReservationService,
    private apartmentService: ApartmentService,
    private residenceService: ResidenceService
  ) {}

  ngOnInit(): void {
    this.loadData();

    // Recharger les données toutes les 2 secondes pour voir les mises à jour
    setInterval(() => {
      this.loadData(false); // Ne pas afficher le spinner lors des rechargements automatiques
    }, 2000);
  }

  loadData(showSpinner: boolean = true): void {
    if (showSpinner) {
      this.isLoading = true;
    }

    // Charger les résidences
    this.residenceService.getResidences().subscribe({
      next: (residences) => {
        this.residences = residences;

        // Charger les appartements
        this.apartmentService.getApartments().subscribe({
          next: (apartments) => {
            this.apartments = apartments;

            // Charger l'historique des réservations
            this.reservationService.getHistoryReservations().subscribe({
              next: (reservations) => {
                this.historyReservations = reservations;
                this.isLoading = false;
                this.error = ''; // Effacer les erreurs précédentes
              },
              error: (err) => {
                this.error = 'Erreur lors du chargement de l\'historique des réservations';
                this.isLoading = false;
                console.error(err);
              }
            });
          },
          error: (err) => {
            this.error = 'Erreur lors du chargement des appartements';
            this.isLoading = false;
            console.error(err);
          }
        });
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des résidences';
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  getApartment(apartmentId: string | number): Apartment | undefined {
    return this.apartments.find(a => a.id === apartmentId);
  }

  getResidence(residenceId: string | null | undefined): string {
    if (!residenceId) return '---';
    const residence = this.residences.find(r => r.id === residenceId);
    return residence ? residence.name : '---';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'confirmed': return 'badge bg-success';
      case 'cancelled': return 'badge bg-danger';
      default: return 'badge bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'confirmed': return 'Confirmée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  }

  // Filtrer les réservations par statut
  getFilteredReservations(): Reservation[] {
    if (this.statusFilter === 'all') {
      return this.historyReservations;
    }
    return this.historyReservations.filter(r => r.status === this.statusFilter);
  }
}
