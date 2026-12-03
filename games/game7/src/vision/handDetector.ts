import { SharedHandDetector, type SharedHandDetectorOptions } from '@shared/handDetectorCore';
import type { HandTrackingState } from '../types/game';

export type HandDetectorOptions = SharedHandDetectorOptions;

export class HandDetector extends SharedHandDetector {
  public getState(): HandTrackingState {
    return super.getState();
  }
}
