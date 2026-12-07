// Ajoute un numéro de version (?v=...) à tous les fichiers chargés par la
// page, pour que navigateurs et blocs Notion ne gardent pas une ancienne
// version en cache. À lancer avant chaque publication : npm run versionner
import { readFile, writeFile, readdir } from 'node:fs/promises';

const racine = new URL('../', import.meta.url);
const version = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);

async function fichiers(dossier) {
  const noms = await readdir(new URL(dossier, racine));
  return noms.filter(n => n.endsWith('.js')).map(n => dossier + n);
}

const cibles = ['index.html', ...(await fichiers('js/')), ...(await fichiers('pathologies/'))];
for (const f of cibles) {
  const url = new URL(f, racine);
  let s = await readFile(url, 'utf8');
  const avant = s;
  // import ... from './x.js'  /  '../x/y.js'
  s = s.replace(/(from\s+['"])(\.{1,2}\/[^'"?]+\.js)(\?v=\w+)?(['"])/g, `$1$2?v=${version}$4`);
  // href="css/..."  src="js/..."
  s = s.replace(/((?:href|src)=")((?:css|js)\/[^"?]+\.(?:css|js))(\?v=\w+)?(")/g, `$1$2?v=${version}$4`);
  // fetch(`formulaires/${nom}`)
  s = s.replace(/(fetch\(`formulaires\/\$\{nom\}`?)(\?v=\w+)?(`\))/g, `$1?v=${version}$3`).replace(/`formulaires\/\$\{nom\}\?v=\w+`/g, `\`formulaires/\${nom}?v=${version}\``);
  if (s !== avant) await writeFile(url, s);
}
console.log(`Version ${version} appliquée.`);
