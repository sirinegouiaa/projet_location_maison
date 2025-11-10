import { Component, OnInit, ViewChild } from '@angular/core';
import { ResidenceConsumerService } from 'src/app/services/residence-consumer.service';
import { AuthService } from 'src/app/services/auth.service';
import { ChartDataService } from 'src/app/services/chart-data.service';
import { Residence } from 'src/app/models/residence';
import { User } from 'src/app/models/user';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart: BaseChartDirective | undefined;

  // Date actuelle
  today: Date = new Date();

  // Statistiques générales
  totalResidences = 0;
  totalAppartements = 0;
  totalClients = 0;
  topResidences: { name: string, apartmentCount: number }[] = [];

  // Chargement des données
  isLoading = true;
  chartError = false;

  // Configuration des graphiques
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        ticks: {
          font: {
            size: 11
          }
        }
      },
      y: {
        min: 0,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        ticks: {
          font: {
            size: 11
          }
        }
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          boxWidth: 15,
          padding: 15,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: 10,
        titleFont: {
          size: 13
        },
        bodyFont: {
          size: 12
        },
        displayColors: true,
        boxWidth: 10,
        boxHeight: 10,
        boxPadding: 5
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart'
    },
    elements: {
      line: {
        tension: 0.4
      },
      point: {
        radius: 4,
        hitRadius: 10,
        hoverRadius: 6
      }
    }
  };

  // Types de graphiques
  public barChartType: ChartType = 'bar';
  public pieChartType: ChartType = 'pie';
  public lineChartType: ChartType = 'line';
  public doughnutChartType: ChartType = 'doughnut';

  // Données des graphiques
  public residencesChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  public reservationsMonthlyChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  public reservationsStatusChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: []
  };

  public apartmentsCategoryChartData: ChartData<'pie'> = {
    labels: [],
    datasets: []
  };

  constructor(
    private _residenceConsumer: ResidenceConsumerService,
    private _authService: AuthService,
    private _chartDataService: ChartDataService
  ) {}

  ngOnInit(): void {
    // Récupération des données des résidences
    this._residenceConsumer.fetchAll().subscribe({
      next: (residences: Residence[]) => {
        this.totalResidences = residences.length;
        this.totalAppartements = residences.reduce(
          (acc, r) => acc + (r.nbreAppartements || 0),
          0
        );

        this.topResidences = residences
          .map(r => ({
            name: r.name,
            apartmentCount: r.nbreAppartements || 0
          }))
          .sort((a, b) => b.apartmentCount - a.apartmentCount)
          .slice(0, 3);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des résidences :', err);
      }
    });

    // Récupération des utilisateurs (clients)
    this._authService.getUsersByRole('user').subscribe({
      next: (users: User[]) => {
        this.totalClients = users.length;  // Nombre total de clients
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs :', err);
      }
    });

    // Chargement des données pour les graphiques
    this.loadChartData();
  }

  // Méthode pour charger les données des graphiques
  loadChartData(): void {
    this.isLoading = true;
    this.chartError = false;

    this._chartDataService.getAllChartData().subscribe({
      next: (data) => {
        // Mise à jour des données des graphiques
        this.residencesChartData = data.residencesByApartmentCount;
        this.reservationsMonthlyChartData = data.reservationsByMonth;
        this.reservationsStatusChartData = data.reservationsByStatus;
        this.apartmentsCategoryChartData = data.apartmentsByCategory;

        this.isLoading = false;

        // Mettre à jour les graphiques
        if (this.chart) {
          this.chart.update();
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement des données des graphiques :', err);
        this.isLoading = false;
        this.chartError = true;
      }
    });
  }

  // Méthode pour actualiser les graphiques
  refreshCharts(): void {
    this.loadChartData();
  }

  // Méthode pour télécharger un graphique
  downloadChart(chartId: string): void {
    // Trouver le canvas du graphique
    const canvas = document.querySelector(`canvas`) as HTMLCanvasElement;
    if (!canvas) {
      console.error('Canvas non trouvé');
      return;
    }

    try {
      // Convertir le canvas en image
      const image = canvas.toDataURL('image/png');

      // Créer un lien de téléchargement
      const link = document.createElement('a');
      link.download = `${chartId}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = image;

      // Déclencher le téléchargement
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erreur lors du téléchargement du graphique :', error);
    }
  }
}
