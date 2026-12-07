// Préparation de l'image de signature dans le navigateur : réduction,
// fond clair rendu transparent, recadrage sur le tracé. Résultat en PNG.

const LARGEUR_MAX = 800;
const SEUIL_CLAIR = 225; // au-dessus, pixel considéré comme fond

/** @returns {Promise<string>} data URL PNG */
export async function preparerSignature(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ko(new Error('Image illisible (formats acceptés : PNG, JPEG).'));
      i.src = url;
    });
    const echelle = Math.min(1, LARGEUR_MAX / img.naturalWidth);
    const l = Math.max(1, Math.round(img.naturalWidth * echelle));
    const h = Math.max(1, Math.round(img.naturalHeight * echelle));
    const toile = document.createElement('canvas');
    toile.width = l; toile.height = h;
    const ctx = toile.getContext('2d');
    ctx.drawImage(img, 0, 0, l, h);
    const donnees = ctx.getImageData(0, 0, l, h);
    const p = donnees.data;
    let x0 = l, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < l; x++) {
        const i = (y * l + x) * 4;
        const clair = Math.min(p[i], p[i + 1], p[i + 2]) > SEUIL_CLAIR;
        if (clair || p[i + 3] < 20) { p[i + 3] = 0; continue; }
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) throw new Error("Aucun tracé détecté dans l'image.");
    ctx.putImageData(donnees, 0, 0);
    const marge = 4;
    const cx = Math.max(0, x0 - marge), cy = Math.max(0, y0 - marge);
    const cl = Math.min(l, x1 + marge + 1) - cx, ch = Math.min(h, y1 + marge + 1) - cy;
    const sortie = document.createElement('canvas');
    sortie.width = cl; sortie.height = ch;
    sortie.getContext('2d').drawImage(toile, cx, cy, cl, ch, 0, 0, cl, ch);
    return sortie.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** data URL -> octets */
export function octetsDepuisDataURL(dataURL) {
  const b64 = dataURL.split(',')[1] || '';
  const bin = atob(b64);
  const o = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
  return o;
}
