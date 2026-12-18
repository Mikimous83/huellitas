export const ICONOS_CATEGORIA = {
  ropa: 'fa-shirt',
  accesorios: 'fa-bag-shopping',
  hogar: 'fa-mug-hot',
  otros: 'fa-gift',
};

export const enOferta = (p) => Boolean(p.precio_anterior && p.precio_anterior > p.precio);

// 45 → 39 = 13 (% de ahorro)
export const ahorro = (p) => Math.round((1 - p.precio / p.precio_anterior) * 100);
