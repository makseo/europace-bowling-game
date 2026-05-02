import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RollInputComponent } from './roll-input.component';

describe('RollInputComponent', () => {
  let fixture: ComponentFixture<RollInputComponent>;
  let component: RollInputComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RollInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RollInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('maxPins', 10);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('label', () => {
    it('should display the maxPins value', () => {
      expect(fixture.nativeElement.querySelector('[data-testid="pins-label"]').textContent).toContain('10');
    });

    it('should update the label when maxPins input changes', () => {
      fixture.componentRef.setInput('maxPins', 3);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="pins-label"]').textContent).toContain('3');
    });
  });

  describe('submit button', () => {
    it('should be disabled when the input is empty', () => {
      expect(fixture.nativeElement.querySelector('[data-testid="roll-button"]').disabled).toBe(true);
    });

    it('should be enabled for a valid pin count', () => {
      component.pinsControl.setValue(5);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="roll-button"]').disabled).toBe(false);
    });

    it('should be disabled when the value exceeds maxPins', () => {
      component.pinsControl.setValue(11);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="roll-button"]').disabled).toBe(true);
    });

    it('should be disabled for a negative value', () => {
      component.pinsControl.setValue(-1);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="roll-button"]').disabled).toBe(true);
    });
  });

  describe('rollSubmitted output', () => {
    it('should emit the pin count on valid form submission', () => {
      const emitted: number[] = [];
      component.rollSubmitted.subscribe(v => emitted.push(v));

      component.pinsControl.setValue(7);
      component.submitRoll();

      expect(emitted).toEqual([7]);
    });

    it('should reset the form control to null after submitting', () => {
      component.pinsControl.setValue(5);
      component.submitRoll();
      expect(component.pinsControl.value).toBeNull();
    });

    it('should not emit when the control value exceeds maxPins', () => {
      const emitted: number[] = [];
      component.rollSubmitted.subscribe(v => emitted.push(v));

      component.pinsControl.setValue(15);
      component.submitRoll();

      expect(emitted).toHaveLength(0);
    });

    it('should not emit when the control value is null', () => {
      const emitted: number[] = [];
      component.rollSubmitted.subscribe(v => emitted.push(v));

      component.submitRoll();

      expect(emitted).toHaveLength(0);
    });
  });

  describe('validation error', () => {
    it('should display an error message when the control is dirty and invalid', () => {
      component.pinsControl.setValue(15);
      component.pinsControl.markAsDirty();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="validation-error"]')).toBeTruthy();
    });

    it('should not display an error when the control is pristine', () => {
      component.pinsControl.setValue(15);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="validation-error"]')).toBeNull();
    });
  });

  describe('maxPins validator reactivity', () => {
    it('should reject values above the updated maxPins', () => {
      fixture.componentRef.setInput('maxPins', 3);
      fixture.detectChanges();
      component.pinsControl.setValue(5);
      expect(component.pinsControl.invalid).toBe(true);
    });

    it('should accept values within the updated maxPins', () => {
      fixture.componentRef.setInput('maxPins', 3);
      fixture.detectChanges();
      component.pinsControl.setValue(3);
      expect(component.pinsControl.valid).toBe(true);
    });
  });
});
