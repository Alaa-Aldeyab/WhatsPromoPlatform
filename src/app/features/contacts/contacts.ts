import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Contact {
  name: string;
  phone: string;
  status: 'Subscribed' | 'Unsubscribed';
  tags: string[];
  subscribedOn: string;
}

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts {
  protected readonly contacts: Contact[] = [
    {
      name: 'Amina Ahmad',
      phone: '+962 7 1234 5678',
      status: 'Subscribed',
      tags: ['VIP', 'Retail'],
      subscribedOn: '2026-05-10',
    },
    {
      name: 'Fadi Omar',
      phone: '+962 7 8765 4321',
      status: 'Unsubscribed',
      tags: ['Wholesale'],
      subscribedOn: '2026-04-27',
    },
    {
      name: 'Lina Haddad',
      phone: '+962 7 1010 2020',
      status: 'Subscribed',
      tags: ['Marketing', 'Priority'],
      subscribedOn: '2026-06-01',
    },
    {
      name: 'Omar Nasser',
      phone: '+962 7 2121 3232',
      status: 'Subscribed',
      tags: ['Support'],
      subscribedOn: '2026-05-18',
    },
    {
      name: 'Rania Ahmad',
      phone: '+962 7 3131 4141',
      status: 'Unsubscribed',
      tags: ['Inactive'],
      subscribedOn: '2026-04-12',
    },
    {
      name: 'Khaled Youssef',
      phone: '+962 7 5151 6262',
      status: 'Subscribed',
      tags: ['Agency'],
      subscribedOn: '2026-05-25',
    },
    {
      name: 'Dana Mansour',
      phone: '+962 7 7171 8282',
      status: 'Subscribed',
      tags: ['Newsletter'],
      subscribedOn: '2026-06-03',
    },
    {
      name: 'Bilal Faris',
      phone: '+962 7 9191 0303',
      status: 'Unsubscribed',
      tags: ['Dormant'],
      subscribedOn: '2026-03-30',
    },
  ];

  protected isModalOpen = false;
  protected isImportModalOpen = false;
  protected isEditTagsModalOpen = false;
  protected importStep = 1;
  protected importFileName = '';
  protected importStats = { imported: 0, skipped: 0 };
  protected importRows: Contact[] = [];
  protected importError = '';
  protected selectedContacts = new Set<Contact>();
  protected bulkTagText = '';
  protected bulkTagError = '';

  protected contactForm = {
    fullName: '',
    phone: '',
    tags: '',
  };

  protected formErrors = {
    fullName: '',
    phone: '',
  };

  protected openModal() {
    this.isModalOpen = true;
    this.resetForm();
  }

  protected closeModal() {
    this.isModalOpen = false;
    this.resetForm();
  }

  protected saveContact() {
    this.clearErrors();

    if (!this.contactForm.fullName.trim()) {
      this.formErrors.fullName = 'Full Name is required.';
    }

    if (!this.contactForm.phone.trim()) {
      this.formErrors.phone = 'Phone Number is required.';
    }

    if (this.formErrors.fullName || this.formErrors.phone) {
      return;
    }

    const newContact: Contact = {
      name: this.contactForm.fullName.trim(),
      phone: this.contactForm.phone.trim(),
      status: 'Subscribed',
      tags: this.contactForm.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      subscribedOn: new Date().toISOString().slice(0, 10),
    };

    this.contacts.unshift(newContact);
    this.closeModal();
  }

  protected toggleSelectAll(checked: boolean) {
    this.selectedContacts.clear();

    if (checked) {
      this.contacts.forEach((contact) => this.selectedContacts.add(contact));
    }
  }

  protected toggleSelection(contact: Contact, checked: boolean) {
    if (checked) {
      this.selectedContacts.add(contact);
      return;
    }

    this.selectedContacts.delete(contact);
  }

  protected get selectedCount() {
    return this.selectedContacts.size;
  }

  protected get allSelected() {
    return this.contacts.length > 0 && this.contacts.every((contact) => this.selectedContacts.has(contact));
  }

  protected openEditTagsModal() {
    this.bulkTagText = '';
    this.bulkTagError = '';
    this.isEditTagsModalOpen = true;
  }

  protected closeEditTagsModal() {
    this.isEditTagsModalOpen = false;
    this.bulkTagText = '';
    this.bulkTagError = '';
  }

  protected applyBulkTags() {
    this.bulkTagError = '';

    const tags = this.bulkTagText
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length === 0) {
      this.bulkTagError = 'Enter at least one tag to apply.';
      return;
    }

    this.contacts.forEach((contact) => {
      if (this.selectedContacts.has(contact)) {
        contact.tags = [...tags];
      }
    });

    this.closeEditTagsModal();
  }

  protected changeSelectedStatus(status: Contact['status']) {
    this.contacts.forEach((contact) => {
      if (this.selectedContacts.has(contact)) {
        contact.status = status;
      }
    });
  }

  protected openImportModal() {
    this.isImportModalOpen = true;
    this.importStep = 1;
    this.importFileName = '';
    this.importRows = [];
    this.importStats = { imported: 0, skipped: 0 };
    this.importError = '';
  }

  protected closeImportModal() {
    this.isImportModalOpen = false;
    this.importStep = 1;
    this.importFileName = '';
    this.importRows = [];
    this.importStats = { imported: 0, skipped: 0 };
    this.importError = '';
  }

  protected downloadTemplate() {
    const csvContent = 'Name,Phone,Tags\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'contacts-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  protected goToImportStep() {
    this.importStep = 2;
  }

  protected handleCsvUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.importError = '';
    this.importRows = [];
    this.importStats = { imported: 0, skipped: 0 };
    this.importFileName = file?.name ?? '';

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      this.parseCsv(text);
    };
    reader.onerror = () => {
      this.importError = 'Unable to read the selected file.';
    };
    reader.readAsText(file);
  }

  protected parseCsv(csvText: string) {
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      this.importError = 'CSV file is empty.';
      return;
    }

    const headerLine = lines.shift()!;
    const headers = headerLine
      .split(',')
      .map((header) => header.trim().toLowerCase());

    const nameIndex = headers.indexOf('name');
    const phoneIndex = headers.indexOf('phone');
    const tagsIndex = headers.indexOf('tags');

    if (nameIndex === -1 || phoneIndex === -1 || tagsIndex === -1) {
      this.importError = 'CSV template headers must include Name, Phone, Tags.';
      return;
    }

    let imported = 0;
    let skipped = 0;
    const rows: Contact[] = [];

    for (const line of lines) {
      const values = this.parseCsvLine(line);
      const name = values[nameIndex]?.trim() ?? '';
      const phone = values[phoneIndex]?.trim() ?? '';
      const tagsValue = values[tagsIndex] ?? '';

      if (!name || !phone) {
        skipped += 1;
        continue;
      }

      rows.push({
        name,
        phone,
        status: 'Subscribed',
        tags: tagsValue
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        subscribedOn: new Date().toISOString().slice(0, 10),
      });
      imported += 1;
    }

    this.importRows = rows;
    this.importStats = { imported, skipped };
  }

  protected parseCsvLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];

      if (char === '"') {
        insideQuotes = !insideQuotes;
        continue;
      }

      if (char === ',' && !insideQuotes) {
        values.push(current);
        current = '';
        continue;
      }

      current += char;
    }

    values.push(current);
    return values;
  }

  protected importContacts() {
    if (this.importRows.length === 0) {
      return;
    }

    this.contacts.unshift(...this.importRows);
    this.closeImportModal();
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
}
