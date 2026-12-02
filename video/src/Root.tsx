import { Composition } from "remotion";
import { Main, TOTAL } from "./Main";
import { FPS } from "./theme";

export const RemotionRoot: React.FC = () => {
  return <Composition id="KavachDemo" component={Main} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />;
};
