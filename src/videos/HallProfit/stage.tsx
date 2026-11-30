import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cam, CamState, LightKind, Lights, Sky, V3 } from "./kit";
import { CutFlash, Finish } from "./ui";

/** soft fill light from the camera so faces always read */
const CamFill: React.FC<{ c: CamState; i: number }> = ({ c, i }) => {
  const t = React.useMemo(() => new THREE.Object3D(), []);
  t.position.set(...c.t);
  t.updateMatrixWorld();
  return (
    <>
      <primitive object={t} />
      <directionalLight color="#fff3e6" intensity={i} position={[c.p[0], c.p[1] + 1.5, c.p[2]]} target={t} />
    </>
  );
};

/** one 3D scene: perspective camera, sky, fog haze, key/fill/rim lights, then the sharp overlay layer */
export const Stage: React.FC<{
  c: CamState;
  sky: [string, string];
  fog?: [string, number, number];
  light: LightKind;
  keyDir?: V3;
  span?: number;
  center?: V3;
  overlay?: React.ReactNode;
  wash?: string;
  washO?: number;
  flash?: 1 | -1 | 0;
  fill?: number;
  children: React.ReactNode;
}> = ({ c, sky, fog, light, keyDir, span, center, overlay, wash, washO, flash = 1, fill = 0.9, children }) => (
  <AbsoluteFill style={{ background: sky[1] }}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15, preserveDrawingBuffer: true }}
      dpr={1}
    >
      <Cam c={c} />
      <Sky top={sky[0]} bottom={sky[1]} />
      {fog ? <fog attach="fog" args={fog} /> : null}
      <Lights kind={light} key3={keyDir} span={span} center={center} />
      <CamFill c={c} i={fill} />
      {children}
    </ThreeCanvas>
    {flash ? <CutFlash dir={flash} /> : null}
    <Finish wash={wash} washO={washO} />
    {overlay}
  </AbsoluteFill>
);
