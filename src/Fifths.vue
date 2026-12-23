<script setup>
import { ref } from "vue";
import { keys, majorScale } from "./theory";
const active = ref(0);
const colors = [
  "#ff9a74",
  "#ffb579",
  "#f4cd77",
  "#dfdb7d",
  "#b6d68b",
  "#8cd3ab",
  "#79cfc8",
  "#85c6eb",
  "#a3b4ef",
  "#bda7eb",
  "#e6a7d3",
  "#f69da9",
];
const point = (r, angle) => [
  r * Math.sin((angle * Math.PI) / 180),
  -r * Math.cos((angle * Math.PI) / 180),
];
function sector(r, R) {
  return (
    "M" +
    point(R, -15) +
    " A" +
    R +
    " " +
    R +
    " 0 0 1 " +
    point(R, 15) +
    " L" +
    point(r, 15) +
    " A" +
    r +
    " " +
    r +
    " 0 0 0 " +
    point(r, -15) +
    "Z"
  );
}
</script>
<template>
  <aside class="card">
    <h2>五度圈 <small>外圈大调 · 内圈小调</small></h2>
    <svg viewBox="-156 -156 312 312" class="wheel" aria-label="五度圈">
      <g
        v-for="(key, i) in keys"
        :key="key"
        :transform="'rotate(' + i * 30 + ')'"
        role="button"
        tabindex="0"
        :aria-label="key + ' 大调'"
        :aria-pressed="active === i"
        @click="active = i"
        @keydown.enter="active = i"
        @keydown.space.prevent="active = i"
      >
        <path :d="sector(99, 150)" :fill="colors[i]" />
        <path :d="sector(56, 99)" :fill="colors[i]" opacity=".42" />
        <path
          v-if="active === i"
          :d="sector(152, 156)"
          fill="#242522"
          style="stroke: none"
        />
        <text :transform="'translate(0 -124) rotate(' + -i * 30 + ')'">
          {{ key }}
        </text>
        <text
          :transform="'translate(0 -78) rotate(' + -i * 30 + ')'"
          font-size="14"
        >
          {{ majorScale(i)[5] }}m
        </text>
      </g>
      <text y="-8" font-size="23">{{ keys[active] }}</text>
      <text y="16" font-size="13" fill="#777">
        {{
          active ? (active < 6 ? active + " ♯" : 12 - active + " ♭") : "无升降"
        }}
      </text>
    </svg>
    <div class="keyline">
      <strong>{{ keys[active] }} 大调</strong
      ><span v-for="note in majorScale(active)" :key="note">{{ note }}</span>
    </div>
  </aside>
</template>
<style scoped>
h2 small {
  margin-left: auto;
  color: #76756f;
  font-weight: 400;
  font-size: 12px;
}
.wheel {
  display: block;
  width: 100%;
  max-width: 340px;
  margin: 15px auto 18px;
  overflow: visible;
  font: bold 19px Arial;
  text-anchor: middle;
  dominant-baseline: central;
}
g {
  cursor: pointer;
}
g:hover {
  filter: brightness(0.94);
}
path {
  stroke: white;
  stroke-width: 2;
}
.keyline {
  background: #f7f6f2;
  border-radius: 9px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 12px;
  font-weight: 600;
}
strong {
  font-size: 13px;
  border-right: 1px solid #d9d7cf;
  padding-right: 10px;
}
</style>
