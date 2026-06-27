import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface KpiData {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  isPositive?: boolean;
}

@Component({
  selector: 'app-dashboard-kpi-card', // هذا الـ Selector المستخدم في الـ HTML
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-md cursor-pointer">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">
            {{ cardData().title }}
          </p>
          <h3 class="text-3xl font-bold text-gray-900 mt-2">
            {{ cardData().value }}
          </h3>
        </div>
        
        <div class="p-3 rounded-lg bg-emerald-50 text-emerald-600">
          <svg *ngIf="cardData().icon === 'users'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m16-10a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          <svg *ngIf="cardData().icon === 'paper-plane'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
          <svg *ngIf="cardData().icon === 'check-circle'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <svg *ngIf="cardData().icon === 'envelope-open'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 19v-8.93a2 2 0 01.89-1.664l8-4.8a2 2 0 012.22 0l8 4.8A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14-.76a2 2 0 00-2.22 0l-1.14.76"></path></svg>
        </div>
      </div>
      
      <div class="flex items-center mt-4" *ngIf="cardData().trend">
        <span class="text-xs font-semibold px-2 py-0.5 rounded" 
              [ngClass]="cardData().isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'">
          {{ cardData().trend }}
        </span>
      </div>
    </div>
  `
})
export class DashboardKpiCardComponent {
  // هذا الـ input signal الذي يستقبل البيانات من الكومبوننت الأب
  cardData = input.required<KpiData>();
}