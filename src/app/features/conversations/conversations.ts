import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Message {
  id: string;
  text: string;
  timestamp: string;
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
export class Conversations {
  protected searchQuery = signal('');
  
  protected mockConversations = signal<Conversation[]>([
    {
      id: '1',
      contactName: 'Sarah Jenkins',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SJ&backgroundColor=10b981',
      lastMessage: 'Thanks for the quick update!',
      lastMessageTime: '10:42 AM',
      messages: [
        { id: 'm1', text: 'Hi Sarah, your recent order #8921 has been shipped.', timestamp: '09:00 AM', direction: 'outgoing' },
        { id: 'm2', text: 'Great, do you have a tracking number?', timestamp: '09:15 AM', direction: 'incoming' },
        { id: 'm3', text: 'Yes, it is FEDEX-123456789. You can track it on their website.', timestamp: '10:30 AM', direction: 'outgoing' },
        { id: 'm4', text: 'Thanks for the quick update!', timestamp: '10:42 AM', direction: 'incoming' }
      ]
    },
    {
      id: '2',
      contactName: 'TechCorp Solutions',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TS&backgroundColor=f43f5e',
      lastMessage: 'We will review the proposal and get back to you.',
      lastMessageTime: 'Yesterday',
      messages: [
        { id: 'm1', text: 'Hello team, just following up on the Q3 marketing proposal.', timestamp: '10:00 AM', direction: 'outgoing' },
        { id: 'm2', text: 'We will review the proposal and get back to you.', timestamp: '11:20 AM', direction: 'incoming' }
      ]
    },
    {
      id: '3',
      contactName: 'Michael Chen',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=MC&backgroundColor=0ea5e9',
      lastMessage: 'Is the new feature available in the basic plan?',
      lastMessageTime: 'Tuesday',
      messages: [
        { id: 'm1', text: 'Our new AI integrations are now live! Check out the dashboard to see them in action.', timestamp: 'Monday', direction: 'outgoing' },
        { id: 'm2', text: 'Is the new feature available in the basic plan?', timestamp: 'Tuesday', direction: 'incoming' }
      ]
    }
  ]);

  protected selectedConversationId = signal<string | null>('1');

  protected filteredConversations = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.mockConversations();
    return this.mockConversations().filter((c) =>
      c.contactName.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
    );
  });

  protected selectedConversation = computed(() => {
    const id = this.selectedConversationId();
    if (!id) return null;
    return this.mockConversations().find(c => c.id === id) || null;
  });

  protected selectConversation(id: string) {
    this.selectedConversationId.set(id);
  }

  protected onSearch(value: string) {
    this.searchQuery.set(value);
  }
}
