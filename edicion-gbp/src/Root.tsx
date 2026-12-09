import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {PROJECT} from './data';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Main"
    component={Video}
    durationInFrames={Math.round(PROJECT.duration * PROJECT.fps)}
    fps={PROJECT.fps}
    width={PROJECT.width}
    height={PROJECT.height}
  />
);
