import React from 'react';
import {Composition} from 'remotion';
import {Centennial, FPS, DURACION_S} from './Centennial';

export const RemotionRoot: React.FC = () => (
  <Composition id="Centennial" component={Centennial} durationInFrames={Math.floor(DURACION_S * FPS)} fps={FPS} width={1080} height={1920} />
);
