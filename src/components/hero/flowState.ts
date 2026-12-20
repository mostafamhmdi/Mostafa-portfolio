/** Cross-island events + window state for the persisted hero flow stage. */
export const FLOW_STATE_EVENT = 'hero-flow:state';
export const FLOW_TOGGLE_EVENT = 'hero-flow:toggle';

export interface HeroFlowState {
  playing: boolean;
  renderMode: 'video' | 'fallback';
}

export interface HeroFlowVideoSnapshot {
  currentTime: number;
  paused: boolean;
  userPaused: boolean;
}

declare global {
  interface Window {
    __heroFlow?: HeroFlowState;
    __heroFlowVideo?: HeroFlowVideoSnapshot;
    __heroFlowBlobUrl?: string;
    __heroUiBound?: boolean;
  }
}
