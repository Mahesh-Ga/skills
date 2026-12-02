import React from "react";
import { Composition } from "remotion";
import { FILMS } from "./films/registry";
import { filmLength } from "./lib/Film";
import { ShortCut, shortSeconds } from "./lib/Short";

// Each film gives a 16:9 composition "<slug>", and — if storyboard.short is set —
// a 9:16 composition "<slug>-short".
export const Root: React.FC = () => (
  <>
    {FILMS.map(({ component, storyboard }) => (
      <React.Fragment key={storyboard.slug}>
        <Composition id={storyboard.slug} component={component} durationInFrames={filmLength(storyboard)} fps={storyboard.fps} width={1920} height={1080} />
        {storyboard.short && (
          <Composition
            id={`${storyboard.slug}-short`}
            component={() => <ShortCut storyboard={storyboard} Film={component} />}
            durationInFrames={Math.round(shortSeconds(storyboard.short) * storyboard.fps)}
            fps={storyboard.fps} width={1080} height={1920}
          />
        )}
      </React.Fragment>
    ))}
  </>
);
