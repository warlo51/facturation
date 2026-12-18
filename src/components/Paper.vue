<script setup>
import {width, height} from '../pdf'
defineProps({pages:Array, zoom:{type:Number, default:100}})
</script>
<template>
  <div class="sheet" v-for="(page,index) in pages" :key="index" :style="{width:zoom+'%'}">
    <svg :viewBox="'0 0 '+width+' '+height" font-family="Helvetica, Arial, sans-serif" :aria-label="'Page '+(index+1)">
      <template v-for="(item,i) in page" :key="i">
        <text v-if="item.kind==='text'" :x="item.x" :y="item.y" :font-size="item.size"
          :font-weight="item.bold ? 700 : 400" :fill="item.color">{{item.str}}</text>
        <rect v-else-if="item.kind==='rect'" :x="item.x" :y="item.y" :width="item.w" :height="item.h" :fill="item.color"/>
        <path v-else :d="item.d" :transform="'translate('+item.x+' '+item.y+')'"
          :fill="item.stroke ? 'none' : item.color" :stroke="item.stroke ? item.color : 'none'" stroke-width=".8"/>
      </template>
    </svg>
  </div>
</template>
