import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversationsService, BackendConversation, BackendMessage } from './conversations.service';

export interface Message {
  id: string;
  text: string;
  timestamp: string;
  rawDate: string;
  direction: 'incoming' | 'outgoing';
}

export interface Conversation {
  id: string;
  contactName: string;
  avatarUrl?: string;
  lastMessage: string;
  lastMessageTime: string;
  messages: Message[];
}

@Component({
  selector: 'app-conversations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './conversations.html',
  styleUrl: './conversations.css',
})
export class Conversations implements OnInit {
  protected searchQuery = signal('');
  protected allConversations = signal<Conversation[]>([]);
  protected selectedConversationId = signal<string | null>(null);
  protected newMessageText = signal('');

  constructor(private conversationsService: ConversationsService) {}

  ngOnInit() {
    this.loadConversations();
  }

  protected loadConversations() {
    this.conversationsService.getConversations({ search: this.searchQuery() }).subscribe(resp => {
      // Retain existing messages for already loaded conversations to prevent flickering
      const current = this.allConversations();
      const mapped = resp.data.map(bc => {
        const existing = current.find(c => c.id === String(bc.id));
        return this.mapBackendConversation(bc, existing);
      });
      this.allConversations.set(mapped);
      
      const id = this.selectedConversationId();
      if (id) {
         this.loadMessages(Number(id));
      } else if (mapped.length > 0) {
         this.selectConversation(mapped[0].id);
      }
    });
  }

  protected loadMessages(conversationId: number) {
    this.conversationsService.getMessages(conversationId).subscribe(resp => {
      const convs = this.allConversations();
      const idx = convs.findIndex(c => c.id === String(conversationId));
      if (idx !== -1) {
        const updated = [...convs];
        updated[idx] = { ...updated[idx], messages: resp.data.map(m => this.mapBackendMessage(m)) };
        if (resp.data.length > 0) {
           const lastMsg = resp.data[resp.data.length - 1];
           updated[idx].lastMessage = lastMsg.content;
           updated[idx].lastMessageTime = new Date(lastMsg.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }
        this.allConversations.set(updated);
      }
    });
  }

  private mapBackendConversation(bc: BackendConversation, existing?: Conversation): Conversation {
    return {
      id: String(bc.id),
      contactName: bc.contact_name,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${bc.contact_name}&backgroundColor=10b981`,
      lastMessage: existing ? existing.lastMessage : '...', 
      lastMessageTime: existing ? existing.lastMessageTime : new Date(bc.last_message_at || bc.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      messages: existing ? existing.messages : []
    };
  }

  private mapBackendMessage(bm: BackendMessage): Message {
    return {
      id: String(bm.id),
      text: bm.content,
      timestamp: new Date(bm.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      rawDate: bm.sent_at,
      direction: bm.direction
    };
  }

  protected filteredConversations = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.allConversations();
    return this.allConversations().filter((c) =>
      c.contactName.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
    );
  });

  protected selectedConversation = computed(() => {
    const id = this.selectedConversationId();
    if (!id) return null;
    return this.allConversations().find(c => c.id === id) || null;
  });

  protected canReply = computed(() => {
    const conv = this.selectedConversation();
    if (!conv || !conv.messages || conv.messages.length === 0) return false;
    const incoming = [...conv.messages].reverse().find(m => m.direction === 'incoming');
    if (!incoming) return false;
    const diff = new Date().getTime() - new Date(incoming.rawDate).getTime();
    return diff <= 24 * 60 * 60 * 1000;
  });

  protected selectConversation(id: string) {
    this.selectedConversationId.set(id);
    this.loadMessages(Number(id));
  }

  protected onSearch(value: string) {
    this.searchQuery.set(value);
    this.loadConversations();
  }

  protected sendMessage() {
    const id = this.selectedConversationId();
    const text = this.newMessageText().trim();
    if (!id || !text || !this.canReply()) return;
    
    this.conversationsService.createOutgoingMessage(Number(id), text).subscribe({
      next: () => {
        this.newMessageText.set('');
        this.loadMessages(Number(id));
        this.loadConversations(); // Update side list latest message
      },
      error: (err) => {
        console.error('Failed to send message:', err);
      }
    });
  }
}

