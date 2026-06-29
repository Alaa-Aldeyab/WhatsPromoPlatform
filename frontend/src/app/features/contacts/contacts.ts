import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactsService, Contact as ApiContact } from './contacts.service';
import { WhatsAppService } from './whatsapp.service';
import { finalize } from 'rxjs/operators';

/**
 * Local Contact interface extends the API Contact, adding optional fields used in the UI.
 */
export interface Contact extends ApiContact {
  // UI may still reference tags and created_at; they are optional in the API response.
  tags?: string[];
  created_at?: string;
  subscribedOn?: string;
}
export interface ImportPreviewRow {
  name: string;
  phone: string;
  status: 'Subscribed' | 'Unsubscribed';
  tags?: string[];
  subscribedOn?: string;
}

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts implements OnInit {
  /** Service injected via Angular's inject() for convenience */
  private contactsService = inject(ContactsService);
  private whatsappService = inject(WhatsAppService);


  /** List of contacts loaded from the backend */
  protected contacts: Contact[] = [];

  /** UI state flags */
  protected isModalOpen = false;
  protected isImportModalOpen = false;
  protected isEditTagsModalOpen = false;
  protected isSendMsgModalOpen = false;

  // WhatsApp Message fields
  protected selectedContactForMsg: Contact | null = null;
  protected waMessageText = '';
  protected isSendingWaMessage = false;
  protected waSuccessMessage = '';
  protected waErrorMessage = '';
  protected importRows: ImportPreviewRow[] = [];
  protected importStep = 1;
  protected importFileName = '';
  protected importStats = { imported: 0, skipped: 0 };
  protected importError = '';
  protected selectedContacts = new Set<Contact>();
  protected bulkTagText = '';
  protected bulkTagError = '';

  // Pagination state
  protected currentPage = 1;
  protected pageSize = 10;
  protected totalPages = 0;
  protected totalContacts = 0;
  /** Form model for creating a contact */
  protected contactForm = {
    fullName: '',
    phone: '',
    tags: '',
  };

  protected formErrors = {
    fullName: '',
    phone: '',
  };

  /** File reference for CSV import */
  public importFile: File | null = null;

  /** Lifecycle hook – fetch contacts initially */
  ngOnInit(): void {
    this.loadContacts();
  }


  /** Load contacts from the backend */
  private loadContacts(page: number = 1): void {
    this.contactsService
      .getContacts({ page: page, limit: this.pageSize })
      .subscribe({
        next: (resp: any) => {
          if (resp.success) {
            this.contacts = resp.data;
            const pagination = resp.pagination || {};
            this.totalContacts = pagination.total ?? this.contacts.length;
            this.currentPage = pagination.page ?? page;
            this.totalPages = pagination.pages ?? 1;
          }
        },
        error: () => {
          // In a real app we would show a toast; omitted for brevity.
        },
      });
  }
  /** Pagination navigation */
  protected goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadContacts(page);
    }
  }

  protected previousPage(): void {
    if (this.currentPage > 1) {
      this.loadContacts(this.currentPage - 1);
    }
  }

  protected pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  protected nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.loadContacts(this.currentPage + 1);
    }
  }
  protected openModal(): void {
    this.isModalOpen = true;
    this.resetForm();
  }

  protected closeModal(): void {
    this.isModalOpen = false;
    this.resetForm();
  }

  /** Create a new contact via the API */
  protected saveContact(): void {
    this.clearErrors();
    if (!this.contactForm.fullName.trim()) this.formErrors.fullName = 'Full Name is required.';
    if (!this.contactForm.phone.trim()) this.formErrors.phone = 'Phone Number is required.';
    if (this.formErrors.fullName || this.formErrors.phone) return;

    const payload = {
      name: this.contactForm.fullName.trim(),
      phone: this.contactForm.phone.trim(),
      // backend does not require store_id; omit it.
      status: 'Subscribed' as const,
    };

    this.contactsService.createContact(payload).subscribe({
      next: (resp) => {
        if (resp.success) {
          this.contacts.unshift(resp.data);
          this.closeModal();
        } else {
          this.formErrors.fullName = 'Failed to create contact';
        }
      },
      error: () => (this.formErrors.fullName = 'Server error')
    });
  }

  protected toggleSelectAll(checked: boolean): void {
    this.selectedContacts.clear();
    if (checked) this.contacts.forEach((c) => this.selectedContacts.add(c));
  }

  protected toggleSelection(contact: Contact, checked: boolean): void {
    if (checked) this.selectedContacts.add(contact); else this.selectedContacts.delete(contact);
  }

  protected get selectedCount(): number {
    return this.selectedContacts.size;
  }

  protected get allSelected(): boolean {
    return this.contacts.length > 0 && this.contacts.every((c) => this.selectedContacts.has(c));
  }

  /** Bulk‑tag UI handling */
  protected openEditTagsModal(): void {
    this.bulkTagText = '';
    this.bulkTagError = '';
    this.isEditTagsModalOpen = true;
  }

  protected closeEditTagsModal(): void {
    this.isEditTagsModalOpen = false;
    this.bulkTagText = '';
    this.bulkTagError = '';
  }

  protected applyBulkTags(): void {
    this.bulkTagError = '';
    const tags = this.bulkTagText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tags.length === 0) {
      this.bulkTagError = 'Enter at least one tag to apply.';
      return;
    }
    const ids = Array.from(this.selectedContacts).map((c) => c.id);
    this.contactsService.bulkUpdateTags(ids, tags).subscribe({
      next: (resp) => {
        if (resp.success) {
          // optimistic UI update
          this.contacts.forEach((c: Contact) => {
            if (ids.includes(c.id)) c.tags = [...tags];
          });
          this.closeEditTagsModal();
        } else {
          this.bulkTagError = 'Bulk tag update failed';
        }
      },
      error: () => (this.bulkTagError = 'Server error')
    });
  }

  /** Bulk‑status UI handling */
  protected changeSelectedStatus(status: Contact['status']): void {
    const ids = Array.from(this.selectedContacts).map((c) => c.id);
    this.contactsService.bulkUpdateStatus(ids, status).subscribe({
      next: (resp) => {
        if (resp.success) {
          this.contacts.forEach((c: Contact) => {
            if (ids.includes(c.id)) c.status = status;
          });
        }
      },
      error: () => {
        // optional error handling
      }
    });
  }

  /** Import modal handling */
  protected openImportModal(): void {
    this.isImportModalOpen = true;
    this.importStep = 1;
    this.importFileName = '';
    this.importError = '';
  }

  protected closeImportModal(): void {
    this.isImportModalOpen = false;
    this.importStep = 1;
    this.importFileName = '';
    this.importError = '';
  }

  protected downloadTemplate(): void {
    const csvContent = 'Name,Phone,Tags\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'contacts-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  protected goToImportStep(): void {
    this.importStep = 2;
  }

  /** Store selected CSV file */
  protected handleCsvUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.importError = '';
    this.importFileName = file?.name ?? '';

    if (!file) {
      this.importFile = null;
      return;
    }
    this.importFile = file;
    // Read file content for preview and enable import button
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      this.parseCsv(text);
    };
    reader.readAsText(file);
  }

  /** Parse CSV client‑side only for preview – kept unchanged */
  protected parseCsv(csvText: string): void {
    const lines = csvText
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length === 0) {
      this.importError = 'CSV file is empty.';
      return;
    }

    // Parse header line (case‑insensitive, trimmed)
    const headerLine = lines.shift()!;
    const rawHeaders = headerLine.split(',').map(h => h.trim().toLowerCase());

    const nameIdx = rawHeaders.findIndex(h => h === 'name');
    const phoneIdx = rawHeaders.findIndex(h => h === 'phone');
    const tagsIdx = rawHeaders.findIndex(h => h === 'tags');
    const statusIdx = rawHeaders.findIndex(h => h === 'status');
    // email column is ignored for import preview

    if (nameIdx === -1 || phoneIdx === -1) {
      this.importError = 'CSV must include at least Name and Phone columns.';
      return;
    }

    let imported = 0;
    let skipped = 0;
    const rows: ImportPreviewRow[] = [];

    for (const line of lines) {
      const values = this.parseCsvLine(line);
      const name = values[nameIdx]?.trim() ?? '';
      const phone = values[phoneIdx]?.trim() ?? '';
      const tagsVal = tagsIdx !== -1 ? values[tagsIdx] ?? '' : '';
      const statusVal = statusIdx !== -1 ? (values[statusIdx]?.trim() as string) : 'Subscribed';

      if (!name || !phone) {
        skipped++;
        continue;
      }

      const row: ImportPreviewRow = {
        name,
        phone,
        status: (statusVal || 'Subscribed') as any,
      };

      if (tagsIdx !== -1 && tagsVal) {
        row.tags = tagsVal
          .split(',')
          .map(t => t.trim())
          .filter(Boolean);
      }

      rows.push(row);
      imported++;
    }

    this.importRows = rows;
    this.importStats = { imported, skipped };
  }

  protected parseCsvLine(line: string): string[] {
    const values: string[] = [];
    let cur = '';
    let inside = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inside = !inside;
        continue;
      }
      if (ch === ',' && !inside) {
        values.push(cur);
        cur = '';
        continue;
      }
      cur += ch;
    }
    values.push(cur);
    return values;
  }

  /** Upload CSV to backend */
  protected importContacts(): void {
    if (!this.importFile) {
      this.importError = 'No file selected';

      return;
    }
    this.contactsService.importContacts(this.importFile as File).subscribe({
      next: (resp) => {
        if (resp.success) {
          this.loadContacts();
          this.closeImportModal();
        } else {
          this.importError = 'Import failed';
        }
      },
      error: () => (this.importError = 'Server error')
    });
  }

  protected resetForm() {
    this.contactForm = {
      fullName: '',
      phone: '',
      tags: '',
    };
    this.clearErrors();
  }

  protected clearErrors() {
    this.formErrors.fullName = '';
    this.formErrors.phone = '';
  }

  protected openSendMsgModal(contact: Contact) {
    this.selectedContactForMsg = contact;
    this.waMessageText = '';
    this.waSuccessMessage = '';
    this.waErrorMessage = '';
    this.isSendMsgModalOpen = true;
  }

  protected closeSendMsgModal() {
    this.isSendMsgModalOpen = false;
    this.selectedContactForMsg = null;
    this.waMessageText = '';
    this.waSuccessMessage = '';
    this.waErrorMessage = '';
  }

  protected sendWaMessage() {
    if (!this.selectedContactForMsg || !this.waMessageText.trim()) return;
    this.isSendingWaMessage = true;
    this.waSuccessMessage = '';
    this.waErrorMessage = '';

    const phone = this.selectedContactForMsg.phone;
    const msg = this.waMessageText;

    this.whatsappService.sendWhatsAppMessage(phone, msg).pipe(
      finalize(() => {
        this.isSendingWaMessage = false;
      })
    ).subscribe({
      next: (resp) => {
        if (resp.success) {
          // Close the modal and clear state immediately on success
          this.closeSendMsgModal();
          
          // Show a success message
          alert('WhatsApp message sent successfully!');
        } else {
          this.waErrorMessage = resp.message || 'Failed to send message.';
        }
      },
      error: (err) => {
        const body = err.error;
        this.waErrorMessage =
          (body && body.message) ? body.message :
          (body && body.error && body.error.message) ? body.error.message :
          err.message || 'Server error occurred. Please try again.';
      }
    });
  }

}
