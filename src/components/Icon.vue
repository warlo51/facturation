<script setup>
defineProps({name: String})
const paths = {
  facture:'M5 21V3h14v18l-3.5-2-3.5 2-3.5-2z M9 8h6 M9 12h4',
  devis:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 12h8 M8 16h5',
  historique:'M3 11a9 9 0 1 1 2.5 7 M3 5v6h6 M12 7v5l3 2',
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  expand:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',
  save:'M5 3h12l4 4v12q0 2-2 2H5q-2 0-2-2V5q0-2 2-2z M8 3v6h8V3M8 21v-7h8v7',
  download:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M7 10l5 5 5-5M12 3v12',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM8 3v4m8-4v4M3 10h18',
  trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', close:'M5 5l14 14M19 5 5 19',
  left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',
  check:'M4 12l5 5L20 6', edit:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',
  layers:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l6 6'
}
</script>
<template>
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="paths[name]"/></svg>
</template>
