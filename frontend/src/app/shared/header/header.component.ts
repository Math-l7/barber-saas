import { Component, EventEmitter, Output, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { IconComponent } from '../icons/icon/icon.component';

@Component({
  selector: 'app-header',
  imports: [IconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Output() menuToggle = new EventEmitter<void>();

  readonly pageTitle = signal('Dashboard');
  readonly pageSubtitle = signal('Acompanhe os principais indicadores da sua barbearia.');
  readonly pageIcon = signal('dashboard');

  private readonly pageCopy: Record<string, { title: string; subtitle: string; icon: string }> = {
    '/dashboard': {
      title: 'Dashboard',
      subtitle: 'Acompanhe os principais indicadores da sua barbearia.',
      icon: 'dashboard'
    },
    '/schedules': {
      title: 'Agendamentos',
      subtitle: 'Organize a agenda e mantenha sua operação em movimento.',
      icon: 'calendar'
    },
    '/barbers': {
      title: 'Barbeiros',
      subtitle: 'Gerencie sua equipe e a disponibilidade dos profissionais.',
      icon: 'barbeiros'
    },
    '/services': {
      title: 'Serviços',
      subtitle: 'Mantenha seu catálogo de serviços sempre atualizado.',
      icon: 'scissors'
    },
    '/clients': {
      title: 'Clientes',
      subtitle: 'Consulte e gerencie os clientes da sua barbearia.',
      icon: 'client'
    },
    '/business': {
      title: 'Empresa',
      subtitle: 'Gerencie os dados e os horários de funcionamento da sua barbearia.',
      icon: 'store'
    }
  };

  constructor(router: Router) {
    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(({ urlAfterRedirects }) => this.updatePageCopy(urlAfterRedirects));

    this.updatePageCopy(router.url);
  }

  private updatePageCopy(url: string): void {
    const copy = this.pageCopy[url] ?? this.pageCopy['/dashboard'];
    this.pageTitle.set(copy.title);
    this.pageSubtitle.set(copy.subtitle);
    this.pageIcon.set(copy.icon);
  }
}
