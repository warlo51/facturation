<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router'
import { saveAs } from 'file-saver'
import Icon from '../components/Icon.vue'
import Fields from '../components/Fields.vue'
import Items from '../components/Items.vue'
import Paper from '../components/Paper.vue'
import { layout, exportPdf, measureFonts } from '../pdf'
import { loadDocument, saveDocument } from '../repository'

const props = defineProps({user:Object, type:String})
const route = useRoute()
const router = useRouter()
const viewer = ref()
const editor = ref()
const zoom = ref(100)
const doc = ref(null)
const recordId = ref()
const initial = ref('')
const error = ref('')
const busy = ref(false)
const message = ref('')
const dirty = computed(() => doc.value && JSON.stringify(doc.value) !== initial.value)
const heading = computed(() => props.type==='facture'
  ? (recordId.value ? 'Modifier la facture' : 'Nouvelle facture')
  : (recordId.value ? 'Modifier le devis' : 'Nouveau devis'))
let fonts, timer
const pages = computed(() => doc.value ? layout(doc.value, fonts) : [])

async function load() {
  const id = route.query.id
  error.value = ''
  message.value = ''
  doc.value = null
  recordId.value = id
  try {
    fonts ??= await measureFonts()
    const result = await loadDocument(props.type, props.user, id)
    if (id !== route.query.id) return
    initial.value = JSON.stringify(result)
    doc.value = result
  } catch {
    if (id === route.query.id) error.value = 'Impossible de charger le document.'
  }
}

async function save(download) {
  if (busy.value || !editor.value.reportValidity()) return
  busy.value = true
  error.value = ''
  message.value = ''
  let downloaded = false
  try {
    const blob = await exportPdf(doc.value, pages.value)
    if (download) {
      saveAs(blob, doc.value.number+'.pdf')
      downloaded = true
    }
    if (!recordId.value || dirty.value) {
      const result = await saveDocument(doc.value, props.user, blob, recordId.value)
      initial.value = JSON.stringify(doc.value)
      recordId.value = result._id
      await router.replace({query:{id:result._id}})
    }
    message.value = download ? 'PDF exporté et enregistré dans l’historique.' : 'Document enregistré dans l’historique.'
    clearTimeout(timer)
    timer = setTimeout(() => message.value='', 3000)
  } catch {
    error.value = downloaded ? 'PDF téléchargé. L’enregistrement dans l’historique a échoué.'
      : 'Impossible d’enregistrer le document. Vérifie ta connexion et réessaie.'
  } finally {
    busy.value = false
  }
}

function canLeave() {
  return !busy.value && (!dirty.value || window.confirm('Quitter sans enregistrer les modifications ?'))
}
function beforeUnload(event) {
  if (dirty.value || busy.value) event.preventDefault()
}
onBeforeRouteLeave(canLeave)
onBeforeRouteUpdate(to => {
  if (to.path===route.path && to.query.id===recordId.value) return true
  return canLeave()
})
watch(() => route.query.id, id => {
  if (route.path==='/'+props.type && id!==recordId.value) load()
})
onMounted(() => {
  window.addEventListener('beforeunload',beforeUnload)
  load()
})
onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('beforeunload',beforeUnload)
})
</script>
<template>
  <div class="between heading">
    <div>
      <h1>{{heading}}</h1>
      <span v-if="doc" class="badge" :class="{saved:recordId && !dirty}">
        {{recordId ? (dirty ? 'Modifié' : 'Enregistré') : 'Brouillon'}}
      </span>
    </div>
    <div class="actions" v-if="doc">
      <button class="outline" :disabled="busy" @click="save(false)"><Icon name="save"/>Enregistrer</button>
      <button class="outline preview" @click="viewer.showModal()"><Icon name="eye"/>Aperçu</button>
      <button class="primary" :disabled="busy" @click="save(true)"><Icon name="download"/>Exporter en PDF</button>
    </div>
  </div>
  <div v-if="error" role="alert" class="message">
    {{error}} <button class="link" v-if="!doc" @click="load">Réessayer</button>
  </div>
  <p v-else-if="!doc" role="status">Chargement du document…</p>
  <div class="studio" v-if="doc">
    <form ref="editor" @submit.prevent>
      <fieldset :disabled="busy">
        <section class="card">
          <h2><i><Icon name="devis"/></i>Informations générales</h2>
          <Fields :doc="doc"/>
        </section>
        <Items class="card" :doc="doc"/>
      </fieldset>
    </form>
    <div class="canvas">
      <div class="between tools">
        <b><Icon name="eye"/>Aperçu</b>
        <div class="controls">
          <button title="Réduire" class="icon" :disabled="zoom<=60" @click="zoom-=10"><Icon name="minus"/></button>
          <button title="Taille initiale" @click="zoom=100">{{ zoom }} %</button>
          <button title="Agrandir" class="icon" :disabled="zoom>=150" @click="zoom+=10"><Icon name="plus"/></button>
          <button title="Plein écran" class="icon expand" @click="viewer.showModal()"><Icon name="expand"/></button>
        </div>
      </div>
      <div class="scroll"><Paper :pages="pages" :zoom="zoom"/></div>
    </div>
  </div>
  <dialog ref="viewer" @click.self="viewer.close()" aria-label="Aperçu du document">
    <div class="between"><b>Aperçu</b><button class="icon" aria-label="Fermer" @click="viewer.close()"><Icon name="close"/></button></div>
    <Paper :pages="pages"/>
  </dialog>
  <div v-if="message || busy" class="toast" role="status">{{busy ? 'Enregistrement…' : message}}</div>
</template>
