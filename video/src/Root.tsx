import React from 'react';
import { Composition } from 'remotion';
import { Explainer, Short, explainerSchema } from './Explainer';
import { buildShort, buildTimeline, FPS } from './timeline';
import { ASPECTS, LAUNCH_FPS, LAUNCH_FRAMES, Launch, launchSchema } from './Launch';

export const Root: React.FC = () => (
  <>
    <Composition
      id="Explainer"
      component={Explainer}
      schema={explainerSchema}
      defaultProps={{ lang: 'fr' as const, ctaUrl: '', music: 'majestic' as const, cta: 'bio' as const }}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={buildTimeline('fr').total}
      calculateMetadata={({ props }) => ({ durationInFrames: buildTimeline(props.lang).total })}
    />
    <Composition
      id="Short"
      component={Short}
      schema={explainerSchema}
      defaultProps={{ lang: 'fr' as const, ctaUrl: '', music: 'majestic' as const, cta: 'bio' as const }}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={buildShort('fr').total}
      calculateMetadata={({ props }) => ({ durationInFrames: buildShort(props.lang).total })}
    />
    <Composition
      id="Launch"
      component={Launch}
      schema={launchSchema}
      defaultProps={{ aspect: '9x16' as const, ctaUrl: '', cta: 'bio' as const }}
      width={1080}
      height={1920}
      fps={LAUNCH_FPS}
      durationInFrames={LAUNCH_FRAMES}
      calculateMetadata={({ props }) => ({ width: ASPECTS[props.aspect][0], height: ASPECTS[props.aspect][1] })}
    />
  </>
);
