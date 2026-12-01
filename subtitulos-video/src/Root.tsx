import React from 'react';
import {Composition} from 'remotion';
import {Subtitulos, FPS, DURACION_S} from './Subtitulos';

export const RemotionRoot: React.FC = () => (
  <Composition id="Subtitulos" component={Subtitulos} durationInFrames={Math.floor(DURACION_S * FPS)} fps={FPS} width={1080} height={1920} />
);
