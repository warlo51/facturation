<script setup>
import Icon from './Icon.vue'
import { money, total, newRow, newSection, lineTotal } from '../documents'
defineProps({doc:Object})
</script>
<template>
  <div class="items">
    <div class="between">
      <h2><i><Icon name="list"/></i>Prestations</h2>
      <button type="button" class="link" @click="doc.sections.push(newSection())"><Icon name="plus"/>Ajouter une section</button>
    </div>
    <section v-for="(section,i) in doc.sections" :key="i">
      <div class="section-title">
        <input aria-label="Titre de la section" v-model="section.titre" placeholder="Titre de la section">
        <button type="button" title="Supprimer la section" class="icon delete" @click="doc.sections.splice(i,1)"><Icon name="trash"/></button>
      </div>
      <div class="line labels"><span>Désignation</span><span>Qté</span><span>Prix unitaire</span><span>Total</span></div>
      <div class="line" v-for="(r,j) in section.lignes" :key="j">
        <input aria-label="Désignation" v-model="r.label" placeholder="Désignation">
        <input aria-label="Quantité" type="number" min="0" step="any" v-model.number="r.quantite">
        <label><input aria-label="Prix unitaire" type="number" step=".01" placeholder="0" v-model.number="r.pu"><span>€</span></label>
        <strong>{{money(lineTotal(r))}}</strong>
        <button type="button" title="Supprimer la ligne" class="icon delete" @click="section.lignes.splice(j,1)"><Icon name="trash"/></button>
      </div>
      <button type="button" class="link add" @click="section.lignes.push(newRow())"><Icon name="plus"/>Ajouter une ligne</button>
    </section>
    <div class="between sum"><b>Total</b><strong>{{money(total(doc))}}</strong></div>
  </div>
</template>
