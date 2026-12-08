import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CustomerService } from '../../core/services/customer.service';
import { AuthService } from '../../core/services/auth.service';
import {
  CustomerInput,
  CustomerReturnDTO,
  CustomerUpdateDTO
} from '../../interfaces/customer/customer.models';
import { ButtonComponent } from '../../shared/button/button.component';
import { IconComponent } from '../../shared/icons/icon/icon.component';

export interface Client extends CustomerReturnDTO {
  active: boolean;
}

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, IconComponent],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss'],
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  filterText = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  isStatusFilterOpen = false;
  isLoading = false;
  hasError = false;
  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  editingClient: Client | null = null;
  isSaving = false;
  modalErrorMessage = '';
  isDeleteConfirmOpen = false;
  clientToDelete: Client | null = null;
  form: CustomerInput = { name: '', cellphone: '' };

  constructor(
    private customerService: CustomerService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading = true;
    this.hasError = false;

    this.customerService.getCustomersByBusiness().subscribe({
      next: (customers) => {
        this.clients = customers.map((customer) => ({ ...customer, active: true }));
        this.applyFilter();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar clientes:', error);
        this.isLoading = false;
        this.hasError = true;
      }
    });
  }

  applyFilter(): void {
    const query = this.filterText.trim().toLowerCase();

    this.filteredClients = this.clients.filter((client) => {
      const matchesName = !query || client.name.toLowerCase().includes(query);
      const matchesStatus = this.statusFilter === 'all'
        || (this.statusFilter === 'active' && client.active)
        || (this.statusFilter === 'inactive' && !client.active);

      return matchesName && matchesStatus;
    });

  }

  toggleStatusFilter(): void {
    this.isStatusFilterOpen = !this.isStatusFilterOpen;
  }

  selectStatusFilter(status: 'all' | 'active' | 'inactive'): void {
    this.statusFilter = status;
    this.isStatusFilterOpen = false;
    this.applyFilter();
  }

  get statusFilterLabel(): string {
    return { all: 'Todos os status', active: 'Ativos', inactive: 'Inativos' }[this.statusFilter];
  }

  onAddCustomer(): void {
    this.modalMode = 'create';
    this.editingClient = null;
    this.form = { name: '', cellphone: '' };
    this.modalErrorMessage = '';
    this.isModalOpen = true;
  }

  onEditCustomer(client: Client): void {
    this.modalMode = 'edit';
    this.editingClient = client;
    this.form = { name: client.name, cellphone: client.cellphone };
    this.modalErrorMessage = '';
    this.isModalOpen = true;
  }

  onDeleteCustomer(client: Client): void {
    this.clientToDelete = client;
    this.isDeleteConfirmOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.isSaving = false;
    this.modalErrorMessage = '';
  }

  saveCustomer(): void {
    const input: CustomerInput = {
      name: this.form.name.trim(),
      cellphone: this.form.cellphone.replace(/\D/g, '')
    };

    if (input.name.length < 2) {
      this.modalErrorMessage = 'Informe um nome válido.';
      return;
    }
    if (!/^\d{10,11}$/.test(input.cellphone)) {
      this.modalErrorMessage = 'Informe um telefone válido com DDD.';
      return;
    }

    this.isSaving = true;
    this.modalErrorMessage = '';

    if (this.modalMode === 'edit' && this.editingClient) {
      const update: CustomerUpdateDTO = input;
      this.customerService.updateCustomer(this.editingClient.id, update).subscribe({
        next: () => this.finishCustomerOperation(),
        error: (error) => this.handleSaveError(error, 'atualizar')
      });
      return;
    }

    this.authService.getCurrentBusiness().subscribe({
      next: (business) => this.customerService.createCustomer(input, business.id).subscribe({
        next: () => this.finishCustomerOperation(),
        error: (error) => this.handleSaveError(error, 'criar')
      }),
      error: (error) => this.handleSaveError(error, 'criar')
    });
  }

  private finishCustomerOperation(): void {
    this.closeModal();
    this.loadCustomers();
  }

  private handleSaveError(error: unknown, action: string): void {
    console.error(`Erro ao ${action} cliente:`, error);
    this.isSaving = false;
    this.modalErrorMessage = `Não foi possível ${action} o cliente. Tente novamente.`;
  }

  closeDeleteConfirm(): void {
    this.isDeleteConfirmOpen = false;
    this.clientToDelete = null;
  }

  confirmDeleteCustomer(): void {
    if (!this.clientToDelete) {
      this.closeDeleteConfirm();
      return;
    }

    this.customerService.deleteCustomer(this.clientToDelete.id).subscribe({
      next: () => {
        this.closeDeleteConfirm();
        this.loadCustomers();
      },
      error: (error) => {
        console.error('Erro ao excluir cliente:', error);
        this.closeDeleteConfirm();
        this.hasError = true;
      }
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.status-filter-wrapper')) {
      this.isStatusFilterOpen = false;
    }
  }

  formatLastVisit(lastVisit: string | null): string {
    if (!lastVisit) {
      return 'Nunca';
    }

    return new Intl.DateTimeFormat('pt-BR').format(new Date(lastVisit));
  }
}
