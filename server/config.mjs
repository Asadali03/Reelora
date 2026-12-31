export const addons = [
  ['platform','catalog','PLATFORM_MANIFEST_URL'],
  ['torrentio','stream','TORRENTIO_MANIFEST_URL','https://torrentio.strem.fun/manifest.json'],
  ['mediafusion','stream','MEDIAFUSION_MANIFEST_URL'],
  ['comet','stream','COMET_MANIFEST_URL'],
  ['asian','optional','ASIAN_MANIFEST_URL'],
  ['111477','optional','DIRECT_111477_MANIFEST_URL'],
  ['cncverse','optional','CNCVERSE_MANIFEST_URL'],
  ['plavio','optional','PLAVIO_MANIFEST_URL'],
  ['masoko','optional','MASOKO_MANIFEST_URL'],
  ['hdhub','optional','HDHUB_MANIFEST_URL'],
  ['cinemeta','catalog','CINEMETA_MANIFEST_URL','https://v3-cinemeta.strem.io/manifest.json'],
].map(([name,role,key,fallback],priority)=>({
  name,role,priority,timeout:6000,enabled:process.env[key+'_ENABLED']!=='false',
  manifest:process.env[key]?.trim()||fallback
})).filter(a=>a.enabled&&a.manifest)
