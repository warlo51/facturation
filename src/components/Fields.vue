<script setup>
import {date} from '../documents'
import Icon from './Icon.vue'
defineProps({doc:Object})
</script>
<template>
  <div class="fields">
    <label>Numéro de {{doc.type}}<input v-model.trim="doc.number" required></label>
    <label>Date d’émission
      <span class="date" :data-date="date(doc.date)"><input v-model="doc.date" type="date" required lang="fr"><Icon name="calendar"/></span>
    </label>
    <label class="wide">Nom du client<input v-model="doc.client.nom" placeholder="Nom ou raison sociale"></label>
    <label>Adresse<input v-model="doc.client.adresse" placeholder="Rue et numéro"></label>
    <label>Code postal et ville<input v-model="doc.client.cp" placeholder="75001 Paris"></label>
  </div>
</template>
