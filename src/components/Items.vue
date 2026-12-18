<script setup>
import Icon from './Icon.vue'
import { addForfait, hasUnitRows, money, total, newRow, newSection, lineTotal } from '../documents'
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
      <div v-if="section.lignes.length" class="line labels">
        <span>Désignation</span>
        <template v-if="hasUnitRows(section)"><span>Qté</span><span>Prix unitaire</span></template>
        <span class="amount-heading">Total</span>
      </div>
      <div class="line" v-for="(r,j) in section.lignes" :key="j" :class="{forfait:r.type==='forfait'}">
        <input aria-label="Désignation" v-model="r.label" placeholder="Désignation">
        <template v-if="r.type==='forfait'">
          <span class="forfait-tag">Forfait</span>
          <label><input aria-label="Montant du forfait" type="number" step=".01" placeholder="0" v-model.number="r.montant"><span>€</span></label>
        </template>
        <template v-else>
          <input aria-label="Quantité" type="number" min="0" step="any" v-model.number="r.quantite">
          <label><input aria-label="Prix unitaire" type="number" step=".01" placeholder="0" v-model.number="r.pu"><span>€</span></label>
          <strong>{{money(lineTotal(r))}}</strong>
        </template>
        <button type="button" title="Supprimer la ligne" class="icon delete" @click="section.lignes.splice(j,1)"><Icon name="trash"/></button>
      </div>
      <div class="add">
        <button type="button" class="link" @click="section.lignes.push(newRow())"><Icon name="plus"/>Ajouter une ligne</button>
        <button type="button" class="link" @click="addForfait(section)"><Icon name="plus"/>Ajouter un forfait</button>
      </div>
    </section>
    <div class="between sum"><b>Total</b><strong>{{money(total(doc))}}</strong></div>
  </div>
</template>
