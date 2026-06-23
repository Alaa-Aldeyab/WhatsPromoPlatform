import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';

import { DashboardService } from './dashboard.service';
import { CommonModule } from '@angular/common';
import { Chart, type ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements AfterViewInit, OnDestroy, OnInit {
  totalContacts = signal<number>(0);
  totalCampaigns = signal<number>(0);

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.dashboardService.getStats().subscribe(stats => {
      this.totalContacts.set(stats.contacts);
      this.totalCampaigns.set(stats.campaigns);
    });
  }

  @ViewChild('monthlyChart', { static: false }) monthlyChart?: ElementRef<HTMLCanvasElement>;
  private chartInstance?: Chart<'bar'>;



  ngAfterViewInit() {
    if (!this.monthlyChart) {
      return;
    }

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
        datasets: [
          {
            label: 'Sent',
            data: [900, 1100, 1250, 1400, 1600],
            backgroundColor: '#94a3b8',
            borderRadius: 12,
            borderSkipped: false
          },
          {
            label: 'Delivered',
            data: [860, 1050, 1200, 1360, 1550],
            backgroundColor: '#16a34a',
            borderRadius: 12,
            borderSkipped: false
          },
          {
            label: 'Read',
            data: [700, 840, 970, 1100, 1250],
            backgroundColor: '#10b981',
            borderRadius: 12,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 16,
              color: '#475569'
            }
          },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleColor: '#ffffff',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(148, 163, 184, 0.2)',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#64748b',
              font: {
                size: 12
              }
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(148, 163, 184, 0.15)'
            },
            ticks: {
              color: '#64748b',
              font: {
                size: 12
              }
            }
          }
        },
        interaction: {
          mode: 'nearest',
          intersect: false
        }
      }
    };

    this.chartInstance = new Chart(this.monthlyChart.nativeElement, config);
  }

  ngOnDestroy() {
    this.chartInstance?.destroy();
  }
}