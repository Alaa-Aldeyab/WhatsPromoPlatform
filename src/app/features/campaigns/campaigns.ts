import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export type CampaignStatus = 'Sent' | 'Scheduled' | 'Draft' | 'Failed';

export interface Campaign {
  id: number;
  name: string;
  status: CampaignStatus;
  estimatedRecipients: number;
  date: string;
}

@Component({
  selector: 'app-campaigns',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './campaigns.html',
  styleUrl: './campaigns.css',
})
export class Campaigns {
  // ── Table ──────────────────────────────────────────────────────
  protected searchQuery = signal('');

  protected readonly allCampaigns: Campaign[] = [
    { id: 1, name: 'Eid Al-Adha Greetings',      status: 'Sent',      estimatedRecipients: 1240, date: '2026-06-03' },
    { id: 2, name: 'Summer Sale Announcement',    status: 'Scheduled', estimatedRecipients:  870, date: '2026-06-15' },
    { id: 3, name: 'New Subscriber Welcome',      status: 'Sent',      estimatedRecipients:  342, date: '2026-05-28' },
    { id: 4, name: 'Product Launch — Pro Plan',   status: 'Draft',     estimatedRecipients:  500, date: '2026-06-20' },
    { id: 5, name: 'Weekend Flash Offer',         status: 'Failed',    estimatedRecipients:  650, date: '2026-05-17' },
    { id: 6, name: 'Monthly Newsletter — June',   status: 'Scheduled', estimatedRecipients: 1100, date: '2026-06-10' },
    { id: 7, name: 'VIP Customer Exclusive Deal', status: 'Sent',      estimatedRecipients:  210, date: '2026-05-22' },
    { id: 8, name: 'Re-engagement Campaign',      status: 'Draft',     estimatedRecipients:  430, date: '2026-06-25' },
  ];

  protected filteredCampaigns = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.allCampaigns;
    return this.allCampaigns.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q) ||
        c.date.includes(q),
    );
  });

  protected onSearch(value: string) {
    this.searchQuery.set(value);
  }

  protected statusChipClass(status: CampaignStatus): string {
    const map: Record<CampaignStatus, string> = {
      Sent:      'bg-emerald-100 text-emerald-700',
      Scheduled: 'bg-sky-100 text-sky-700',
      Draft:     'bg-slate-100 text-slate-600',
      Failed:    'bg-rose-100 text-rose-700',
    };
    return map[status];
  }

  // ── Modal ──────────────────────────────────────────────────────
  protected readonly TOTAL_STEPS = 5;
  protected isModalOpen  = signal(false);
  protected currentStep  = signal(1);

  // Step 1 — Campaign Name
  protected campaignName  = signal('');
  protected nameError     = signal('');
  protected nameTouched   = signal(false);

  // Step 2 — Template Selection
  protected templateId    = signal<string | null>(null);
  protected templateError = signal('');
  protected templateTouched = signal(false);
  // Mock templates array
  protected readonly templates = [
    { id: 'tpl1', name: 'Basic Template', description: 'A simple text template.' },
    { id: 'tpl2', name: 'Rich Media Template', description: 'Includes images and video.' },
    { id: 'tpl3', name: 'Promotional Template', description: 'Designed for promotions.' },
  ];

  // Step 3 — Media Upload
  protected mediaFile      = signal<File | null>(null);
  protected mediaPreviewUrl = signal<string>('');

  // Step 4 — Audience Selection
  protected audienceId    = signal<string | null>(null);
  protected audienceError = signal('');
  protected audienceTouched = signal(false);
  // Mock audience groups
  protected readonly audiences = [
    { id: 'aud1', name: 'All Subscribers', count: 5000 },
    { id: 'aud2', name: 'Premium Users', count: 1200 },
    { id: 'aud3', name: 'Recent Engagers', count: 800 },
  ];

  // Step 5 — Scheduling
  protected scheduleOption = signal<'now' | 'later'>('now');
  protected scheduledDate  = signal<string>('');
  protected scheduleError  = signal('');
  protected scheduleTouched = signal(false);

  protected get canGoNext(): boolean {
    switch (this.currentStep()) {
      case 1:
        return this.campaignName().trim().length > 0;
      case 2:
        return !!this.templateId();
      case 3:
        // Media step is optional, always allow next
        return true;
      case 4:
        return !!this.audienceId();
      case 5:
        if (this.scheduleOption() === 'now') return true;
        return !!this.scheduledDate();
      default:
        return false;
    }
  }

  protected openModal() {
    this.resetWizard();
    this.isModalOpen.set(true);
  }

  protected closeModal() {
    this.isModalOpen.set(false);
  }

  protected resetWizard() {
    this.currentStep.set(1);
    this.campaignName.set('');
    this.nameError.set('');
    this.nameTouched.set(false);
    this.templateId.set(null);
    this.templateError.set('');
    this.templateTouched.set(false);
    this.mediaFile.set(null);
    this.mediaPreviewUrl.set('');
    this.audienceId.set(null);
    this.audienceError.set('');
    this.audienceTouched.set(false);
    this.scheduleOption.set('now');
    this.scheduledDate.set('');
    this.scheduleError.set('');
    this.scheduleTouched.set(false);
  }

  protected onNameInput(value: string) {
    this.campaignName.set(value);
    this.nameTouched.set(true);
    this.nameError.set(value.trim() ? '' : 'Campaign name is required.');
  }

  protected nextStep() {
    // Validate current step before advancing
    switch (this.currentStep()) {
      case 1:
        if (!this.campaignName().trim()) {
          this.nameTouched.set(true);
          this.nameError.set('Campaign name is required.');
          return;
        }
        this.nameError.set('');
        break;
      case 2:
        if (!this.templateId()) {
          this.templateTouched.set(true);
          this.templateError.set('Please select a template.');
          return;
        }
        this.templateError.set('');
        break;
      case 4:
        if (!this.audienceId()) {
          this.audienceTouched.set(true);
          this.audienceError.set('Please select an audience.');
          return;
        }
        this.audienceError.set('');
        break;
      case 5:
        if (this.scheduleOption() === 'later' && !this.scheduledDate()) {
          this.scheduleTouched.set(true);
          this.scheduleError.set('Please pick a date and time.');
          return;
        }
        this.scheduleError.set('');
        break;
    }
    this.currentStep.update((s) => Math.min(s + 1, this.TOTAL_STEPS));
  }

  protected prevStep() {
    this.currentStep.update((s) => Math.max(s - 1, 1));
  }

  protected createCampaign() {
    const newId = Math.max(...this.allCampaigns.map(c => c.id)) + 1;
    const now = new Date();
    const dateStr = this.scheduleOption() === 'later' && this.scheduledDate()
      ? this.scheduledDate()
      : now.toISOString().split('T')[0];
    const status: CampaignStatus = this.scheduleOption() === 'now' ? 'Sent' : 'Scheduled';
    const campaign: Campaign = {
      id: newId,
      name: this.campaignName(),
      status,
      estimatedRecipients: this.audienceId()
        ? this.audiences.find(a => a.id === this.audienceId())?.count ?? 0
        : 0,
      date: dateStr,
    };
    this.allCampaigns.push(campaign);
    this.closeModal();
    // Simple success feedback
    alert('Campaign created successfully!');
    this.resetWizard();
  }
  protected onMediaSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.mediaFile.set(file);
      const reader = new FileReader();
      reader.onload = () => {
        this.mediaPreviewUrl.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }
}

