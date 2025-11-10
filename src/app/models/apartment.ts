export class Apartment {
  id!: string | number;
  apartNum!: number;
  floorNum!: number;
  surface!: number;
  terrace!: string;
  surfaceterrace!: number;
  category!: string;
  ResidenceId!: string; // Changed to string to match Residence.id
  prixParNuit?: number; // Prix par nuit pour l'appartement
  disponibilites?: { debut: Date, fin: Date }[]; // Périodes de disponibilité
}