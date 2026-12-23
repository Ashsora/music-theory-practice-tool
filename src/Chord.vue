<script setup>
import { computed, ref, nextTick, watch } from "vue";
import { ChevronDown } from "lucide-vue-next";
const props = defineProps({
  root: String,
  options: Array,
  value: String,
  status: String,
});
const emit = defineEmits(["choose"]);
const input = ref(),
  list = ref(),
  open = ref(false),
  text = ref(props.value),
  active = ref(0);
const normalize = (s) =>
  s
    .toLowerCase()
    .replaceAll("♯", "#")
    .replaceAll("♭", "b")
    .replace(/[()\s]/g, "");
const matches = computed(() => {
  const term = normalize(text.value);
  const options = props.options.filter((s) => normalize(s).includes(term));
  const exact = options.find((s) => normalize(s) === term);
  return exact ? [exact, ...options.filter((s) => s !== exact)] : options;
});
function begin() {
  if (open.value) return;
  open.value = true;
  text.value = "";
  active.value = 0;
}
function close() {
  if (!open.value) return;
  open.value = false;
  text.value = props.value;
}
function choose(v) {
  if (!v) return;
  emit("choose", v);
  open.value = false;
  text.value = v;
  input.value.blur();
}
function move(n) {
  if (!open.value) {
    begin();
    return;
  }
  const len = matches.value.length;
  if (len) active.value = (active.value + n + len) % len;
}
watch([active, matches], async () => {
  await nextTick();
  const item = list.value?.children[active.value];
  if (!item) return;
  const box = list.value;
  if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop;
  else if (
    item.offsetTop + item.offsetHeight >
    box.scrollTop + box.clientHeight
  )
    box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight;
});
</script>
<template>
  <div class="combo" :class="!open && status" @focusout="close">
    <strong>{{ root }}</strong>
    <input
      ref="input"
      role="combobox"
      aria-label="和弦名"
      :aria-expanded="open"
      aria-controls="suffix-list"
      aria-autocomplete="list"
      :aria-activedescendant="
        open && matches.length ? 'suffix-' + active : undefined
      "
      autocomplete="off"
      spellcheck="false"
      v-model="text"
      :placeholder="open ? '输入关键词筛选' : '选择和弦名'"
      @focus="begin"
      @click="begin"
      @input="
        active = 0;
        open = true;
      "
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.esc="input.blur()"
      @keydown.enter.prevent="open ? choose(matches[active]) : begin()"
    />
    <button
      tabindex="-1"
      aria-label="展开和弦列表"
      @mousedown.prevent
      @click="open ? close() : (input.focus(), begin())"
    >
      <ChevronDown :size="18" />
    </button>
    <div
      v-if="open"
      ref="list"
      id="suffix-list"
      role="listbox"
      aria-label="和弦列表"
    >
      <div
        v-for="(s, i) in matches"
        :key="s"
        :id="'suffix-' + i"
        role="option"
        :aria-selected="i === active"
        @mousedown.prevent
        @click="choose(s)"
      >
        {{ root }}{{ s }}
      </div>
      <div v-if="!matches.length" class="empty">没有匹配的和弦</div>
    </div>
  </div>
</template>
<style scoped>
.combo {
  display: flex;
  align-items: center;
  position: relative;
  border: 1px solid #d8d8d2;
  padding-left: 14px;
  border-radius: 10px;
  width: min(300px, 100%);
  font: bold 21px Arial;
  background: #fbfbf9;
}
.combo:focus-within {
  border-color: #ed773b;
  box-shadow: 0 0 0 3px #fff0e6;
}
.combo.ok {
  border-color: #63b498;
  background: #effaf6;
}
.combo.wrong {
  border-color: #fa9584;
  background: #fff6f4;
}
input {
  width: 0;
  flex: 1;
  color: inherit;
  font: inherit;
  border: none;
  outline: none;
  background: none;
  padding: 0;
  margin: 0;
  height: 45px;
}
input::placeholder {
  font:
    14px "Microsoft YaHei",
    sans-serif;
  text-indent: 10px;
}
button {
  width: 40px;
  height: 44px;
}
[role="listbox"] {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  width: 100%;
  max-height: min(210px, 35vh);
  overflow: auto;
  border: 1px solid #deded6;
  border-radius: 12px;
  background: white;
  z-index: 5;
  box-shadow: 0 10px 25px #0002;
  padding: 5px;
  color: #242522;
}
[role="option"],
.empty {
  font-size: 16px;
  padding: 9px 12px;
  border-radius: 6px;
  cursor: pointer;
}
[aria-selected="true"] {
  background: #fff0e6;
  color: #ba4214;
}
[role="option"]:hover {
  background: #f5f2ed;
}
.empty {
  font-size: 14px;
  font-weight: 400;
  color: #74746f;
}
</style>
