<script setup>
import { ref, useId } from "vue";
import { CircleHelp } from "lucide-vue-next";
defineProps({ label: String });
const id = useId();
const open = ref(false);
const left = ref(0);
let dismissOnTap = false;
function show(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  left.value = Math.max(
    12 - rect.left,
    Math.min(-75, innerWidth - rect.left - 284),
  );
  open.value = true;
}
</script>
<template>
  <div class="help" @mouseleave="open = false" @keydown.esc="open = false">
    <button
      :aria-label="label + '提示'"
      :aria-describedby="id"
      @pointerdown="dismissOnTap = $event.pointerType === 'touch' && open"
      @mouseenter="show"
      @focus="show"
      @click="
        dismissOnTap ? (open = false) : show($event);
        dismissOnTap = false;
      "
      @blur="open = false"
    >
      <CircleHelp :size="17" />
    </button>
    <div v-show="open" :id="id" role="tooltip" :style="{ left: left + 'px' }">
      <slot />
    </div>
  </div>
</template>
<style scoped>
.help {
  position: relative;
  color: #85857e;
}
button {
  height: 26px;
  width: 26px;
}
[role="tooltip"] {
  position: absolute;
  top: 100%;
  width: min(272px, 90vw);
  z-index: 10;
  color: white;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.7;
  padding: 12px 15px;
  background: #2b2b28;
  border-radius: 10px;
  box-shadow: 0 6px 22px #0002;
}
</style>
