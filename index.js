/**
 * removeBg.js
 * Remove fundo de imagem 100% local — sem API externa.
 * Algoritmo: Flood Fill a partir das bordas + tolerância de cor configurável.
 *
 * Uso:
 *   node removeBg.js <input> <output> [tolerancia]
 *   node removeBg.js input.png output.png 30
 */

const sharp = require('sharp');
const path  = require('path');

// ─── Configuração ────────────────────────────────────────────────────────────
const [,, INPUT, OUTPUT, TOL] = process.argv;
const inputFile  = INPUT  || 'input.png';
const outputFile = OUTPUT || 'output.png';
const TOLERANCE  = Number(TOL ?? 30);   // 0-255: quanto de variação de cor é fundo

// ─── Helpers de cor ──────────────────────────────────────────────────────────
/**
 * Distância euclidiana entre duas cores RGB.
 */
function colorDistance(r1, g1, b1, r2, g2, b2) {
  return Math.sqrt(
    (r1 - r2) ** 2 +
    (g1 - g2) ** 2 +
    (b1 - b2) ** 2
  );
}

// ─── Algoritmo principal ─────────────────────────────────────────────────────
/**
 * Flood Fill iterativo (BFS) a partir de todos os pixels de borda.
 * Marca como "fundo" cada pixel cuja cor seja próxima da cor semente.
 *
 * @param {Buffer} data   – Buffer RGBA raw da imagem
 * @param {number} width
 * @param {number} height
 * @param {number} tolerance
 * @returns {Uint8Array}  – máscara booleana (1 = fundo, 0 = objeto)
 */
function floodFillFromEdges(data, width, height, tolerance) {
  const total  = width * height;
  const mask   = new Uint8Array(total);   // 0 = objeto, 1 = fundo
  const visited = new Uint8Array(total);
  const queue  = [];

  // Enfileira todos os pixels de borda
  for (let x = 0; x < width; x++) {
    queue.push(x);                        // linha topo
    queue.push((height - 1) * width + x); // linha fundo
  }
  for (let y = 1; y < height - 1; y++) {
    queue.push(y * width);                // coluna esquerda
    queue.push(y * width + (width - 1));  // coluna direita
  }

  // Amostra a cor de fundo: média dos 4 cantos
  function cornerColor(idx) {
    const p = idx * 4;
    return [data[p], data[p + 1], data[p + 2]];
  }
  const corners = [
    cornerColor(0),
    cornerColor(width - 1),
    cornerColor((height - 1) * width),
    cornerColor((height - 1) * width + (width - 1)),
  ];
  const bgR = Math.round(corners.reduce((s, c) => s + c[0], 0) / 4);
  const bgG = Math.round(corners.reduce((s, c) => s + c[1], 0) / 4);
  const bgB = Math.round(corners.reduce((s, c) => s + c[2], 0) / 4);

  console.log(`  Cor de fundo estimada: rgb(${bgR}, ${bgG}, ${bgB})`);
  console.log(`  Tolerância: ${tolerance}`);

  // BFS
  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    if (visited[idx]) continue;
    visited[idx] = 1;

    const p = idx * 4;
    const r = data[p], g = data[p + 1], b = data[p + 2];

    if (colorDistance(r, g, b, bgR, bgG, bgB) > tolerance) continue;

    mask[idx] = 1; // é fundo

    const x = idx % width;
    const y = Math.floor(idx / width);

    if (x > 0)         queue.push(idx - 1);
    if (x < width - 1) queue.push(idx + 1);
    if (y > 0)         queue.push(idx - width);
    if (y < height -1) queue.push(idx + width);
  }

  return mask;
}

// ─── Suavização de borda (anti-aliasing) ─────────────────────────────────────
/**
 * Para cada pixel de borda entre fundo e objeto, interpola o alpha
 * suavizando o corte abrupto.
 */
function softenEdges(data, mask, width, height, radius = 1) {
  const alphaOut = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (mask[idx] === 1) { alphaOut[idx] = 0; continue; }

      // Conta vizinhos que são fundo
      let bgCount = 0, total = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          bgCount += mask[ny * width + nx];
          total++;
        }
      }
      // Alpha proporcional à distância da borda
      const ratio = bgCount / total;
      alphaOut[idx] = Math.round(255 * (1 - ratio));
    }
  }
  return alphaOut;
}

// ─── Entry point ──────────────────────────────────────────────────────────────
async function removeBg(inputPath, outputPath, tolerance) {
  console.log(`\n🖼  Carregando: ${inputPath}`);

  const image = sharp(inputPath);
  const meta  = await image.metadata();
  const { width, height } = meta;

  console.log(`  Dimensões: ${width}x${height}`);

  // Lê pixels como RGBA raw
  const rawData = await image
    .ensureAlpha()
    .raw()
    .toBuffer();

  console.log('  Executando flood fill...');
  const mask    = floodFillFromEdges(rawData, width, height, tolerance);
  const removed = mask.filter(Boolean).length;
  const pct     = ((removed / (width * height)) * 100).toFixed(1);
  console.log(`  Pixels removidos: ${removed} (${pct}% da imagem)`);

  console.log('  Suavizando bordas...');
  const alphaChannel = softenEdges(rawData, mask, width, height, 1);

  // Monta buffer RGBA de saída
  const outBuffer = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const src = i * 4;
    const dst = i * 4;
    outBuffer[dst]     = rawData[src];     // R
    outBuffer[dst + 1] = rawData[src + 1]; // G
    outBuffer[dst + 2] = rawData[src + 2]; // B
    outBuffer[dst + 3] = alphaChannel[i];  // A
  }

  await sharp(outBuffer, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(outputPath);

  console.log(`\n✅  Fundo removido com sucesso → ${outputPath}\n`);
}

// ─── Run ──────────────────────────────────────────────────────────────────────
removeBg(inputFile, outputFile, TOLERANCE).catch(err => {
  console.error('❌ Erro:', err.message);
  process.exit(1);
});