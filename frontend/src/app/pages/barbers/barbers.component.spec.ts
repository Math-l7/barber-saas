import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { BarberService } from '../../core/services/barber.service';
import { StaffWorkingHoursService } from '../../core/services/staff-working-hours.service';
import { StaffReturnDTO } from '../../interfaces/staff/staff.models';
import { BarbersComponent } from './barbers.component';

describe('BarbersComponent', () => {
  let component: BarbersComponent;
  let fixture: ComponentFixture<BarbersComponent>;
  const barbers: StaffReturnDTO[] = [
    { id: '1', name: 'Barbeiro de teste 1', phone: '(00) 00000-0001', active: true, businessId: 'business-1', staffPhotoUrl: '' },
    { id: '2', name: 'Barbeiro de teste 2', phone: '(00) 00000-0002', active: true, businessId: 'business-1', staffPhotoUrl: '' },
    { id: '3', name: 'Barbeiro de teste 3', phone: '(00) 00000-0003', active: true, businessId: 'business-1', staffPhotoUrl: '' },
    { id: '4', name: 'Barbeiro de teste 4', phone: '(00) 00000-0004', active: false, businessId: 'business-1', staffPhotoUrl: '' },
    { id: '5', name: 'Barbeiro de teste 5', phone: '(00) 00000-0005', active: true, businessId: 'business-1', staffPhotoUrl: '' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarbersComponent],
      providers: [
        {
          provide: BarberService,
          useValue: { getStaffByBusiness: () => of(barbers) }
        },
        {
          provide: StaffWorkingHoursService,
          useValue: {
            getStaffWorkingHours: () => of([]),
            updateStaffWorkingHours: () => of({})
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BarbersComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the mock barbers and show the total count', () => {
    expect(component.barbers).toHaveLength(5);
    expect(component.filteredBarbers).toHaveLength(5);
  });

  it('should filter barbers by name', () => {
    component.filterText = 'Barbeiro de teste 1';
    component.applyFilter();

    expect(component.filteredBarbers.map((barber) => barber.name)).toEqual(['Barbeiro de teste 1']);
  });

  it('should filter by status and combine status with name', () => {
    component.selectStatusFilter('inactive');
    expect(component.filteredBarbers).toHaveLength(1);
    expect(component.filteredBarbers[0].name).toBe('Barbeiro de teste 4');

    component.filterText = 'Barbeiro de teste 1';
    component.applyFilter();
    expect(component.filteredBarbers).toHaveLength(0);
  });
});
