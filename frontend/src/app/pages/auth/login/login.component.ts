import { CommonModule } from '@angular/common';
import { Component, Type, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  LucideCalendarCheck2,
  LucideChevronRight,
  LucideScissors,
  LucideTrendingUp,
  LucideUsers,
} from '@lucide/angular';
import { ButtonComponent } from '../../../shared/button/button.component';
import { CardComponent } from '../../../shared/card/card.component';
import { InputComponent } from '../../../shared/input/input.component';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonComponent,
    CardComponent,
    InputComponent,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  readonly loading = signal(false);
  readonly form: FormGroup;

  readonly ChevronRight = LucideChevronRight;
  readonly Scissors = LucideScissors;

  readonly featureItems = [
    {
      icon: LucideCalendarCheck2 as unknown as Type<unknown>,
      title: 'Agendamento Inteligente',
      description:
        'Reduza faltas em até 40% com lembretes automáticos via WhatsApp e confirmação em tempo real.',
    },
    {
      icon: LucideUsers as unknown as Type<unknown>,
      title: 'Gestão de Equipe',
      description:
        'Controle comissões, escalas e produtividade de cada barbeiro de forma transparente e automatizada.',
    },
    {
      icon: LucideTrendingUp as unknown as Type<unknown>,
      title: 'Financeiro Simplificado',
      description:
        'Fluxo de caixa, relatórios de faturamento e integração com pagamentos em uma única tela.',
    },
  ];

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  get emailControl() {
    return this.form.get('email');
  }

  get passwordControl() {
    return this.form.get('password');
  }

  get emailErrorMessage(): string {
    if (this.emailControl?.hasError('required') && this.emailControl.touched) {
      return 'O e-mail é obrigatório.';
    }

    if (this.emailControl?.hasError('email') && this.emailControl.touched) {
      return 'E-mail inválido.';
    }

    return '';
  }

  get passwordErrorMessage(): string {
    if (this.passwordControl?.hasError('required') && this.passwordControl.touched) {
      return 'A senha é obrigatória.';
    }

    if (this.passwordControl?.hasError('minlength') && this.passwordControl.touched) {
      return 'A senha deve ter pelo menos 6 caracteres.';
    }

    return '';
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.value;

    try {
      await firstValueFrom(this.auth.login({ email, password }));
      await this.router.navigate(['/dashboard']);
    } catch (err) {
      console.error('Erro no login', err);
    } finally {
      this.loading.set(false);
    }
  }

  trackByTitle(index: number, item: any) {
  return item.title;
}
}