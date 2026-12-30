import React from "react";
import { Composition } from "remotion";
import SkellyBotShowcase, { meta as showcaseMeta } from "./videos/skellybot-showcase";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="skellybot-showcase"
      component={SkellyBotShowcase}
      {...showcaseMeta}
    />
  );
};
