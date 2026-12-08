import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CardComponent } from '../../shared/card/card.component';
import { ButtonComponent } from '../../shared/button/button.component';
import { InputComponent } from '../../shared/input/input.component';
import { IconComponent } from '../../shared/icons/icon/icon.component';
import { ServiceCreateModalComponent } from '../../shared/service-create-modal/service-create-modal.component';
import { SpinnerComponent } from '../../shared/spinner/spinner.component';

import { ServiceService } from '../../core/services/services.service';
import { AuthService } from '../../core/services/auth.service';
import { ServiceInput, ServiceReturnDTO, ServiceUpdateDTO } from '../../interfaces/service/service.models';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardComponent,
    ButtonComponent,
    InputComponent,
    IconComponent,
    ServiceCreateModalComponent,
    SpinnerComponent
  ],
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss']
})
export class ServicesComponent implements OnInit {

  services: ServiceReturnDTO[] = [];
  filteredServices: ServiceReturnDTO[] = [];
  filterText = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  isStatusFilterOpen = false;
  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  editingService: ServiceReturnDTO | null = null;
  isDeleteConfirmOpen = false;
  serviceToDelete: ServiceReturnDTO | null = null;
  currentBusinessId: string | null = null;
  isLoading = true;
  hasError = false;

  constructor(
    private serviceService: ServiceService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadServices();
    this.loadCurrentBusinessId();
  }

  private loadCurrentBusinessId(): void {
    this.authService.getCurrentBusiness().subscribe({
      next: (business) => {
        this.currentBusinessId = business.id;
      },
      error: (error) => {
        console.error('Erro ao carregar o negócio atual:', error);
      }
    });
  }

  loadServices(): void {
    this.isLoading = true;
    this.hasError = false;

    this.serviceService.getServicesByBusiness().subscribe({
      next: (services) => {
        this.services = services;
        this.applyFilter();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar serviços:', error);
        this.isLoading = false;
        this.hasError = true;
      }
    });
  }

  applyFilter(): void {
    const query = this.filterText.trim().toLowerCase();

    this.filteredServices = this.services.filter(service => {
      const matchesName = !query || service.name.toLowerCase().includes(query);
      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && service.active) ||
        (this.statusFilter === 'inactive' && !service.active);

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
    return {
      all: 'Todos os status',
      active: 'Ativos',
      inactive: 'Inativos'
    }[this.statusFilter];
  }

  onNewService(): void {
    this.modalMode = 'create';
    this.editingService = null;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.modalMode = 'create';
    this.editingService = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const clickedStatusFilter = target?.closest('.status-filter-wrapper');

    if (!clickedStatusFilter) {
      this.isStatusFilterOpen = false;
    }
  }

  onServiceCreated(service: ServiceInput): void {
    this.serviceService.createService(service).subscribe({
      next: () => {
        this.closeModal();
        this.loadServices();
      },
      error: (error) => {
        console.error('Erro ao criar serviço:', error);
      }
    });
  }

  onServiceUpdated(service: ServiceUpdateDTO): void {
    if (!this.editingService?.id) {
      return;
    }

    this.serviceService.updateService(service, this.editingService.id).subscribe({
      next: () => {
        this.closeModal();
        this.loadServices();
      },
      error: (error) => {
        console.error('Erro ao atualizar serviço:', error);
      }
    });

    this.isModalOpen = false;
  }

  onEditService(service: ServiceReturnDTO): void {
    this.modalMode = 'edit';
    this.editingService = service;
    this.isModalOpen = true;
  }

  onDeleteService(service: ServiceReturnDTO): void {
    this.serviceToDelete = service;
    this.isDeleteConfirmOpen = true;
  }

  closeDeleteConfirm(): void {
    this.isDeleteConfirmOpen = false;
    this.serviceToDelete = null;
  }

  confirmDeleteService(): void {
    if (!this.serviceToDelete) {
      this.closeDeleteConfirm();
      return;
    }

    const executeDelete = (businessId: string): void => {
      this.serviceService.deleteService(this.serviceToDelete!.id, businessId).subscribe({
        next: () => {
          this.closeDeleteConfirm();
          this.loadServices();
        },
        error: (error) => {
          console.error('Erro ao excluir serviço:', error);
        }
      });
    };

    if (this.currentBusinessId) {
      executeDelete(this.currentBusinessId);
      return;
    }

    this.authService.getCurrentBusiness().subscribe({
      next: (business) => {
        this.currentBusinessId = business.id;
        executeDelete(business.id);
      },
      error: (error) => {
        console.error('Erro ao carregar o negócio atual para excluir serviço:', error);
        this.closeDeleteConfirm();
      }
    });
  }

}