import React from 'react';
import {Composition} from 'remotion';
import {RolePlay, DURACION_S, W0, H0} from './RolePlay';

export const RemotionRoot: React.FC = () => (
  <Composition id="RolePlay" component={RolePlay} durationInFrames={DURACION_S * 30} fps={30} width={W0 * 2} height={H0 * 2} />
);
