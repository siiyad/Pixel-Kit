'use client';

import { KineticVariableText } from './TS-TW';

export function KineticVariableTextDemo() {
  return (
    <KineticVariableText
      text="Move across the letters"
      accentColor="#a78bfa"
      radius={150}
      maxScale={1.42}
      weightBoost={850}
      idlePulse
    />
  );
}
