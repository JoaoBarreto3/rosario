// Catálogo: os terços que aparecem no menu, na ordem. Novo terço? Só acrescentar aqui.
import type { Terco } from './terco';
import { TercoNormal } from './normal/terco';
import { TercoMisericordia } from './misericordia/terco';
import { TercoSaoBento } from './sao-bento/terco';

export const TERCOS: readonly Terco[] = [
  new TercoNormal(),
  new TercoMisericordia(),
  new TercoSaoBento(),
];
