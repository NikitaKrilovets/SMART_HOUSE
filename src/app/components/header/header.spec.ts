import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the loading indicator after 300 milliseconds', async () => {
    vi.useFakeTimers();

    try {
      component.openModal();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.loading')).not.toBeNull();

      await vi.advanceTimersByTimeAsync(299);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.loading')).not.toBeNull();

      await vi.advanceTimersByTimeAsync(1);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.loading')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
