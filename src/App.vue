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
  House,
} from "lucide-vue-next";
import Chord from "./Chord.vue";
import Help from "./Help.vue";
import ModePicker from "./ModePicker.vue";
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
const draft = ref([]);
const answer = ref();
const tips = {
  interval:
    "从低音向上数。先按音名字母确定几度，再看升降号。比如 C 到 F♯ 是 ♯4，C 到 G♭ 是 ♭5。",
  suffix:
    "以左边的音为根音。先取调式的第 1、3、5 级，再看高音是否需要加入。输入 min、7 或 add 等关键词，选中完整和弦名。",
  tones:
    "选出和弦里的每个音，包括根音。高音如果已经是三和弦中的音，只选三个音就好。再次点击可取消。",
  scale:
    "从主音出发，选齐这个调式的七个音，顺序不限。罗马数字表示主音在母大调中的级数。",
};
function configure() {
  draft.value = [...enabled.value];
  settings.value.showModal();
}
function apply() {
  enabled.value = [...draft.value];
  settings.value.close();
}
function reveal() {
  assisted.value = true;
  answer.value.showModal();
}
const count = ref(0),
  score = ref(0),
  attempt = ref(0),
  earned = ref(false);
const assisted = ref(false);
const q = ref(),
  options = ref({}),
  picks = ref({});
const sections = [
  ["音程关系", ["interval"]],
  ["主和弦", ["suffix", "tones"]],
  ["调式音阶", ["scale"]],
];
const labels = {
  interval: "音程",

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
  picks.value = { interval: [], suffix: [], tones: [], scale: [] };
  attempt.value++;
}
const target = (k) => [q.value[k]].flat();
function status(k) {
  const chosen = picks.value[k];
  if (chosen.some((v) => !target(k).includes(v))) return "wrong";
  return chosen.length === target(k).length ? "ok" : "";
}
const done = computed(
  () => !!q.value && Object.keys(labels).every((k) => status(k) === "ok"),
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
      <span class="score" v-if="count"
        ><Trophy :size="17" /> 独立完成 {{ score }} 题</span
      >
    </nav>
  </header>
  <main :class="{ welcome: !q }">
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
      <template v-if="!q">
        <h1>调式练习</h1>
        <p>辨认音程，找出主和弦与调式音阶。</p>
      </template>
      <template v-else>
        <div class="meta">
          第 {{ String(count).padStart(2, "0") }} 题 <span>低音为主音</span>
        </div>
        <div class="prompt">
          {{ q.root }}
          <ArrowRight class="arrow" :size="42" :stroke-width="1.6" />
          {{ q.high }}
          <div class="mode">
            <b>{{ roman[q.mode] }}</b>{{ modes[q.mode] }}
          </div>
          <button
            class="listen"
            @click="play"
            title="试听"
            aria-label="播放两个音符"
          >
            <Play :size="16" fill="currentColor" />
          </button>
        </div>
      </template>
    </section>
    <section class="card start" v-if="!q">
      <ModePicker v-model="enabled" />
      <div class="launch">
        <span>可多选，每题从所选调式中随机出题。</span>
        <button class="primary" @click="next">
          {{ count ? "开始新题" : "开始练习" }}<ArrowRight :size="18" />
        </button>
      </div>
    </section>
    <template v-else>
      <div class="actions">
        <button aria-label="返回首页" title="返回首页" @click="q = null">
          <House :size="17" />
        </button>
        <button class="settings" @click="configure">
          <SlidersHorizontal :size="16" />练习设置
        </button>
        <button class="reset" @click="reset">
          <RotateCcw :size="16" />重新作答
        </button>
        <button class="reveal" @click="reveal">
          <CircleCheck v-if="done" :size="17" class="ok" /><Eye
            v-else
            :size="17"
          />{{ done ? "核对答案" : "查看答案" }}
        </button>
        <span v-if="done" class="ok"><CircleCheck :size="17" />全部正确</span>
        <button class="primary" @click="next">
          下一题 <ArrowRight :size="17" />
        </button>
      </div>
      <div class="layout">
        <article>
          <section
            class="card"
            v-for="([title, fields], i) in sections"
            :key="title"
          >
            <h2>
              <b>{{ i + 1 }}</b>{{ title }}
              <Help :label="title">{{ tips[fields[0]] }}</Help>
              <small aria-live="polite" :class="status(fields[0])">{{
                hint(fields[0]) || (i === 0 ? "单选" : "")
              }}</small>
            </h2>
            <div v-for="k in fields" :key="k" class="field">
              <template v-if="k === 'suffix'">
                <Chord
                  :key="attempt"
                  :options="options.suffix"
                  :root="q.root"
                  :value="picks.suffix[0] || ''"
                  :status="status(k)"
                  @choose="picks.suffix = [$event]"
                />
              </template>
              <template v-else>
                <div class="label" v-if="k === 'tones'">
                  和弦组成音<Help :label="labels[k]">{{ tips[k] }}</Help>
                  <small aria-live="polite" :class="status(k)">{{
                    hint(k)
                  }}</small>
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
              </template>
            </div>
          </section>
        </article>
        <Fifths />
      </div>
      <dialog ref="answer" @click.self="answer.close()" class="answer">
        <h2>
          {{ done ? "全部正确" : "参考答案"
          }}<button aria-label="关闭" @click="answer.close()">
            <X :size="20" />
          </button>
        </h2>
        <dl>
          <dt>音程</dt>
          <dd>{{ q.interval }} · {{ names[intervals.indexOf(q.interval)] }}</dd>
          <dt>主和弦</dt>
          <dd>{{ q.root }}{{ q.suffix }}　{{ q.tones.join(" · ") }}</dd>
          <dt>{{ q.root }} {{ modes[q.mode] }}</dt>
          <dd>{{ q.scale.join(" · ") }}</dd>
        </dl>
        <p v-if="!earned">看过答案的题目不计入独立完成数。</p>
        <button class="primary" @click="answer.close()">返回练习</button>
      </dialog>
    </template>
  </main>
  <dialog ref="settings" @click.self="settings.close()">
    <h2>
      练习设置<button aria-label="关闭" @click="settings.close()">
        <X :size="20" />
      </button>
    </h2>
    <ModePicker v-model="draft" />
    <p>从下一题起使用所选调式。</p>
    <button class="primary" @click="apply">保存设置</button>
  </dialog>
</template>
