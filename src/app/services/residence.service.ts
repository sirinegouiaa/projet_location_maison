import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Residence } from '../models/residence';

@Injectable({
  providedIn: 'root',
})
export class ResidenceService {

  private apiUrl = 'http://localhost:3000/residence';

  constructor(private http: HttpClient) {}

  // Récupère toutes les résidences
  getResidences(): Observable<Residence[]> {
    return this.http.get<Residence[]>(this.apiUrl);
  }

  // Récupère une résidence par son ID
  getResidenceById(id: string | number): Observable<Residence> {
    return this.http.get<Residence>(`${this.apiUrl}/${id}`);
  }

  // Ajoute une nouvelle résidence
  addResidence(residence: Residence): Observable<Residence> {
    return this.http.post<Residence>(this.apiUrl, residence);
  }

  // (optionnel) Mise à jour d'une résidence
  updateResidence(id: string | number, residence: Residence): Observable<Residence> {
    return this.http.put<Residence>(`${this.apiUrl}/${id}`, residence);
  }

  // (optionnel) Suppression d'une résidence
  deleteResidence(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
