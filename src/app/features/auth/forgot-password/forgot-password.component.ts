import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="forgot-password-page">
      <div class="forgot-password-card">
        <div class="card-header">
          <div class="logo">📄</div>
          <h1>Mot de passe oublié</h1>
          <p>Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
        </div>

        @if (success()) {
          <div class="success-message">
            <span class="success-icon">✅</span>
            <h2>Email envoyé !</h2>
            <p>Veuillez vérifier votre boîte de réception et suivre les instructions.</p>
            <a routerLink="/auth/login" class="btn-primary">
              Retour à la connexion
            </a>
          </div>
        } @else {
          <form (ngSubmit)="onSubmit()">
            @if (error()) {
              <div class="error-message">{{ error() }}</div>
            }

            <div class="form-group">
              <label for="email">Adresse email</label>
              <input 
                type="email" 
                id="email"
                [(ngModel)]="email"
                name="email"
                required
                email
                placeholder="vous@exemple.com"
                class="form-input"
              >
            </div>

            <button type="submit" class="btn-primary" [disabled]="loading()">
              @if (loading()) {
                <span class="spinner"></span>
              } @else {
                Envoyer le lien de réinitialisation
              }
            </button>
          </form>

          <div class="card-footer">
            <p>Vous vous souvenez de votre mot de passe ? <a routerLink="/auth/login">Se connecter</a></p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .forgot-password-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 50%, #0369A1 100%);
      padding: 20px;
    }

    .forgot-password-card {
      background: white;
      border-radius: 24px;
      padding: 48px;
      width: 100%;
      max-width: 440px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      animation: slideUp 0.5s ease-out;
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .card-header { text-align: center; margin-bottom: 32px; }
    .logo { font-size: 56px; margin-bottom: 16px; }
    .card-header h1 { margin: 0 0 12px; color: #0C4A6E; font-size: 28px; font-weight: 700; }
    .card-header p { margin: 0; color: #64748B; font-size: 15px; line-height: 1.6; }

    .form-group { margin-bottom: 24px; }
    .form-group label { display: block; margin-bottom: 8px; color: #374151; font-weight: 600; font-size: 14px; }
    .form-input { width: 100%; padding: 16px; border: 2px solid #E0F2FE; border-radius: 12px; font-size: 16px; transition: all 0.3s; box-sizing: border-box; }
    .form-input:focus { outline: none; border-color: #0EA5E9; box-shadow: 0 0 0 4px rgba(14,165,233,0.15); }

    .btn-primary { width: 100%; padding: 16px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(14,165,233,0.4); }
    .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

    .error-message { padding: 14px 16px; background: #FEE2E2; color: #DC2626; border-radius: 10px; margin-bottom: 20px; font-size: 14px; font-weight: 500; }

    .success-message { text-align: center; }
    .success-icon { font-size: 64px; display: block; margin-bottom: 16px; }
    .success-message h2 { margin: 0 0 12px; color: #059669; font-size: 24px; }
    .success-message p { margin: 0 0 24px; color: #64748B; }

    .card-footer { text-align: center; margin-top: 24px; padding-top: 24px; border-top: 1px solid #E0F2FE; }
    .card-footer p { margin: 0; color: #64748B; }
    .card-footer a { color: #0EA5E9; font-weight: 600; text-decoration: none; }
    .card-footer a:hover { text-decoration: underline; }

    .spinner { width: 20px; height: 20px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  loading = signal(false);
  error = signal('');
  success = signal(false);

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.email) {
      this.error.set('Veuillez entrer votre adresse email');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.api.post<{success: boolean; message?: string}>('/auth/forgot-password', { email: this.email })
      .subscribe({
        next: (response) => {
          this.loading.set(false);
          if (response.success) {
            this.success.set(true);
          } else {
            this.error.set(response.message || 'Une erreur est survenue');
          }
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err.error?.message || 'Une erreur est survenue. Veuillez réessayer.');
        }
      });
  }
}
