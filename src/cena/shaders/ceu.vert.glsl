varying vec3 vDir;
void main() {
  vDir = position; // esfera em volta da câmera: a posição já é a direção
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.9999, p.w); // sempre no fundo
}
