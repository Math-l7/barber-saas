import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ServicesComponent } from './services.component';
import { ServiceService } from '../../core/services/services.service';

describe('ServicesComponent', () => {
  let component: ServicesComponent;
  let fixture: ComponentFixture<ServicesComponent>;
  let serviceSpy: jasmine.SpyObj<ServiceService>;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj('ServiceService', ['getServicesByBusiness', 'createService', 'updateService', 'deleteService']);
    serviceSpy.getServicesByBusiness.and.returnValue(of([
      {
        id: 'svc-1',
        name: 'Corte',
        price: 40,
        durationMinutes: 30,
        active: true
      }
    ]));
    serviceSpy.createService.and.returnValue(of({
      id: 'svc-2',
      name: 'Barba',
      price: 25,
      durationMinutes: 20,
      active: true
    }));
    serviceSpy.updateService.and.returnValue(of({
      id: 'svc-1',
      name: 'Corte Premium',
      price: 55,
      durationMinutes: 45,
      active: true
    }));
    serviceSpy.deleteService.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [ServicesComponent],
      providers: [
        { provide: ServiceService, useValue: serviceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open the edit modal for the selected service', () => {
    const service = component.filteredServices[0];

    component.onEditService(service);
    expect(component.isModalOpen).toBeTrue();
    expect(component.editingService).toEqual(service);
  });

  it('should update a service through the API and refresh the list', () => {
    const service = component.filteredServices[0];
    component.editingService = service;

    component.onServiceUpdated({
      name: 'Corte Premium',
      price: 55,
      durationMinutes: 45,
      active: true
    });

    expect(serviceSpy.updateService).toHaveBeenCalledWith({
      name: 'Corte Premium',
      price: 55,
      durationMinutes: 45,
      active: true
    }, 'svc-1');
    expect(component.isModalOpen).toBeFalse();
  });

  it('should delete a service through the API and refresh the list', () => {
    const service = component.filteredServices[0];

    component.onDeleteService(service);

    expect(serviceSpy.deleteService).toHaveBeenCalledWith('svc-1', 'svc-1');
  });
});
