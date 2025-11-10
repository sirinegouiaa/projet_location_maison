import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Apartment } from 'src/app/models/apartment';
import { Reservation } from 'src/app/models/reservation';
import { ReservationService } from 'src/app/services/reservation.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-reservation-form',
  templateUrl: './reservation-form.component.html',
  styleUrls: ['./reservation-form.component.css']
})
export class ReservationFormComponent implements OnInit {
  @Input() apartment: Apartment | null = null;
  @Output() reservationComplete = new EventEmitter<boolean>();

  reservationForm: FormGroup;
  prixTotal: number = 0;
  isAvailable: boolean = true;
  isLoading: boolean = false;
  errorMessage: string = '';
  minDate: string = new Date().toISOString().split('T')[0]; // Date minimum = aujourd'hui

  // Options de paiement
  methodesPayment = [
    { id: 'carte', name: 'Carte bancaire' },
    { id: 'cheque', name: 'Chèque' },
    { id: 'especes', name: 'Espèces' }
  ];

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private authService: AuthService
  ) {
    this.reservationForm = this.fb.group({
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      methodePaiement: ['carte', Validators.required]
    });
  }

  ngOnInit(): void {
    // Réinitialiser le formulaire quand l'appartement change
    if (this.apartment) {
      this.resetForm();
    }

    // Écouter les changements de dates
    this.reservationForm.get('dateDebut')?.valueChanges.subscribe(() => this.checkDatesAndCalculatePrice());
    this.reservationForm.get('dateFin')?.valueChanges.subscribe(() => this.checkDatesAndCalculatePrice());
  }

  resetForm(): void {
    this.reservationForm.reset({
      dateDebut: '',
      dateFin: '',
      methodePaiement: 'carte'
    });
    this.prixTotal = 0;
    this.isAvailable = true;
    this.errorMessage = '';
  }

  // Vérifier les dates et calculer le prix
  checkDatesAndCalculatePrice(): void {
    const dateDebut = this.reservationForm.get('dateDebut')?.value;
    const dateFin = this.reservationForm.get('dateFin')?.value;

    if (dateDebut && dateFin && this.apartment) {
      // Vérifier que la date de fin est après la date de début
      if (new Date(dateFin) <= new Date(dateDebut)) {
        this.errorMessage = 'La date de fin doit être postérieure à la date de début.';
        this.isAvailable = false;
        return;
      }

      // Vérifier la disponibilité
      this.isLoading = true;
      this.reservationService.checkAvailability(
        this.apartment.id,
        new Date(dateDebut),
        new Date(dateFin)
      ).subscribe({
        next: (isAvailable) => {
          this.isAvailable = isAvailable;
          this.isLoading = false;

          if (isAvailable) {
            // Calculer le prix total
            this.prixTotal = this.reservationService.calculateTotalPrice(
              this.apartment?.prixParNuit || 0,
              new Date(dateDebut),
              new Date(dateFin)
            );
            this.errorMessage = '';
          } else {
            this.errorMessage = 'Cette période n\'est pas disponible. Veuillez choisir une autre période.';
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = 'Erreur lors de la vérification de disponibilité.';
          console.error(err);
        }
      });
    }
  }

  // Soumettre la réservation
  onSubmit(): void {
    if (this.reservationForm.valid && this.apartment && this.isAvailable) {
      const userId = this.authService.getUserId();

      if (!userId) {
        this.errorMessage = 'Vous devez être connecté pour effectuer une réservation.';
        return;
      }

      const dateDebut = this.reservationForm.get('dateDebut')?.value;
      const dateFin = this.reservationForm.get('dateFin')?.value;
      const methodePaiement = this.reservationForm.get('methodePaiement')?.value;

      if (!dateDebut || !dateFin) {
        this.errorMessage = 'Veuillez sélectionner une période de réservation.';
        return;
      }

      const reservation: Reservation = {
        id: 0, // Sera généré par le service
        apartmentId: this.apartment.id,
        userId: userId,
        dateReservation: new Date(),
        dateDebut: new Date(dateDebut),
        dateFin: new Date(dateFin),
        prixTotal: this.prixTotal,
        methodePaiement: methodePaiement,
        status: 'pending'
      };

      this.isLoading = true;
      this.reservationService.createReservation(reservation).subscribe({
        next: () => {
          this.isLoading = false;
          this.reservationComplete.emit(true);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = 'Erreur lors de la création de la réservation.';
          console.error(err);
        }
      });
    }
  }
}
