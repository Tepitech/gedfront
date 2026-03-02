import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="audit-page">
      <h1>📝 Journal d'audit</h1>
      <p>Historique des actions - À implémenter</p>
    </div>
  `,
  styles: [`
    .audit-page { 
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
export class AuditComponent {}
