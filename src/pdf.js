import { PDFDocument, PDFName, PDFHexString, StandardFonts, rgb } from 'pdf-lib'
import { date, hasUnitRows, money, lineTotal, total } from './documents.js'

const key = type => PDFName.of(type === 'facture' ? 'FactureJSON' : 'DevisJSON')
const prefix = type => '[' + type.toUpperCase() + '_JSON]'

export async function readDocument(bytes, type, title) {
  const pdf = await PDFDocument.load(bytes)
  // Les anciens fichiers utilisent un PDFName, les nouveaux une chaîne Unicode.
  const text = pdf.catalog.lookup(key(type))?.decodeText()
  if (!text?.startsWith(prefix(type))) throw new Error('Données du document manquantes')
  const data = JSON.parse(text.slice(prefix(type).length))
  const number = data.number || title.match(/(?:FAC|DEV)-.+$/)?.[0] || data.numero
  return {...data, type, number}
}

const ink = '#192337', blue = '#315ded', muted = '#626d80'
export const width = 595, height = 842
const fontNames = [StandardFonts.Helvetica, StandardFonts.HelveticaBold]
export async function measureFonts() {
  const pdf = await PDFDocument.create()
  return fontNames.map(name => pdf.embedStandardFont(name))
}

// Coordonnées en points depuis le haut de la feuille, communes au SVG et au PDF.
export function layout(doc, fonts) {
  const pages = [[]]
  let page = pages[0]
  let y = 0
  const pro = doc.artisan
  const quote = doc.type === 'devis'
  const supported = new Set(fonts[0].getCharacterSet())
  function clean(value) {
    return Array.from(String(value ?? '').replace(/\s/g,' '), c =>
      supported.has(c.codePointAt(0)) ? c : '?').join('')
  }
  function text(value, x, top, size=12, bold=false, color=ink, right=false, max=510) {
    const str = clean(value)
    const length = fonts[+bold].widthOfTextAtSize(str, size)
    if (length > max) size *= max / length
    if (right) x -= Math.min(max, length)
    page.push({kind:'text', str, x, y:top, size, bold, color})
  }
  function rect(x, top, w, h, color) {
    page.push({kind:'rect', x, y:top, w, h, color})
  }
  function wrap(value, max, bold=false) {
    const lines = []
    let line = ''
    const fits = s => fonts[+bold].widthOfTextAtSize(s, 12) <= max
    for (const word of clean(value).split(/\s+/)) {
      if (line && !fits(line+' '+word)) {
        lines.push(line)
        line = ''
      }
      if (line) line += ' '
      for (const char of word) {
        if (!fits(line+char)) {
          lines.push(line)
          line = ''
        }
        line += char
      }
    }
    if (line) lines.push(line)
    return lines
  }

  page.push({kind:'path', d:'M0 37 L15 2 L22 2 L7 37 Z M11 37 L26 2 L29 2 L42 37 L34 37 L27 16 L18 37 Z M22 37 L27 25 L31 37 Z', x:42, y:45, color:blue})
  text(pro.nom, 94, 72, 21, true, ink, false, 266)
  text(quote ? 'DEVIS' : 'FACTURE', 553, 69, 28, true, blue, true)
  text(doc.number, 553, 92, 14, false, ink, true, 185)
  rect(42, 136, 511, 1, '#e1e5ed')

  function party(label, values, x, max) {
    text(label, x, 166, 10, true, muted)
    let top = 190
    values.forEach((value,i) => {
      for (const line of wrap(value, max, i===0)) {
        text(line, x, top, 12, i===0)
        top += 18
      }
    })
    return top
  }
  const sender = party('ÉMETTEUR', [
    pro.status || pro.nom, pro.adresse, pro.code_postal, pro.telephone, pro.email,
    pro.siren && 'SIREN '+pro.siren
  ], 42, 278)
  const recipient = party(quote ? 'DESTINATAIRE' : 'FACTURÉ À',
    [doc.client.nom || 'Client', doc.client.adresse, doc.client.cp], 347, 206)
  y = Math.max(sender, recipient)+24
  text('Date d’émission', 42, y)
  text(date(doc.date), 139, y, 12, true)
  if (quote) text('Valable 3 mois', 553, y, 12, true, ink, true)
  y += 28

  const columns = [['Désignation',54]]
  if (doc.sections.some(hasUnitRows)) columns.push(['Qté',326], ['Prix unitaire',434])
  columns.push(['Total',541])
  function tableHeader() {
    rect(42, y, 511, 37, blue)
    for (const [label, x] of columns) {
      text(label, x, y+23, 12, true, '#ffffff', x!==54)
    }
    y += 37
  }
  function ensureSpace(space, table=true) {
    if (y+space <= 761) return
    page = []
    pages.push(page)
    text(doc.number, 42, 55, 14, true, blue)
    text(doc.client.nom, 553, 55, 12, true, ink, true, 285)
    y = 80
    if (table) tableHeader()
  }
  ensureSpace(112, false)
  tableHeader()
  for (const section of doc.sections) {
    for (const line of wrap(section.titre, 484, true)) {
      ensureSpace(74)
      text(line, 54, y+23, 12, true)
      y += 29
    }
    for (const row of section.lignes) {
      const forfait = row.type === 'forfait'
      const lines = wrap(row.label, forfait ? 270 : 212)
      if (!lines.length) lines.push('—')
      ensureSpace(Math.min(42+(lines.length-1)*17, 635))
      if (forfait) {
        if (quote) text('Forfait', 348, y+26, 11, true, blue)
        if (row.montant != null && row.montant !== '') {
          text(money(lineTotal(row)), 541, y+26, 12, true, ink, true, 100)
        }
      } else if (row.quantite && row.pu != null && row.pu !== '') {
        text(String(row.quantite).replace('.',','), 326, y+26, 12, false, ink, true, 48)
        text(money(row.pu), 434, y+26, 12, false, ink, true, 98)
        text(money(lineTotal(row)), 541, y+26, 12, true, ink, true, 100)
      }
      for (const line of lines) {
        ensureSpace(42)
        text(line, 54, y+26)
        y += 17
      }
      y += 25
      rect(42, y, 511, 1, '#e1e5ed')
    }
  }
  ensureSpace(quote ? 244 : 85, false)
  y += 28
  rect(298, y, 255, 51, '#edf2ff')
  text(quote ? 'Total du devis' : 'Net à payer', 310, y+31, 14, true, blue)
  text(money(total(doc)), 541, y+32, 18, true, blue, true, 120)
  if (quote) {
    text('Le montant peut être révisé en fonction du temps réel passé sur le chantier', 42, y+81)
    text('et de l’ajustement des fournitures et/ou des prix.', 42, y+98)
    text('Le client', 42, y+128, 12, true)
    text(pro.nom, 347, y+128, 12, true, ink, false, 206)
    text('Mention manuscrite et datée', 42, y+147, 10)
    text('« Devis reçu avant l’exécution des travaux. Bon pour travaux. »', 42, y+163, 10)
  }
  text('Merci pour votre confiance.', 42, 784, 13, true)
  text('TVA non applicable, article 293 B du Code général des impôts', 42, 805, 10, false, muted)
  for (let i=0; i<24; i++) {
    const x = 373 + i*4, peak = 773 + i*2
    page.push({kind:'path', x:0, y:0, color:'#819cff', stroke:true,
      d:`M${x} 842 V${peak+54} L${x+95} ${peak} L595 ${peak+(500-x)*54/95}`})
  }
  if (pages.length>1) pages.forEach((p,i) => {
    page = p
    text((i+1)+' / '+pages.length, 298, 827, 10, false, muted)
  })
  return pages
}

export async function exportPdf(doc, pages) {
  const pdf = await PDFDocument.create()
  const fonts = fontNames.map(name => pdf.embedStandardFont(name))
  for (const items of pages) {
    const page = pdf.addPage([width, height])
    for (const item of items) {
      const {x, kind} = item
      const y = height-item.y
      const color = rgb(...item.color.slice(1).match(/../g).map(c => parseInt(c,16)/255))
      if (kind === 'text') page.drawText(item.str, {x,y,color,size:item.size,font:fonts[+item.bold]})
      if (kind === 'rect') page.drawRectangle({x,y:y-item.h,color,width:item.w,height:item.h})
      if (kind === 'path') page.drawSvgPath(item.d, item.stroke
        ? {x,y,borderColor:color,borderWidth:.8} : {x,y,color})
    }
  }
  const data = {...doc, numero:doc.number.split('-').pop()}
  pdf.catalog.set(key(doc.type), PDFHexString.fromText(prefix(doc.type)+JSON.stringify(data)))
  return new Blob([await pdf.save()], {type:'application/pdf'})
}
