import { Component, OnInit } from '@angular/core';
import { ReservationService } from 'src/app/services/reservation.service';
import { ApartmentService } from 'src/app/services/apartment.service';
import { ResidenceService } from 'src/app/services/residence.service';
import { Reservation } from 'src/app/models/reservation';
import { Apartment } from 'src/app/models/apartment';
import { Residence } from 'src/app/models/residence';

@Component({
  selector: 'app-en-cours',
  templateUrl: './en-cours.component.html',
  styleUrls: ['./en-cours.component.css']
})
export class EnCoursComponent implements OnInit {
  pendingReservations: Reservation[] = [];
  apartments: Apartment[] = [];
  residences: Residence[] = [];
  isLoading: boolean = true;
  error: string = '';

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

            // Charger les réservations en cours
            this.reservationService.getPendingReservations().subscribe({
              next: (reservations) => {
                this.pendingReservations = reservations;
                this.isLoading = false;
                this.error = ''; // Effacer les erreurs précédentes
              },
              error: (err) => {
                this.error = 'Erreur lors du chargement des réservations';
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

  confirmReservation(id: string | number): void {
    if (confirm('Êtes-vous sûr de vouloir confirmer cette réservation ?')) {
      this.reservationService.updateReservationStatus(id, 'confirmed').subscribe({
        next: () => {
          this.pendingReservations = this.pendingReservations.filter(r => r.id !== id);
          alert('Réservation confirmée avec succès');
          // Rediriger vers la page d'historique après confirmation
          window.location.href = '/reservations/historique';
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de la confirmation de la réservation');
        }
      });
    }
  }

  cancelReservation(id: string | number): void {
    if (confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      this.reservationService.updateReservationStatus(id, 'cancelled').subscribe({
        next: () => {
          this.pendingReservations = this.pendingReservations.filter(r => r.id !== id);
          alert('Réservation annulée avec succès');
          // Rediriger vers la page d'historique après annulation
          window.location.href = '/reservations/historique';
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de l\'annulation de la réservation');
        }
      });
    }
  }
}
