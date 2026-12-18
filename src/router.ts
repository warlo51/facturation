import { createRouter, createWebHistory } from 'vue-router'
import Editor from './views/Editor.vue'
import Historique from './views/Historique.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/facture', name: 'Facture', component: Editor, props: {type:'facture'} },
    { path: '/devis', name: 'Devis', component: Editor, props: {type:'devis'} },
    { path: '/historique', name: 'Historique', component: Historique },
    { path: '/', redirect: '/facture' }
  ]
})
