import { client } from '../sanity.js'
import { newDocument, total } from './documents'
import { readDocument } from './pdf'

const db = client.withConfig({useCdn:false})

export async function getProfile() {
  const user = await db.fetch(
    '*[_type == "professionnel" && email == $email][0]{_id, statut, name, adresse, cp, phone, email, siren}',
    {email:'cmansuy51@gmail.com'}
  )
  if (!user) throw new Error('Profil introuvable')
  return user
}

export function getHistory(user) {
  return db.fetch(`*[_type in ["facture","devis"] && professionnel._ref == $owner]
    | order(date desc, _createdAt desc) {_id, _type, title, client, date, total, "url":fichier.asset->url}`,
    {owner:user._id})
}

export async function loadDocument(type, user, id) {
  const params = {type, owner:user._id}
  if (!id) {
    const titles = await db.fetch('*[_type == $type && professionnel._ref == $owner].title', params)
    return newDocument(type, user, titles)
  }
  const record = await db.fetch(
    '*[_type == $type && professionnel._ref == $owner && _id == $id][0]{title, "url":fichier.asset->url}',
    {...params, id}
  )
  if (!record?.url) throw new Error('Document introuvable')
  const response = await fetch(record.url)
  if (!response.ok) throw new Error('PDF inaccessible')
  return readDocument(await response.arrayBuffer(), type, record.title)
}

export async function saveDocument(doc, user, blob, id) {
  const file = await db.assets.upload('file', blob, {filename:doc.number+'.pdf'})
  const values = {
    title:(doc.type === 'facture' ? 'Fact' : 'Devis')+' N° '+doc.number,
    date:doc.date, client:doc.client.nom, total:Number(total(doc).toFixed(2)),
    fichier:{_type:'file', asset:{_type:'reference', _ref:file._id}},
    professionnel:{_type:'reference', _ref:user._id}
  }
  return id ? db.patch(id).set(values).commit() : db.create({_type:doc.type, ...values})
}

export const deleteDocument = id => db.delete(id)
