import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TemplatesService } from './templates.service';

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
export class Templates implements OnInit {
  showCreateModal = false;
  constructor(private templatesService: TemplatesService) {}
  ngOnInit(): void {
    this.refreshTemplates();
  }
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

  templates: TemplateItem[] = [];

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

  private refreshTemplates(): void {
    this.templatesService.getTemplates().subscribe(resp => {
      if (resp.success) {
        this.templates = resp.data;
      }
    });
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

    const payload = {
      name,
      category: this.newTemplate.category || 'Marketing',
      language: this.newTemplate.language || 'English',
      body,
      headerType: this.headerType(),
      headerFileUrl: this.headerFileUrl(),
    };

    if (this.editingTemplateId) {
      this.templatesService.updateTemplate(this.editingTemplateId, payload).subscribe(() => {
        this.refreshTemplates();
        this.cancelCreate();
      });
    } else {
      this.templatesService.createTemplate(payload).subscribe(() => {
        this.refreshTemplates();
        this.cancelCreate();
      });
    }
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
    this.templatesService.deleteTemplate(id).subscribe(() => this.refreshTemplates());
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
