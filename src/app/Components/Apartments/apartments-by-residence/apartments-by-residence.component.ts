import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApartmentService } from 'src/app/services/apartment.service';
import { ResidenceService } from 'src/app/services/residence.service';
import { ReservationService } from 'src/app/services/reservation.service';
import { AuthService } from 'src/app/services/auth.service';
import { Apartment } from 'src/app/models/apartment';
import { Residence } from 'src/app/models/residence';
import { Reservation } from 'src/app/models/reservation';

declare var bootstrap: any; // Pour utiliser Bootstrap modal

@Component({
  selector: 'app-apartments-by-residence',
  templateUrl: './apartments-by-residence.component.html',
  styleUrls: ['./apartments-by-residence.component.css'],
})
export class ApartmentsByResidenceComponent implements OnInit {
  apartments: Apartment[] = [];
  residences: Residence[] = [];
  residence: Residence | null = null;
  selectedApartment: Apartment | null = null;
  residenceId: string = '';
  detailsModal: any;
  isLoggedIn: boolean = false;

  constructor(
    private _activated: ActivatedRoute,
    private _apartmentService: ApartmentService,
    private _residenceService: ResidenceService,
    private _reservationService: ReservationService,
    private _authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.residenceId = this._activated.snapshot.params['id']; // Keep as string
    this.isLoggedIn = this._authService.isLoggedIn();

    // Charger les résidences
    this._residenceService.getResidences().subscribe((res) => {
      this.residences = res;
      // Récupérer les détails de la résidence actuelle
      this.residence = this.residences.find(r => r.id === this.residenceId) || null;
    });

    // Charger les appartements filtrés par résidence
    this._apartmentService.getApartments().subscribe((data: Apartment[]) => {
      this.apartments = data.filter((a: Apartment) => a.ResidenceId === this.residenceId);
    });

    // Initialiser le modal après le chargement de la vue
    setTimeout(() => {
      this.detailsModal = new bootstrap.Modal(document.getElementById('apartmentDetailsModal'));
    }, 500);
  }

  // Méthode pour récupérer le nom de la résidence en fonction de son ID
  getResidence(ResidenceId: string | null | undefined): string {
    if (ResidenceId === null || ResidenceId === undefined) {
      return '---';
    }
    const residence = this.residences.find((res) => res.id === ResidenceId);
    return residence ? residence.name : '---';
  }

  // Ouvrir le modal de détails
  openDetailsModal(apartment: Apartment): void {
    this.selectedApartment = apartment;
    this.detailsModal.show();

    // Masquer le formulaire de réservation
    const reservationSection = document.querySelector('.reservation-section');
    if (reservationSection) {
      reservationSection.classList.remove('show-reservation');
    }
  }

  // Ouvrir le formulaire de réservation
  openReservationForm(apartment: Apartment): void {
    this.selectedApartment = apartment;
    this.detailsModal.show();

    // Afficher le formulaire de réservation
    setTimeout(() => {
      const reservationSection = document.querySelector('.reservation-section');
      if (reservationSection) {
        reservationSection.classList.add('show-reservation');

        // Faire défiler jusqu'au formulaire
        const reservationForm = document.querySelector('app-reservation-form');
        if (reservationForm) {
          reservationForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 300);
  }

  // Gérer la complétion de la réservation
  onReservationComplete(success: boolean): void {
    if (success) {
      alert('Réservation effectuée avec succès !');
      // Fermer le modal
      if (this.detailsModal) {
        this.detailsModal.hide();
      }
      // Rediriger vers la page des réservations
      this.router.navigate(['/reservation']);
    }
  }
}