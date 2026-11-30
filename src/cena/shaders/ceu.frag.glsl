uniform vec3 uZenite, uMeio, uHorizonte, uSol, uNevoa, uNuvemSombra, uNuvemLuz, uDirSol;
uniform float uNuvens, uTempo, uMudanca;
varying vec3 vDir;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  // cada camada de detalhe anda num rumo diferente: as nuvens se desfazem e se refazem devagar
  vec2 mexe = vec2(0.7, -0.45) * uTempo * uMudanca;
  for (int i = 0; i < 5; i++) { v += a * ruido(p + mexe * float(i)); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

// cor do céu (sem nuvens) numa direção acima do horizonte
vec3 ceuLimpo(vec3 d, float s) {
  float h = max(d.y, 0.0);
  vec3 c = mix(uHorizonte, uMeio, smoothstep(0.0, 0.18, h));
  c = mix(c, uZenite, smoothstep(0.12, 0.75, h));
  // o lado do sol fica mais quente e claro
  c += uSol * (pow(s, 14.0) * 0.3 + pow(s, 120.0) * 0.8) * (1.0 - h * 0.6);
  // faixa de bruma no horizonte (esconde a emenda céu/névoa)
  c = mix(c, uHorizonte * 1.05, exp(-h * 28.0) * 0.35);
  return c;
}

// nuvem: cor (lado escuro → lado iluminado pelo sol) e quanto cobre o céu
vec3 corNuvem(vec2 uv, float s, float quantidade, out float cobertura) {
  float n = fbm(uv);
  cobertura = smoothstep(1.0 - quantidade, 1.0 - quantidade + 0.35, n);
  float iluminada = clamp(pow(s, 3.0) + (fbm(uv + uDirSol.xz * 0.6) - n) * 2.0 + 0.35, 0.0, 1.0);
  return mix(uNuvemSombra, uNuvemLuz, iluminada) * (1.0 + pow(s, 12.0) * 1.5);
}

void main() {
  vec3 d = normalize(vDir);
  float s = max(dot(d, uDirSol), 0.0);
  vec3 cor;

  if (d.y >= 0.0) {
    cor = ceuLimpo(d, s);
    // nuvens num "teto" plano acima de quem olha (descem até quase o horizonte)
    vec2 uv = d.xz / (d.y + 0.12) * 1.4 + vec2(uTempo, uTempo * 0.4);
    float cobertura;
    vec3 nuvem = corNuvem(uv, s, uNuvens, cobertura);
    cobertura *= smoothstep(0.0, 0.015, d.y);
    cor = mix(cor, nuvem, cobertura * 0.85);
    // disco do sol (some atrás das nuvens grossas)
    cor += uSol * smoothstep(0.9998, 0.99993, s) * 8.0 * (1.0 - cobertura * 0.8);
  } else {
    // abaixo do horizonte: mar de nuvens + névoa que reflete o céu e o sol
    float prof = -d.y;
    cor = ceuLimpo(vec3(d.x, prof, d.z), s);
    vec2 uv = d.xz / (prof + 0.12) * 1.1 + vec2(37.0, 11.0) + vec2(uTempo, uTempo * 0.4) * 0.6;
    float cobertura;
    vec3 nuvem = corNuvem(uv, s, uNuvens * 0.95, cobertura);
    cobertura *= smoothstep(0.0, 0.015, prof);
    cor = mix(cor, nuvem, cobertura * 0.8);
    cor = mix(cor, uNevoa, smoothstep(0.03, 0.45, prof) * 0.6);
    float rastro = pow(max(dot(normalize(vec3(d.x, prof, d.z)), uDirSol), 0.0), 60.0) * smoothstep(0.0, 0.04, prof) * (1.0 - smoothstep(0.04, 0.3, prof));
    cor += uSol * rastro * 1.2 * (1.0 - cobertura * 0.5);
  }

  gl_FragColor = vec4(cor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
