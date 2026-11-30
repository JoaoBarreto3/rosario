// Guirlanda de flores no canto de cima, à esquerda.
import { pintarGuirlanda } from './guirlanda.js';

const tela = document.getElementById('moldura');

// grossura da guirlanda em px, conforme a tela
function grossura() {
  return Math.round(Math.min(120, Math.max(48, Math.min(innerWidth, innerHeight) * 0.155)));
}
export let larguraMoldura;

function medir() {
  larguraMoldura = grossura();
  document.documentElement.style.setProperty('--moldura', `${larguraMoldura}px`);
}

function pintar() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2.5);
  tela.width = w * dpr;
  tela.height = h * dpr;
  const ctx = tela.getContext('2d');
  ctx.scale(dpr, dpr);
  pintarGuirlanda(ctx, {
    faixa: larguraMoldura,
    xFim: Math.min(w * 0.75, larguraMoldura * 4.9),
    yFim: Math.min(h * 0.72, larguraMoldura * 5.4),
  });
}

let espera;
function agendar() {
  medir();
  clearTimeout(espera);
  espera = setTimeout(pintar, 80);
}
addEventListener('resize', agendar);
agendar();
