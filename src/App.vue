<script setup>
import { computed, ref, watch } from "vue";
import {
  AudioLines,
  SlidersHorizontal,
  ArrowRight,
  Play,
  Eye,
  CircleCheck,
  RotateCcw,
  X,
  Trophy,
  ChevronRight,
} from "lucide-vue-next";
import Fifths from "./Fifths.vue";
import {
  question,
  shuffle,
  intervals,
  suffixes,
  modes,
  roman,
  names,
} from "./theory";

const enabled = ref(modes.map((_, i) => i));
const settings = ref();
const showWheel = ref(true);
const count = ref(0),
  score = ref(0),
  revealed = ref(false),
  earned = ref(false);
const assisted = ref(false);
const q = ref(),
  options = ref({}),
  picks = ref({});
const sections = [
  ["音程关系", ["interval"]],
  ["主和弦", ["root", "suffix", "tones"]],
  ["调式音阶", ["scale"]],
];
const labels = {
  interval: "音程",
  root: "根音",
  suffix: "和弦名",
  tones: "组成音",
  scale: "音阶",
};
function next() {
  const candidates = enabled.value
    .flatMap((m) =>
      Array.from({ length: 72 }, (_, i) =>
        question(Math.floor(i / 6), m, (i % 6) + 1),
      ),
    )
    .filter(
      (x) =>
        !q.value ||
        x.root !== q.value.root ||
        x.high !== q.value.high ||
        x.mode !== q.value.mode,
    );
  const x = (q.value =
    candidates[Math.floor(Math.random() * candidates.length)]);
  options.value = {
    interval: shuffle(intervals),
    root: shuffle(x.notes),
    suffix: shuffle(suffixes),
    tones: shuffle(x.notes),
    scale: shuffle(x.notes),
  };
  count.value++;
  reset();
  earned.value = assisted.value = false;
  window.scrollTo(0, 0);
}
function reset() {
  picks.value = { interval: [], root: [], suffix: [], tones: [], scale: [] };
  revealed.value = false;
}
next();
const target = (k) => [q.value[k]].flat();
function status(k) {
  const chosen = picks.value[k];
  if (chosen.some((v) => !target(k).includes(v))) return "wrong";
  return chosen.length === target(k).length ? "ok" : "";
}
const done = computed(() =>
  Object.keys(labels).every((k) => status(k) === "ok"),
);
watch(done, (ok) => {
  if (ok && !earned.value && !assisted.value) {
    score.value++;
    earned.value = true;
  }
});
function pick(k, v) {
  const a = picks.value[k];
  picks.value[k] = a.includes(v)
    ? a.filter((n) => n !== v)
    : target(k).length === 1
      ? [v]
      : [...a, v];
}
function hint(k) {
  if (status(k) === "wrong") return "再试试";
  if (status(k) === "ok")
    return k === "interval"
      ? names[intervals.indexOf(q.value.interval)]
      : "正确";
  return target(k).length > 1
    ? "多选 · " + picks.value[k].length + " / " + target(k).length
    : "";
}
let audio;
async function play() {
  audio ||= new AudioContext();
  await audio.resume();
  const { pitch, distance } = q.value;
  [pitch, pitch + distance].forEach((n, i) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.62;
    osc.frequency.value = 261.6256 * 2 ** (n / 12);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 1.35);
  });
}
</script>
<template>
  <header>
    <nav>
      <b class="logo"><AudioLines :size="26" stroke-width="2.6" /></b>乐理练习室
      <span class="score"><Trophy :size="17" /> 独立完成 {{ score }} 题</span>
      <button
        class="settings"
        aria-label="练习设置"
        @click="settings.showModal()"
      >
        <SlidersHorizontal :size="16" />练习设置
      </button>
    </nav>
  </header>
  <main>
    <section class="hero">
      <svg
        class="waves"
        viewBox="0 0 530 180"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          v-for="i in 31"
          :key="i"
          :d="
            'M0 ' +
            (60 + i * 3) +
            ' C135 ' +
            (192 - i * 5) +
            ' 160 ' +
            (-105 + i * 10) +
            ' 295 ' +
            (89 + i * 4) +
            ' S465 ' +
            (235 - i * 9) +
            ' 545 ' +
            (30 + i * 3)
          "
          fill="none"
          stroke="#ff733d"
          stroke-width="1.3"
        />
      </svg>
      <div class="record">
        <div><AudioLines :size="40" stroke-width="2.5" /></div>
      </div>
      <div class="meta">
        第 {{ String(count).padStart(2, "0") }} 题 <span>从低音到高音</span>
      </div>
      <div class="prompt">
        {{ q.root }} <ArrowRight class="arrow" :size="42" :stroke-width="1.6" />
        {{ q.high }}
        <div class="mode">
          <b>{{ roman[q.mode] }}</b
          >{{ modes[q.mode] }}
        </div>
        <button
          class="listen"
          @click="play"
          title="播放两个音符"
          aria-label="播放两个音符"
        >
          <Play :size="16" fill="currentColor" />
        </button>
      </div>
    </section>
    <div class="tools">
      <span v-if="done" class="ok"><CircleCheck :size="17" />全部正确</span>
      <button v-else @click="reset"><RotateCcw :size="15" />重新作答</button>
      <button
        @click="showWheel = !showWheel"
        role="switch"
        :aria-checked="showWheel"
      >
        显示五度圈<i :class="{ on: showWheel }"></i>
      </button>
    </div>
    <div class="layout" :class="{ wide: !showWheel }">
      <article>
        <section
          class="card"
          v-for="([title, fields], i) in sections"
          :key="title"
        >
          <h2>
            <b>{{ i + 1 }}</b
            >{{ title }}
            <span
              v-if="
                i === 1 && status('root') === 'ok' && status('suffix') === 'ok'
              "
              class="ok"
              >{{ q.root }}{{ q.suffix }}</span
            >
            <small v-if="fields.length === 1" :class="status(fields[0])">{{
              hint(fields[0])
            }}</small>
          </h2>
          <div v-for="k in fields" :key="k" class="field">
            <div class="label" v-if="fields.length > 1">
              {{ labels[k] }}<small :class="status(k)">{{ hint(k) }}</small>
            </div>
            <div
              class="options"
              :class="k"
              role="group"
              :aria-label="labels[k]"
            >
              <button
                v-for="v in options[k]"
                :key="v"
                :aria-pressed="picks[k].includes(v)"
                :class="
                  picks[k].includes(v)
                    ? target(k).includes(v)
                      ? 'correct'
                      : 'incorrect'
                    : ''
                "
                @click="pick(k, v)"
              >
                {{ v }}
              </button>
            </div>
          </div>
        </section>
        <section v-if="revealed || done" class="card answer">
          <h2>{{ done ? "全部正确！" : "参考答案" }}</h2>
          <p>{{ q.interval }} · {{ names[intervals.indexOf(q.interval)] }}</p>
          <p>{{ q.root }}{{ q.suffix }}　{{ q.tones.join(" · ") }}</p>
          {{ q.root }} {{ modes[q.mode] }}　{{ q.scale.join(" · ") }}
        </section>
        <footer>
          <button
            @click="
              assisted = true;
              revealed = !revealed;
            "
            v-if="!done"
          >
            <Eye :size="17" />{{ revealed ? "收起答案" : "查看答案" }}
          </button>
          <button class="primary" @click="next">
            下一题 <ArrowRight :size="18" />
          </button>
        </footer>
      </article>
      <Fifths v-show="showWheel" />
    </div>
  </main>
  <dialog ref="settings" @click.self="settings.close()">
    <form method="dialog">
      <h2>
        练习设置<button aria-label="关闭"><X :size="20" /></button>
      </h2>
      <p>选择要练习的调式（至少一项）</p>
      <label v-for="(m, i) in modes" :key="m"
        ><input
          type="checkbox"
          v-model="enabled"
          :value="i"
          :disabled="enabled.length === 1 && enabled.includes(i)"
        />{{ roman[i] }}　{{ m }}</label
      >
      <p>
        罗马数字表示调式在母大调中的级数。以左侧音为主音，在一级三和弦上只加入题目给出的音。♯4
        和 ♭5 按音名区分。♯ 表示升，♭ 表示降，♮ 表示还原。独立音名省略
        ♮。查看答案后本题不计入独立完成数。
      </p>
      <button class="primary" @click="next">
        按所选调式换题 <ChevronRight :size="17" />
      </button>
    </form>
  </dialog>
</template>
