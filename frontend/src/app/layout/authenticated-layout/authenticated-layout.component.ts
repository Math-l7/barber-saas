import { Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { HeaderComponent } from '../../shared/header/header.component';

@Component({
  selector: 'app-authenticated-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  templateUrl: './authenticated-layout.component.html',
  styleUrls: ['./authenticated-layout.component.scss']
})
export class AuthenticatedLayoutComponent {
  collapsed = signal(false);

  menu = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { id: 'agendas', label: 'Agendas', icon: 'calendar', route: '/schedules' },
    { id: 'servicos', label: 'Serviços', icon: 'scissors', route: '/services' },
    { id: 'barbeiros', label: 'Barbeiros', icon: 'barbeiros', route: '/barbers' },
    { id: 'clientes', label: 'Clientes', icon: 'client', route: '/clients' },
    { id: 'empresa', label: 'Empresa', icon: 'store', route: '/business' }
  ];

  constructor(private auth: AuthService) {}

  toggle() { this.collapsed.update(v => !v); }

  openNewAppointment() {}

  logout() {
    this.auth.logout().subscribe({
      error: () => {}
    });
  }

  // Atalho "n" para novo agendamento, exceto quando o foco está em um campo de entrada.
  @HostListener('window:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent) {
    const active = document.activeElement?.tagName;
    if (event.key.toLowerCase() === 'n' && active !== 'INPUT' && active !== 'TEXTAREA') {
      event.preventDefault();
      this.openNewAppointment();
    }
  }
}