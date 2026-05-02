import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DisplayFrame } from '../../models/bowling.models';

@Component({
  selector: 'app-frame',
  templateUrl: './frame.component.html',
  styleUrl: './frame.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FrameComponent {
  readonly frame = input.required<DisplayFrame>();
  readonly frameIndex = input.required<number>();
  readonly isActive = input(false);

  readonly frameNumber = computed(() => this.frameIndex() + 1);
  readonly isTenthFrame = computed(() => this.frameIndex() === 9);
}
