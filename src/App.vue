<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './components/Icon.vue'
import { getProfile } from './repository'
import './style.css'

const route = useRoute()
const user = ref(null)
const error = ref(false)
const profile = ref(false)
const initials = computed(() => user.value?.name?.trim().split(/\s+/).slice(0,2).map(s => s[0]).join('').toUpperCase())

async function loadProfile() {
  error.value = false
  try {
    user.value = await getProfile()
  } catch {
    error.value = true
  }
}
onMounted(loadProfile)
watch(() => route.fullPath, () => {
  profile.value = false
  document.title = (route.name || 'Factures et devis') + ' · Folio'
  window.scrollTo(0,0)
}, {immediate:true})
</script>
<template>
  <div class="folio" @click="profile=false" @keydown.esc="profile=false">
    <header class="top">
      <div class="wrap bar">
        <div class="brand"><img src="/folio.svg" alt="">Folio</div>
        <nav aria-label="Navigation principale">
          <RouterLink v-for="name in ['facture','devis','historique']" :key="name" :to="'/'+name">
            <Icon :name="name"/>{{name[0].toUpperCase()+name.slice(1)}}
          </RouterLink>
        </nav>
        <div class="account" v-if="user" @click.stop>
          <button @click="profile=!profile" :aria-expanded="profile" aria-label="Mon profil">
            <i>{{initials || '•'}}</i><span>{{user.name}}</span><Icon name="down"/>
          </button>
          <div class="popover card" v-if="profile">
            <b>{{user.name}}</b><p>{{user.adresse}}<br>{{user.cp}}</p>{{user.email}}
          </div>
        </div>
      </div>
    </header>
    <main class="wrap">
      <RouterView v-if="user" v-slot="{Component}">
        <component :is="Component" :key="route.path" :user="user"/>
      </RouterView>
      <div class="message" v-else-if="error" role="alert">
        Impossible de charger ton profil. <button class="link" @click="loadProfile">Réessayer</button>
      </div>
      <p class="message" role="status" v-else>Chargement du profil…</p>
    </main>
  </div>
</template>
