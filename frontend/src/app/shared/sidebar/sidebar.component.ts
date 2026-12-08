import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconComponent } from '../icons/icon/icon.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']

})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() menu: Array<any> = [];

  @Output() toggle = new EventEmitter<void>();

  constructor(private router: Router) {}

  navigate(route: string) {
    if (!route) return;
    this.router.navigateByUrl(route);
  }

  isActive(route: string) {
    return this.router.url.startsWith(route);
  }

  emitToggle() { this.toggle.emit(); }

  @Output() logout = new EventEmitter<void>();

  onLogout() { this.logout.emit(); }


}