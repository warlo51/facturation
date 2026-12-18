import test from 'node:test'
import assert from 'node:assert/strict'
import { PDFDocument, PDFName } from 'pdf-lib'
import { newDocument, nextNumber, total } from '../src/documents.js'
import { exportPdf, layout, measureFonts, readDocument } from '../src/pdf.js'

test('la numérotation commence à 001 et reprend après le plus grand numéro', () => {
  const year = new Date().getFullYear()
  assert.equal(nextNumber('devis', []), 'DEV-'+year+'-001')
  assert.equal(nextNumber('facture', ['Fact N° FAC-2025-009', null, 'FAC-2025-002']), 'FAC-'+year+'-010')
})

for (const type of ['facture','devis']) {
  test(type+' au format historique avec accents et année d’origine', async () => {
    const pdf = await PDFDocument.create()
    pdf.addPage()
    const old = {
      numero:'007', artisan:{nom:'André'}, date:'2024-12-01',
      client:{nom:'Léa Noël', adresse:'Rue du Château', cp:'59000 Lille'},
      sections:[{titre:'Pose', lignes:[{label:'Étagère', quantite:2, pu:150}]}]
    }
    const name = type==='facture' ? 'FactureJSON' : 'DevisJSON'
    const number = type==='facture' ? 'FAC-2024-007' : 'DEV-2024-007'
    pdf.catalog.set(PDFName.of(name),pdf.context.obj('['+type.toUpperCase()+'_JSON]'+JSON.stringify(old)))
    const doc = await readDocument(await pdf.save(),type,'N° '+number)
    assert.deepEqual(doc,{...old,type,number})
    assert.equal(total(doc),300)
  })

  test(type+' multipage avec données modifiables et total unique', async () => {
    const doc = newDocument(type, {name:'André'}, [])
    doc.client.nom = 'Œuvre d’art #42'
    doc.sections[0].lignes = Array.from({length:64},(_,i) => ({
      label:'Élément '+i+' '+ 'a'.repeat(90), quantite:2, pu:20.5
    }))
    const pages = layout(doc,await measureFonts())
    assert.ok(pages.length>1)
    const labels = pages.flat().map(item=>item.str)
    assert.equal(labels.filter(s=>s?.startsWith('Élément')).length,64)
    assert.equal(labels.filter(s=>s==='Net à payer' || s==='Total du devis').length,1)
    assert.equal(labels.includes('Valable 3 mois'),type==='devis')
    const blob = await exportPdf(doc,pages)
    const bytes = await blob.arrayBuffer()
    assert.equal((await PDFDocument.load(bytes)).getPageCount(),pages.length)
    const edited = await readDocument(bytes,type)
    assert.equal(edited.client.nom,doc.client.nom)
    assert.deepEqual(edited.sections,doc.sections)
    assert.equal(total(edited),2624)
  })
}
