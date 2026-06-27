import { Component, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CampaignsService } from './campaigns.service';
import { TemplatesService, TemplateItem } from '../templates/templates.service';
import { ContactsService, Contact } from '../contacts/contacts.service';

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
export class Campaigns implements OnInit {
  constructor(
    private campaignsService: CampaignsService,
    private templatesService: TemplatesService,
    private contactsService: ContactsService,
  ) {}

  // ── Table ──────────────────────────────────────────────────────
  protected searchQuery = signal('');
  protected allCampaigns: Campaign[] = [];
  protected editingId: number | null = null;

  // Data sources
  protected templates: TemplateItem[] = [];
  protected contacts: Contact[] = [];

  // Audiences derived from contacts (single "All Contacts" option)
  protected audiences: { id: string; name: string; count: number }[] = [];

  // Wizard signals
  protected campaignName = signal('');
  protected nameError = signal('');
  protected nameTouched = signal(false);

  protected templateId = signal<string | null>(null);
  protected templateError = signal('');
  protected templateTouched = signal(false);

  protected mediaFile = signal<File | null>(null);
  protected mediaPreviewUrl = signal('');

  protected audienceId = signal<string | null>(null);
  protected audienceError = signal('');
  protected audienceTouched = signal(false);

  protected scheduleOption = signal<'now' | 'later'>('now');
  protected scheduledDate = signal('');
  protected scheduleError = signal('');
  protected scheduleTouched = signal(false);

  protected readonly TOTAL_STEPS = 5;
  protected isModalOpen = signal(false);
  protected currentStep = signal(1);

  // ── Computed helpers ────────────────────────────────────────
  protected filteredCampaigns(): Campaign[] {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.allCampaigns;
    return this.allCampaigns.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q) ||
      c.date.includes(q)
    );
  }

  protected canGoNext = computed(() => {
    switch (this.currentStep()) {
      case 1: return !!this.campaignName().trim();
      case 2: return !!this.templateId();
      case 3: return true; // media optional
      case 4: return !!this.audienceId();
      case 5: return this.scheduleOption() === 'now' || !!this.scheduledDate();
      default: return false;
    }
  });

  // ── Lifecycle ───────────────────────────────────────────────
  ngOnInit(): void {
    this.loadCampaigns();
    this.loadTemplates();
    this.loadContacts();
  }

  // ── Data loading ─────────────────────────────────────────────
  protected loadCampaigns(): void {
    this.campaignsService.getCampaigns().subscribe(resp => {
      this.allCampaigns = resp.data.map((c: any) => ({
        id: c.id,
        name: c.name,
        status: c.status ? c.status.charAt(0).toUpperCase() + c.status.slice(1) : '',
        estimatedRecipients: c.recipients_count,
        date: c.scheduled_at || c.created_at
      }));
    });
  }

  protected loadTemplates(): void {
    this.templatesService.getTemplates().subscribe(res => {
      this.templates = res.data.map(t => ({
        id: String(t.id),
        name: t.name,
        status: t.status,
        category: t.category,
        language: t.language,
        body: t.body
      }));
      if (this.templates.length && !this.templateId()) {
        this.templateId.set(this.templates[0].id);
      }
    });
  }

  protected loadContacts(): void {
    this.contactsService.getContacts({ limit: 100 }).subscribe(res => {
      this.contacts = res.data;
      this.audiences = [{ id: 'all', name: 'All Contacts', count: this.contacts.length }];
      if (this.contacts.length && !this.audienceId()) {
        this.audienceId.set('all');
      }
    });
  }

  // ── Wizard navigation ───────────────────────────────────────
  protected onSearch(value: string): void {
    this.searchQuery.set(value);
  }

  protected onNameInput(value: string): void {
    this.campaignName.set(value);
    this.nameTouched.set(true);
    this.nameError.set(value.trim() ? '' : 'Campaign name is required.');
  }

  protected nextStep(): void {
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
    this.currentStep.update(s => Math.min(s + 1, this.TOTAL_STEPS));
  }

  protected prevStep(): void {
    this.currentStep.update(s => Math.max(s - 1, 1));
  }

  protected openModal(): void {
    this.resetWizard();
    this.isModalOpen.set(true);
  }

  protected closeModal(): void {
    this.isModalOpen.set(false);
  }

  protected resetWizard(): void {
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

  // ── Media handling ────────────────────────────────────────
  protected onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.mediaFile.set(file);
      const reader = new FileReader();
      reader.onload = () => this.mediaPreviewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  // ── CRUD operations ───────────────────────────────────────
  protected createCampaign(): void {
    const now = new Date();
    const dateStr = this.scheduleOption() === 'later' && this.scheduledDate()
      ? this.scheduledDate()
      : now.toISOString().split('T')[0];
    const status: CampaignStatus = this.scheduleOption() === 'now' ? 'Sent' : 'Scheduled';
    const payload = {
      name: this.campaignName(),
      status,
      schedule_type: this.scheduleOption() === 'later' ? 'later' : 'immediate',
      scheduled_at: dateStr,
      template_id: this.templateId() as any,
      contact_ids: this.contacts.map(c => c.id)
    };
    this.campaignsService.createCampaign(payload).subscribe(() => {
      this.loadCampaigns();
      this.closeModal();
      this.resetWizard();
    });
  }

  protected editCampaign(campaign: Campaign): void {
    this.editingId = campaign.id;
    this.campaignName.set(campaign.name);
    const tmpl = this.templates.find(t => t.id === (campaign as any).template_id);
    if (tmpl) this.templateId.set(tmpl.id);
    this.audienceId.set('all');
    this.scheduleOption.set(campaign.status === 'Sent' ? 'now' : 'later');
    this.scheduledDate.set(campaign.date);
    this.isModalOpen.set(true);
  }

  protected updateCampaign(): void {
    if (this.editingId == null) return;
    const status: CampaignStatus = this.scheduleOption() === 'now' ? 'Sent' : 'Scheduled';
    const payload = {
      name: this.campaignName(),
      status,
      schedule_type: this.scheduleOption() === 'later' ? 'later' : 'immediate',
      scheduled_at: this.scheduledDate() || null,
      template_id: this.templateId() as any,
      contact_ids: this.contacts.map(c => c.id)
    };
    this.campaignsService.updateCampaign(this.editingId, payload).subscribe(() => {
      this.loadCampaigns();
      this.closeModal();
      this.editingId = null;
    });
  }

  protected deleteCampaign(id: number): void {
    if (!confirm('Are you sure you want to delete this campaign?')) return;
    this.campaignsService.deleteCampaign(id).subscribe(() => this.loadCampaigns());
  }

  protected onSubmit(): void {
    if (this.editingId != null) this.updateCampaign(); else this.createCampaign();
  }

  // UI helper for status chip
  protected statusChipClass(status: CampaignStatus): string {
    const map: Record<CampaignStatus, string> = {
      Sent: 'bg-emerald-100 text-emerald-700',
      Scheduled: 'bg-sky-100 text-sky-700',
      Draft: 'bg-slate-100 text-slate-600',
      Failed: 'bg-rose-100 text-rose-700',
    };
    return map[status];
  }
}
