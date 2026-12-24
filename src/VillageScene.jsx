const layers = {
  sun: [345, 576, 80, 80],
  'sun-reflection': [336, 899, 98, 82],
  birds: [460, 595, 71, 29],
  tractor: [177, 666, 169, 168],
  farmer: [553, 685, 147, 324],
};

function Cutout({ name }) {
  const [x, y, width, height] = layers[name];
  return <image x={x} y={y} width={width} height={height} href={`/welcome-motion/${name}.webp`} />;
}

export default function VillageScene() {
  return <>
    <img className="welcome-original" src="/welcome-field.png" alt="" />
    <svg className="welcome-motion" viewBox="0 0 768 1376" preserveAspectRatio="xMidYMid slice" focusable="false">
      <image width="768" height="1376" href="/welcome-motion/background.webp" />
      <g className="cutout-sun"><Cutout name="sun" /></g>
      <g className="cutout-reflection"><Cutout name="sun-reflection" /></g>
      <g className="cutout-birds"><Cutout name="birds" /></g>
      <g className="cutout-tractor"><Cutout name="tractor" /></g>
      <g className="cutout-farmer"><Cutout name="farmer" /></g>
    </svg>
  </>;
}
