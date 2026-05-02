import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-roll-input',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './roll-input.component.html',
  styleUrl: './roll-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RollInputComponent {
  readonly maxPins = input.required<number>();
  readonly rollSubmitted = output<number>();

  readonly pinsControl = new FormControl<number | null>(null);

  constructor() {
    effect(() => {
      const max = this.maxPins();
      this.pinsControl.setValidators([
        Validators.required,
        Validators.min(0),
        Validators.max(max),
      ]);
      this.pinsControl.updateValueAndValidity({ emitEvent: false });
    });
  }

  submitRoll(): void {
    if (this.pinsControl.valid && this.pinsControl.value !== null) {
      this.rollSubmitted.emit(this.pinsControl.value);
      this.pinsControl.reset();
    }
  }
}
