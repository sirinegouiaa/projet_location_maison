import { Component, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ResidenceService } from '../../../services/residence.service';
import { Router } from '@angular/router';
import { ResidenceConsumerService } from 'src/app/services/residence-consumer.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-add-residence',
  templateUrl: './add-residence.component.html',
  styleUrls: ['./add-residence.component.css'],
})
export class AddResidenceComponent implements AfterViewInit {

  constructor(
    private _residenceService: ResidenceService,
    private _router: Router,
    private _consumer: ResidenceConsumerService
  ) {}

  map: any;
  marker: any;

  residence: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    address: new FormControl('', [Validators.required]),
    image: new FormControl('', [Validators.required]),
    status: new FormControl('Disponible'),
    floor: new FormControl('', [Validators.required, Validators.min(1)]),
    nbreAppartements: new FormControl('', [Validators.required, Validators.min(1)])
  });

  ngAfterViewInit(): void {
    this.initMap();
  }

  initMap(): void {
    this.map = L.map('map').setView([34.0, 9.0], 6); // Centré sur la Tunisie

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      if (this.marker) {
        this.map.removeLayer(this.marker);
      }

      this.marker = L.marker([lat, lng]).addTo(this.map);

      // ✅ Utilisation du proxy pour appeler Nominatim
      fetch(`/nominatim/reverse?lat=${lat}&lon=${lng}&format=json`)
        .then(response => response.json())
        .then(data => {
          const address = data.display_name;
          this.residence.get('address')?.setValue(address);
        })
        .catch(error => {
          console.error('Erreur géocodage inversé :', error);
        });
    });
  }

  add(): void {
    this._consumer.add(this.residence.getRawValue()).subscribe({
      next: () => this._router.navigate(['/residences']),
    });
    this.residence.reset();
  }
}
