import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCreateModalComponent } from './service-create-modal.component';

describe('ServiceCreateModalComponent', () => {
  let component: ServiceCreateModalComponent;
  let fixture: ComponentFixture<ServiceCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceCreateModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
