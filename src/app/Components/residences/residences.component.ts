import { Component, OnInit, OnDestroy } from '@angular/core';
import { Residence } from '../../models/residence';
import { ResidenceConsumerService } from 'src/app/services/residence-consumer.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';


@Component({
  selector: 'app-residences',
  templateUrl: './residences.component.html',
  styleUrls: ['./residences.component.css'],
})
export class ResidencesComponent implements OnInit, OnDestroy {
  title: string = 'Gestion des Résidences';
  residences: Residence[] = [];
  selectedResidence: Residence | null = null;
  editedResidence: Residence | null = null;
  searchText: string = '';
  hide: boolean = true;
  editMode: boolean = false;
  userRole: string = '';
  mapUrl: SafeResourceUrl | null = null;
  private subscription: Subscription = new Subscription();

  constructor(
    private _residenceConsumer: ResidenceConsumerService,
    private _router: Router,
    private _authService: AuthService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.userRole = this._authService.getUserRole();
    this.subscription = this._residenceConsumer.fetchAll().subscribe({
      next: (residences: Residence[]) => {
        this.residences = residences;
      },
      error: (e) => {
        console.error(e);
        alert('❌ Erreur lors du chargement des résidences.');
      },
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  filterByAddress(): Residence[] {
    return this.residences.filter((residence) =>
      residence.address?.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  showLocation(residence: Residence): void {
    this.selectedResidence = residence;
    this.hide = false;
    this.editMode = false;

    if (residence.address) {
      const url = `https://www.google.com/maps?q=${encodeURIComponent(residence.address)}&output=embed`;
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }


  editResidence(residence: Residence): void {
    this.editedResidence = { ...residence };
    this.editMode = true;
    this.hide = true; // Cacher la carte de localisation quand on édite

    // Faire défiler jusqu'au formulaire d'édition
    setTimeout(() => {
      const editForm = document.querySelector('#editResidenceForm');
      if (editForm) {
        editForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  cancelEdit(): void {
    this.editMode = false;
    this.editedResidence = null;
  }

  saveResidence(): void {
    if (!this.editedResidence || !this.editedResidence.id) {
      alert('❗ Données de résidence invalides.');
      return;
    }

    // Vérifier que les champs numériques sont bien des nombres
    if (typeof this.editedResidence.floor === 'string') {
      this.editedResidence.floor = parseInt(this.editedResidence.floor, 10);
    }

    if (typeof this.editedResidence.nbreAppartements === 'string') {
      this.editedResidence.nbreAppartements = parseInt(this.editedResidence.nbreAppartements, 10);
    }

    // Afficher un indicateur de chargement
    const loadingToast = document.createElement('div');
    loadingToast.className = 'position-fixed top-0 end-0 p-3 m-3 bg-info text-white rounded shadow';
    loadingToast.style.zIndex = '9999';
    loadingToast.innerHTML = '<div class="d-flex align-items-center"><div class="spinner-border spinner-border-sm me-2" role="status"></div><span>Mise à jour en cours...</span></div>';
    document.body.appendChild(loadingToast);

    this._residenceConsumer.update(this.editedResidence).subscribe({
      next: (updated: Residence) => {
        // Mettre à jour la résidence dans le tableau local
        const index = this.residences.findIndex(r => r.id === updated.id);
        if (index !== -1) {
          this.residences[index] = updated;
        }

        this.editMode = false;
        this.hide = true;
        this.editedResidence = null;

        // Supprimer l'indicateur de chargement
        document.body.removeChild(loadingToast);

        // Afficher un message de succès
        const successToast = document.createElement('div');
        successToast.className = 'position-fixed top-0 end-0 p-3 m-3 bg-success text-white rounded shadow';
        successToast.style.zIndex = '9999';
        successToast.innerHTML = '<div class="d-flex align-items-center"><i class="fas fa-check-circle me-2"></i><span>Résidence mise à jour avec succès !</span></div>';
        document.body.appendChild(successToast);

        // Supprimer le message après 3 secondes
        setTimeout(() => {
          document.body.removeChild(successToast);
        }, 3000);
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour de la résidence :', err);

        // Supprimer l'indicateur de chargement
        document.body.removeChild(loadingToast);

        // Afficher un message d'erreur
        const errorToast = document.createElement('div');
        errorToast.className = 'position-fixed top-0 end-0 p-3 m-3 bg-danger text-white rounded shadow';
        errorToast.style.zIndex = '9999';
        errorToast.innerHTML = '<div class="d-flex align-items-center"><i class="fas fa-exclamation-circle me-2"></i><span>Erreur lors de la mise à jour de la résidence.</span></div>';
        document.body.appendChild(errorToast);

        // Supprimer le message après 3 secondes
        setTimeout(() => {
          document.body.removeChild(errorToast);
        }, 3000);
      },
    });
  }

  deleteResidence(id: string | number | undefined): void {
    if (!id) {
      alert('❗ ID invalide.');
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer cette résidence ?')) {
      this._residenceConsumer.remove(id).subscribe({
        next: () => {
          alert('🗑️ Résidence supprimée avec succès.');
          this.residences = this.residences.filter((r) => r.id !== id);
        },
        error: (err) => {
          console.error(err);
          alert('❌ Erreur lors de la suppression.');
        },
      });
    }
  }

  trackById(index: number, item: Residence): string | number {
    return item.id;
  }
}
