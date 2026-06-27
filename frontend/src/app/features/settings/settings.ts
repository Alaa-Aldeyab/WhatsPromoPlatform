import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService } from './settings.service';

/**
 * Settings page – layout with tab navigation.
 * Store Settings tab contains mock inputs and a Save button.
 */
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  // Tab state
  protected activeTab = signal<'store' | 'whatsapp'>('store');

  /** Switches the active tab. */
  protected selectTab(tab: 'store' | 'whatsapp'): void {
    this.activeTab.set(tab);
  }

  // Inject SettingsService
  private settingsService = inject(SettingsService);

  ngOnInit(): void {
    this.settingsService.getStoreSettings().subscribe({
      next: (resp) => {
        this.storeName.set(resp.store_name ?? '');
        this.websiteUrl.set(resp.website ?? '');
        this.industry.set(resp.industry ?? '');
      },
    });
      this.settingsService.getWhatsAppAccount().subscribe({
        next: (resp) => {
          this.displayName.set(resp.display_name ?? '');
          this.verifiedPhone.set(resp.verified_phone_number ?? '');
          this.profilePhoto.set(resp.profile_photo ?? null);
          this.wabaId.set(resp.waba_id ?? '');
          this.qualityRating.set(resp.quality_rating ?? '');
          this.messagingLimit.set(resp.messaging_limit ?? '');
        },
      });
  }

  // Store Settings mock state
  protected storeName = signal<string>('');
  protected websiteUrl = signal<string>('');
  protected industry = signal<string>('');
  readonly industryOptions = [
    'Retail',
    'E-commerce',
    'Healthcare',
    'Education',
    'Restaurant',
    'Technology',
    'Finance',
    'Other',
  ];

  // Simple success message signal (Tailwind UI)
  protected successMessage = signal<string | null>(null);

  /** Show success message after save. */
  protected saveStoreSettings(): void {
    const payload = {
      store_name: this.storeName(),
      website: this.websiteUrl(),
      industry: this.industry(),
    };
    this.settingsService.updateStoreSettings(payload).subscribe({
      next: () => {
        this.successMessage.set('Store settings saved successfully!');
        setTimeout(() => this.successMessage.set(null), 3000);
      },
      error: () => {
        this.successMessage.set('Failed to save store settings');
        setTimeout(() => this.successMessage.set(null), 3000);
      },
    });
  }
  // WhatsApp connection state
  protected isConnecting = signal<boolean>(false);
  // WhatsApp account details signals
  protected wabaId = signal<string>('');
  protected qualityRating = signal<string>('');
  protected messagingLimit = signal<string>('');
  protected whatsappConnected = signal<boolean>(false);

  // Connected account data signals
  protected displayName = signal<string>('');
  protected verifiedPhone = signal<string>('');
  protected profilePhoto = signal<string | null>(null);

  // Read‑only mock data
  

  protected connectWhatsApp(): void {
    const payload = {
      display_name: this.displayName(),
      phone_number: this.verifiedPhone(),
      profile_photo: this.profilePhoto(),
      waba_id: '',
      quality_rating: '',
      messaging_limit: '',
    };
    this.settingsService.connectWhatsApp(payload).subscribe({
      next: () => {
        this.whatsappConnected.set(true);
        this.isConnecting.set(false);
      },
      error: () => {
        this.isConnecting.set(false);
      },
    });
    this.isConnecting.set(true);
  }
  // Disconnect modal state
  protected disconnectModalOpen = signal<boolean>(false);

  protected openDisconnectModal(): void {
    this.disconnectModalOpen.set(true);
  }

  protected closeDisconnectModal(): void {
    this.disconnectModalOpen.set(false);
  }

  protected confirmDisconnect(): void {
    // Reset to not connected state
    this.whatsappConnected.set(false);
    this.disconnectModalOpen.set(false);
    // Optionally reset fields
    this.displayName.set('');
    this.verifiedPhone.set('');
    this.profilePhoto.set(null);
  }
  protected onProfilePhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        this.profilePhoto.set(reader.result as string);
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  protected saveWhatsAppSettings(): void {
    this.successMessage.set('WhatsApp settings saved successfully!');
    setTimeout(() => this.successMessage.set(null), 3000);
  }
}

