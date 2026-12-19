// Draw a fictional bill onto a canvas, as a clean "scan" for the OCR engine to read.
import { billToLines } from './parse.js'

export const BILL_W = 760

export function drawBill(canvas, bill) {
  const lines = billToLines(bill)
  const rowH = 34
  const h = 150 + lines.length * rowH
  canvas.width = BILL_W
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, BILL_W, h)
  ctx.fillStyle = '#111111'
  ctx.textBaseline = 'alphabetic'

  const L = 40
  const R = BILL_W - 40
  const QTY = 520
  let y = 56
  ctx.font = 'bold 30px Arial, Helvetica, sans-serif'
  ctx.fillText(lines[0], L, y)
  y += 30
  ctx.font = '18px Arial, Helvetica, sans-serif'
  ctx.fillText(lines[1], L, y)
  y += 26
  ctx.fillRect(L, y, R - L, 2)
  y += 34
  ctx.font = '21px Arial, Helvetica, sans-serif'
  ctx.fillText(lines[2], L, y)
  y += rowH
  ctx.fillText(lines[3], L, y)
  y += rowH + 4

  ctx.font = 'bold 20px Arial, Helvetica, sans-serif'
  ctx.fillText('Item', L, y)
  ctx.textAlign = 'right'
  ctx.fillText('Qty', QTY, y)
  ctx.fillText('Amount (INR)', R, y)
  ctx.textAlign = 'left'
  y += 12
  ctx.fillRect(L, y, R - L, 1)
  y += rowH

  ctx.font = '21px Arial, Helvetica, sans-serif'
  for (const row of lines.slice(5, -2)) {
    ctx.fillText(row.name, L, y)
    ctx.textAlign = 'right'
    ctx.fillText(row.qty, QTY, y)
    ctx.fillText(row.amount, R, y)
    ctx.textAlign = 'left'
    y += rowH
  }
  ctx.fillRect(L, y - rowH + 12, R - L, 1)
  y += 8
  const tot = lines[lines.length - 2]
  ctx.font = 'bold 23px Arial, Helvetica, sans-serif'
  ctx.fillText(tot.name, L, y)
  ctx.textAlign = 'right'
  ctx.fillText(tot.amount, R, y)
  ctx.textAlign = 'left'
  y += rowH + 10
  ctx.font = 'italic 16px Arial, Helvetica, sans-serif'
  ctx.fillStyle = '#555555'
  ctx.fillText(lines[lines.length - 1], L, y)
  return canvas
}

let workerPromise = null

/** Lazily load tesseract.js and create one English worker for the whole session. */
export function getWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = import('tesseract.js')
      .then(({ createWorker }) =>
        createWorker('eng', 1, {
          logger: (m) => onProgress?.current?.(m),
        }),
      )
      .catch((err) => {
        workerPromise = null
        throw err
      })
  }
  return workerPromise
}

export async function ocrCanvas(canvas, onProgress) {
  const worker = await getWorker(onProgress)
  const { data } = await worker.recognize(canvas)
  return data.text
}
