import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type TemplateStatus = 'approved' | 'pending' | 'rejected';

interface TemplateItem {
  id: string;
  name: string;
  status: TemplateStatus;
  category: string;
  language: string;
  body: string;
  headerType?: 'none' | 'image' | 'video';
  headerFileUrl?: string;
}

@Component({
  selector: 'app-templates',
  imports: [CommonModule, FormsModule],
  templateUrl: './templates.html',
  styleUrl: './templates.css',
})
export class Templates {
  showCreateModal = false;
  editingTemplateId: string | null = null;

  // Model bound to the create form
  newTemplate: Partial<TemplateItem> & { 
    variableCounter?: number;
  } = {
    name: '',
    category: 'Marketing',
    language: 'English',
    body: '',
    variableCounter: 0,
  };
  
  // Header Media Signals
  headerType = signal<'none' | 'image' | 'video'>('none');
  headerFileUrl = signal<string>('');

  onHeaderTypeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.headerType.set(select.value as 'none' | 'image' | 'video');
    this.headerFileUrl.set('');
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      this.headerFileUrl.set(url);
    }
  }

  selectedStatus: 'all' | TemplateStatus = 'all';

  // Mock data only
  templates: TemplateItem[] = [
    {
      id: 't1',
      name: 'Welcome Offer — New Customers',
      status: 'approved',
      category: 'Customer Welcome',
      language: 'English',
      body:
        'Hi [Name]! Welcome to our service. As a thank you, use code WELCOME10 to get 10% off your first purchase. Reply HELP for support.',
    },
    {
      id: 't2',
      name: 'Weekend Flash Sale',
      status: 'pending',
      category: 'Marketing Campaign',
      language: 'English',
      body:
        'Hey [Name], our weekend flash sale is live — save up to 30% on selected items. Tap the link to claim your offer before it ends.',
    },
    {
      id: 't3',
      name: 'Payment Reminder',
      status: 'rejected',
      category: 'Billing Alerts',
      language: 'English',
      body: 'Hello [Name], we noticed an outstanding payment on your account. Please update your payment details to avoid service interruption.',
    },
    {
      id: 't4',
      name: 'Abandoned Cart Reminder',
      status: 'approved',
      category: 'Sales Recovery',
      language: 'English',
      body: 'Hi [Name], you left items in your cart. Complete your purchase now and enjoy an extra 5% with code CART5.',
    },
  ];

  statuses: Array<{ key: 'all' | TemplateStatus; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'approved', label: 'Approved' },
    { key: 'pending', label: 'Pending' },
    { key: 'rejected', label: 'Rejected' },
  ];

  selectStatus(status: 'all' | TemplateStatus) {
    this.selectedStatus = status;
  }

  get countAll() {
    return this.templates.length;
  }

  count(status: 'all' | TemplateStatus) {
    if (status === 'all') return this.countAll;
    return this.templates.filter((t) => t.status === status).length;
  }

  get filteredTemplates() {
    if (this.selectedStatus === 'all') return this.templates;
    return this.templates.filter((t) => t.status === this.selectedStatus);
  }

  saveTemplate(form?: any) {
    // Basic validation: name and body required
    const name = (this.newTemplate.name || '').toString().trim();
    const body = (this.newTemplate.body || '').toString().trim();
    if (!name || !body) return;

    if (this.editingTemplateId) {
      // Update existing template
      const templateIndex = this.templates.findIndex(t => t.id === this.editingTemplateId);
      if (templateIndex !== -1) {
        this.templates[templateIndex] = {
          ...this.templates[templateIndex],
          name,
          category: this.newTemplate.category || 'Marketing',
          language: this.newTemplate.language || 'English',
          body,
          headerType: this.headerType(),
          headerFileUrl: this.headerFileUrl(),
        };
        // Trigger change detection
        this.templates = [...this.templates];
      }
    } else {
      // Create new template
      const newItem: TemplateItem = {
        id: 't' + Date.now(),
        name,
        status: 'pending',
        category: this.newTemplate.category || 'Marketing',
        language: this.newTemplate.language || 'English',
        body,
        headerType: this.headerType(),
        headerFileUrl: this.headerFileUrl(),
      };
      this.templates = [newItem, ...this.templates];
      // show immediately in the grid
      this.selectedStatus = 'all';
    }
    this.cancelCreate();
  }

  cancelCreate() {
    this.showCreateModal = false;
    this.editingTemplateId = null;
    this.newTemplate = { name: '', category: 'Marketing', language: 'English', body: '', variableCounter: 0 };
    this.headerType.set('none');
    this.headerFileUrl.set('');
  }

  editTemplate(template: TemplateItem) {
    this.editingTemplateId = template.id;
    this.newTemplate = {
      name: template.name,
      category: template.category,
      language: template.language,
      body: template.body,
      variableCounter: 0,
    };
    this.headerType.set(template.headerType || 'none');
    this.headerFileUrl.set(template.headerFileUrl || '');
    this.showCreateModal = true;
  }

  deleteTemplate(id: string) {
    this.templates = this.templates.filter(t => t.id !== id);
  }

  insertVariable(textareaElement: HTMLTextAreaElement) {
    // Increment counter
    this.newTemplate.variableCounter = (this.newTemplate.variableCounter || 0) + 1;
    const variable = `{{${this.newTemplate.variableCounter}}}`;

    // Get cursor position
    const start = textareaElement.selectionStart || 0;
    const end = textareaElement.selectionEnd || 0;
    const beforeCursor = (this.newTemplate.body || '').substring(0, start);
    const afterCursor = (this.newTemplate.body || '').substring(end);

    // Insert variable at cursor position
    this.newTemplate.body = beforeCursor + variable + afterCursor;

    // Move cursor after the inserted variable
    setTimeout(() => {
      textareaElement.selectionStart = textareaElement.selectionEnd = start + variable.length;
      textareaElement.focus();
    }, 0);
  }
}
