<script setup>
import { modes, roman } from "./theory";
import { Check } from "lucide-vue-next";
const selected = defineModel();
const chinese = [
  "伊奥尼亚",
  "多利亚",
  "弗里几亚",
  "利底亚",
  "混合利底亚",
  "爱奥利亚",
  "洛克里亚",
];
function toggle(i) {
  if (!selected.value.includes(i)) selected.value = [...selected.value, i];
  else if (selected.value.length > 1)
    selected.value = selected.value.filter((n) => n !== i);
}
</script>
<template>
  <div class="range">
    <h2>
      练习调式 <small>已选 {{ selected.length }} 种</small>
      <button
        @click="selected = selected.length === 7 ? [0] : modes.map((_, i) => i)"
      >
        {{ selected.length === 7 ? "只练 Ionian" : "全选" }}
      </button>
    </h2>
    <div class="choices">
      <button
        v-for="(m, i) in modes"
        :key="m"
        :aria-pressed="selected.includes(i)"
        @click="toggle(i)"
        :disabled="selected.length === 1 && selected.includes(i)"
      >
        <b>{{ roman[i] }}</b><strong>{{ m }}</strong
        ><span>{{ chinese[i] }}</span
        ><Check v-if="selected.includes(i)" :size="15" stroke-width="3" />
      </button>
    </div>
  </div>
</template>
<style scoped>
h2 button {
  font-size: 14px;
  color: #bf4312;
  font-weight: 500;
}
.choices {
  margin: 20px 0 24px;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
}
.choices button {
  position: relative;
  align-items: start;
  flex-direction: column;
  gap: 4px;
  padding: 16px 12px;
  background: #fafaf8;
  border: 1px solid #ddddd6;
}
.choices button[aria-pressed="true"] {
  border-color: #ff9566;
  background: #fff6ee;
}
.choices button:hover {
  border-color: #e35321;
}
.choices button:disabled {
  cursor: default;
}
svg {
  position: absolute;
  right: 10px;
  top: 13px;
  color: #db501b;
}
b {
  font: bold 22px Georgia;
  color: #d84e16;
  margin-bottom: 7px;
}
span {
  font-size: 13px;
  color: #736f66;
}
dialog .choices {
  grid-template-columns: repeat(2, 1fr);
}
dialog .choices button {
  flex-direction: row;
  align-items: center;
  justify-content: start;
  padding: 10px 8px;
  gap: 6px;
}
dialog span {
  display: none;
}
dialog b {
  font-size: 16px;
  margin: 0;
  width: 24px;
}
@media (max-width: 1000px) {
  .choices {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 630px) {
  .choices {
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
  }
  .choices button,
  dialog .choices button {
    padding: 10px 6px;
    flex-direction: row;
    align-items: center;
    justify-content: start;
    font-size: 13px;
  }
  b,
  dialog b {
    font-size: 14px;
    margin: 0;
    width: 20px;
  }
  span,
  svg {
    display: none;
  }
  .choices button[aria-pressed="true"] {
    color: #ad3e14;
    background: #ffebdd;
  }
}
</style>
