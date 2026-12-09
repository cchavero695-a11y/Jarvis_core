import React from 'react';
import {Composition} from 'remotion';
import {Promo, DURACION_S} from './Promo';

export const RemotionRoot: React.FC = () => (
  <Composition id="Promo" component={Promo} durationInFrames={Math.round(DURACION_S * 30)} fps={30} width={1440} height={1080} />
);
