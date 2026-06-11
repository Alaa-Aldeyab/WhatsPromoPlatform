import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

  // Store Settings mock state
  protected storeName = signal<string>('Acme Corp');
  protected websiteUrl = signal<string>('https://www.acme.com');
  protected industry = signal<string>('Retail');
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
    this.successMessage.set('Store settings saved successfully!');
    // Clear the message after a short delay (e.g., 3 seconds)
    setTimeout(() => this.successMessage.set(null), 3000);
  }
  // WhatsApp connection state
  protected isConnecting = signal<boolean>(false);
  protected whatsappConnected = signal<boolean>(false);

  // Connected account data signals
  protected displayName = signal<string>('John Doe');
  protected verifiedPhone = signal<string>('');
  protected profilePhoto = signal<string | null>(null);

  // Read‑only mock data
  readonly wabaId = '1029384756';
  readonly qualityRating = 'High';
  readonly messagingLimit = '100000/day';

  protected connectWhatsApp(): void {
    this.isConnecting.set(true);
    setTimeout(() => {
      this.isConnecting.set(false);
      this.whatsappConnected.set(true);
    }, 2000);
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

