import React from "react";
import { Composition } from "remotion";
import SkellyBotShowcase, { meta as showcaseMeta } from "./videos/skellybot-showcase";
import SkellyBotDesktop, { meta as desktopMeta } from "./videos/skellybot-desktop";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="skellybot-showcase"
        component={SkellyBotShowcase}
        {...showcaseMeta}
      />
      <Composition
        id="skellybot-desktop"
        component={SkellyBotDesktop}
        {...desktopMeta}
      />
    </>
  );
};
