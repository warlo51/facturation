<script setup>
import { computed, onMounted, ref } from 'vue'
import Icon from '../components/Icon.vue'
import { date, money } from '../documents'
import { getHistory, deleteDocument } from '../repository'

const props = defineProps({user:Object})
const entries = ref([])
const filter = ref('')
const query = ref('')
const loading = ref(false)
const error = ref('')
const deleting = ref('')
const results = computed(() => entries.value.filter(entry =>
  (!filter.value || entry._type===filter.value) &&
  (entry.title+' '+entry.client).toLowerCase().includes(query.value.toLowerCase().trim())
))
async function load() {
  loading.value = true
  error.value = ''
  try {
    entries.value = await getHistory(props.user)
  } catch {
    error.value = 'Impossible de charger l’historique.'
  } finally {
    loading.value = false
  }
}

async function remove(entry) {
  if (!window.confirm('Supprimer définitivement '+entry.title+' de l’historique ?')) return
  deleting.value = entry._id
  error.value = ''
  try {
    await deleteDocument(entry._id)
    entries.value = entries.value.filter(item => item._id !== entry._id)
  } catch {
    error.value = 'Impossible de supprimer ce document.'
  } finally {
    deleting.value = ''
  }
}
onMounted(load)
</script>
<template>
  <div class="between heading"><h1>Historique</h1></div>
  <div class="card archive">
    <div class="between">
      <label><Icon name="search"/><input type="search" v-model="query" placeholder="Client ou numéro" aria-label="Rechercher"></label>
      <select v-model="filter" aria-label="Type de document">
        <option value="">Tous les documents</option>
        <option value="facture">Factures</option>
        <option value="devis">Devis</option>
      </select>
    </div>
    <div v-if="error" role="alert" class="message">{{error}} <button class="link" @click="load">Actualiser</button></div>
    <p v-if="loading" role="status">Chargement de l’historique…</p>
    <p v-else-if="!error && !results.length">Aucun document trouvé.</p>
    <div class="entry" v-for="entry in results" :key="entry._id">
      <RouterLink class="details" :to="{path:'/'+entry._type,query:{id:entry._id}}" title="Modifier">
        <i><Icon :name="entry._type"/></i>
        <b>{{entry.title}}</b><span>{{entry.client}}</span><span>{{date(entry.date)}}</span>
        <strong>{{entry.total != null ? money(entry.total) : '—'}}</strong><Icon name="edit"/>
      </RouterLink>
      <a v-if="entry.url" class="icon" :href="entry.url" target="_blank" rel="noopener" title="Voir le PDF"><Icon name="eye"/></a>
      <button class="icon delete" title="Supprimer" :disabled="!!deleting" @click="remove(entry)"><Icon name="trash"/></button>
    </div>
  </div>
</template>
