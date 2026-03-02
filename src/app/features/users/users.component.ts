import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="users-page">
      <h1>👥 Utilisateurs</h1>
      <p>Gestion des utilisateurs - À implémenter</p>
    </div>
  `,
  styles: [`
    .users-page { 
      padding: 32px; 
      background: linear-gradient(180deg, #E0F2FE 0%, #F0F9FF 100%);
      min-height: 100vh;
    }
    h1 { 
      color: #0C4A6E; 
      font-weight: 600;
    }
    p {
      color: #64748B;
    }
  `]
})
export class UsersComponent {}
