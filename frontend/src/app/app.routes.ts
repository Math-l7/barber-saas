import { Routes } from '@angular/router';
import { LoginComponent } from './pages/auth/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AuthenticatedLayoutComponent } from './layout/authenticated-layout/authenticated-layout.component';
import { authGuard } from './core/auth/auth.guard';
import { BarbersComponent } from './pages/barbers/barbers.component';
import { ServicesComponent } from './pages/services/services.component';
import { SchedulesComponent } from './pages/schedules/schedules.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { BusinessComponent } from './pages/business/business.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: AuthenticatedLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'schedules',
        component: SchedulesComponent
      },
      {
        path: 'barbers',
        component: BarbersComponent
      },
      {
        path: 'services',
        component: ServicesComponent
      },
      {
        path: 'clients',
        component: ClientsComponent
      },
      {
        path: 'business',
        component: BusinessComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];  