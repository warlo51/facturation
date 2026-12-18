const euros = new Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR'})
export const money = n => euros.format(n)
export const date = value => value ? value.split('-').reverse().join('/') : '—'
export const lineTotal = row => row.type === 'forfait' ? Number(row.montant) : row.quantite * row.pu
export const hasUnitRows = section => section.lignes.some(row => row.type !== 'forfait')
export const total = doc => doc.sections.reduce((sum, section) =>
  section.lignes.reduce((subtotal, row) => subtotal + lineTotal(row), sum), 0)

export const newRow = () => ({label:'', quantite:1, pu:null})
export const newSection = () => ({titre:'', lignes:[newRow()]})

export function addForfait({lignes}) {
  const first = lignes[0]
  // Réutiliser la ligne initiale uniquement si elle est encore vierge.
  if (lignes.length === 1 && !first.label && first.quantite === 1 && first.pu == null) {
    lignes.pop()
  }
  lignes.push({type:'forfait', label:'', montant:null})
}

export function nextNumber(type, titles) {
  const max = titles.reduce((n, title) => Math.max(n, Number(title?.match(/-(\d+)$/)?.[1] || 0)), 0)
  return [type === 'facture' ? 'FAC' : 'DEV', new Date().getFullYear(), String(max+1).padStart(3,'0')].join('-')
}

export function newDocument(type, user, titles) {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return {
    type, number:nextNumber(type, titles), date:now.toISOString().slice(0,10),
    artisan:{
      status:user.statut, nom:user.name, adresse:user.adresse, code_postal:user.cp,
      telephone:user.phone, email:user.email, siren:user.siren
    },
    client:{nom:'', adresse:'', cp:''},
    sections:[newSection()]
  }
}
