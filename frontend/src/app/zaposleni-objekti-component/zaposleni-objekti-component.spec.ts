import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZaposleniObjektiComponent } from './zaposleni-objekti-component';

describe('ZaposleniObjektiComponent', () => {
  let component: ZaposleniObjektiComponent;
  let fixture: ComponentFixture<ZaposleniObjektiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ZaposleniObjektiComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ZaposleniObjektiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
