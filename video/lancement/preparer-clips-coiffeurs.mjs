// Prépare les vidéos du Reel « Coiffeurs, barbiers » (composition ReelCoiffeurs) : découpe, format vertical, sans son.
// Usage : node preparer-clips-coiffeurs.mjs <dossier-des-videos-originales>
// Vidéos libres de droits fournies par Nasser + son enregistrement d'écran du site de barbier.
// Rien de tout ça n'est enregistré dans le dépôt (trop lourd, et le site du salon n'a pas à être public ici) : sortie dans public/clips3/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) { console.error('Usage : node preparer-clips-coiffeurs.mjs <dossier-des-videos>'); process.exit(1); }
const find = (id) => { const f = fs.readdirSync(src).find((x) => x.includes(id)); if (!f) throw new Error('Vidéo introuvable : ' + id); return path.join(src, f); };
const out = path.resolve('public/clips3');
fs.mkdirSync(out, { recursive: true });
const enc = (crf = 20) => ['-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart'];
const V = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920';
const clips = [
  // [nom, id de la vidéo, début (s), durée (s), filtre, qualité]
  ['tondeuse', '4177894', 1, 3.2, V],                  // dégradé à la tondeuse (barbier)
  ['tondeuse-2', '4177894', 9, 4, V],                  // même plan, plus loin (fond de la fin)
  ['fete-1', '6690106', 2, 2, V],                      // fête de fin d'année (ambiance)
  ['fete-2', '6519494', 3, 2, V],                      // fête au bureau (ambiance)
  ['shampoing', '7575515', 2, 3.2, V],                 // salon de coiffure, shampoing
  // enregistrement d'écran du site (vrai travail), accéléré ×2,1 pour tenir en 8 s
  ['site', 'ScreenRecording', 0, 17.35, 'setpts=PTS/2.1,scale=720:-2', 17],
];
for (const [name, id, ss, t, vf, crf] of clips) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(ss), '-t', String(t), '-i', find(id), '-vf', vf, ...enc(crf), path.join(out, name + '.mp4')]);
  console.log('OK : public/clips3/' + name + '.mp4');
}
