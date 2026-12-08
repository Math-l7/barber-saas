import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarberCreateModalComponent } from './barber-create-modal.component';

describe('BarberCreateModalComponent', () => {
  let component: BarberCreateModalComponent;
  let fixture: ComponentFixture<BarberCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarberCreateModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BarberCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the active status and selected photo when creating a barber', () => {
    const photo = new File(['photo'], 'barber.png', { type: 'image/png' });
    const emitted: unknown[] = [];
    component.barberCreated.subscribe((request) => emitted.push(request));
    component.form = { name: ' Barbeiro de teste 1 ', phone: '00 (00000-0001)' };
    component.active = false;
    component.onPhoneChange(component.form.phone);
    component.selectedPhoto = photo;

    component.onSave();

    expect(emitted).toEqual([
      {
        staff: { name: 'Barbeiro de teste 1', phone: '00000000001', active: false },
        photo
      }
    ]);
  });

  it('should populate the form and active state when editing a barber', () => {
    component.mode = 'edit';
    component.barberToEdit = {
      id: 'barber-1',
      name: 'Barbeiro de teste 2',
      phone: '00000000002',
      active: false,
      businessId: 'business-1',
      staffPhotoUrl: 'https://example.com/photo.jpg'
    };

    component.ngOnChanges({
      barberToEdit: {
        currentValue: component.barberToEdit,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true
      }
    });

    expect(component.form.name).toBe('Barbeiro de teste 2');
    expect(component.form.phone).toBe('00000000002');
    expect(component.active).toBeFalse();
    expect(component.currentPhotoUrl).toBe('https://example.com/photo.jpg');
  });
});
