'use client';

import { GlitchMatrixText } from './TS-TW';

export function GlitchMatrixTextDemo() {
  return (
    <GlitchMatrixText
      text="SIGNAL INTERFERENCE"
      mode="idle"
      primaryColor="#38bdf8"
      secondaryColor="#f472b6"
      intensity={1.0}
      speed={1.0}
    />
  );
}
