import { sitio } from '../config/sitio.js';

// Enlace que abre WhatsApp con un mensaje ya escrito.
//   enlaceWhatsapp('Hola, quiero adoptar a Luna')           → chat con el refugio
//   enlaceWhatsapp('Mira a Luna 🐶 ...', { aNadie: true })   → el usuario elige a quién enviarlo
export function enlaceWhatsapp(mensaje, { aNadie = false } = {}) {
  const numero = aNadie ? '' : sitio.whatsapp;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
