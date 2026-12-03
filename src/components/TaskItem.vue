<template>
  <li class="rounded-sm border border-card p-3">
    <!-- Edit form (SC9) -->
    <form
      v-if="mode === 'edit'"
      class="grid gap-3 sm:grid-cols-2"
      novalidate
      @submit.prevent="saveEdit"
    >
      <label class="block sm:col-span-2">
        <span class="text-sm text-muted">Task</span>
        <input
          v-model="draft.text"
          type="text"
          maxlength="200"
          class="mt-1 block w-full"
          :class="[INPUT, errors.text ? 'border-danger' : 'border-line']"
        >
        <span
          v-if="errors.text"
          class="mt-1 block text-sm text-danger"
        >{{ errors.text }}</span>
      </label>
      <label class="block">
        <span class="text-sm text-muted">Subject</span>
        <select
          v-model="draft.subject"
          class="mt-1 block w-full"
          :class="SELECT"
        >
          <option
            v-for="subject in subjectOptions"
            :key="subject"
            :value="subject"
          >
            {{ subject }}
          </option>
        </select>
      </label>
      <label class="block">
        <span class="text-sm text-muted">Type</span>
        <select
          v-model="draft.type"
          class="mt-1 block w-full"
          :class="SELECT"
        >
          <option
            v-for="type in TYPE_OPTIONS"
            :key="type"
            :value="type"
          >
            {{ type }}
          </option>
        </select>
      </label>
      <label class="block">
        <span class="text-sm text-muted">Due date</span>
        <input
          v-model="draft.due"
          type="date"
          class="mt-1 block h-10.5 w-full border-line"
          :class="INPUT"
        >
      </label>
      <label class="block">
        <span class="text-sm text-muted">Time (minutes)</span>
        <input
          v-model="draft.estimate"
          type="number"
          min="1"
          max="600"
          step="1"
          class="mt-1 block w-full"
          :class="[INPUT, errors.estimate ? 'border-danger' : 'border-line']"
        >
        <span
          v-if="errors.estimate"
          class="mt-1 block text-sm text-danger"
        >{{ errors.estimate }}</span>
      </label>
      <div class="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          :class="MAIN_BUTTON"
          :disabled="busy"
        >
          Save
        </button>
        <button
          type="button"
          :class="BUTTON"
          @click="mode = 'view'"
        >
          Cancel
        </button>
      </div>
    </form>

    <div
      v-else
      class="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <!-- Priority dot, title and due date (SC6) -->
      <div class="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <span
          class="size-6 shrink-0 rounded-full"
          :class="DOT_COLORS[task.color]"
          :title="`Priority score: ${task.score}`"
        >
          <span class="sr-only">{{ PRIORITY_LABELS[task.color] }}:</span>
        </span>
        <div class="min-w-0">
          <p class="font-bold break-words sm:font-normal">
            {{ title }}<span class="hidden sm:inline"> - {{ due }}</span>
          </p>
          <!-- What was typed, Other tasks already use it as the title -->
          <p
            v-if="task.subject !== 'Other'"
            class="text-sm text-muted break-words"
          >
            {{ task.text }}
          </p>
          <p class="text-sm text-muted sm:hidden">
            {{ due }}
          </p>
        </div>
      </div>

      <!-- Delete confirm -->
      <div
        v-if="mode === 'confirm-delete'"
        class="flex items-center gap-1.5"
      >
        <span class="mr-1 text-sm">Delete this task?</span>
        <button
          type="button"
          class="flex-1 sm:flex-none"
          :class="BUTTON"
          :disabled="busy"
          @click="remove"
        >
          Delete
        </button>
        <button
          type="button"
          class="flex-1 sm:flex-none"
          :class="BUTTON"
          @click="mode = 'view'"
        >
          Cancel
        </button>
      </div>

      <div
        v-else
        class="flex items-center gap-1.5"
      >
        <!-- Estimate, Done, Edit, Delete (SC4, SC9) -->
        <span
          v-if="estimated && !editingEstimate"
          class="text-sm text-muted"
        >Estimated</span>
        <form
          v-if="editingEstimate"
          class="flex-1 sm:mr-2 sm:flex-none"
          novalidate
          @submit.prevent="saveEstimate"
        >
          <label
            :for="`estimate-${task.id}`"
            class="sr-only"
          >Minutes</label>
          <input
            :id="`estimate-${task.id}`"
            ref="estimateInput"
            v-model="estimateDraft"
            type="number"
            min="1"
            max="600"
            step="1"
            class="w-full py-1 text-sm sm:w-20 sm:py-1.5 sm:text-base"
            :class="[INPUT, error ? 'border-danger' : 'border-line']"
            @keydown.esc="cancelEstimate"
            @blur="saveEstimate"
          >
        </form>
        <button
          v-else
          type="button"
          class="flex-1 sm:mr-2 sm:flex-none"
          :class="BUTTON"
          title="Change the time estimate"
          @click="startEstimate"
        >
          {{ task.estimateMin }} min
        </button>
        <button
          type="button"
          class="flex-1 sm:flex-none"
          :class="BUTTON"
          :disabled="busy"
          @click="markDone"
        >
          Done
        </button>
        <button
          type="button"
          class="flex-1 sm:flex-none"
          :class="BUTTON"
          @click="startEdit"
        >
          Edit
        </button>
        <button
          type="button"
          class="flex-1 sm:flex-none"
          :class="BUTTON"
          @click="mode = 'confirm-delete'"
        >
          Delete
        </button>
      </div>
    </div>

    <p
      v-if="error"
      role="alert"
      class="mt-2 text-sm text-danger"
    >
      {{ error }}
    </p>
  </li>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { formatDue, fromInputDate, toInputDate } from '../logic/dates.js'
import { ESTIMATE_ERROR, estimateTime, isValidEstimate } from '../logic/estimator.js'
import { taskTitle } from '../logic/format.js'
import { SUBJECTS, TYPES } from '../logic/parser.js'
import { describeError, session } from '../session'
import { BUTTON, DOT_COLORS, INPUT, MAIN_BUTTON, PRIORITY_LABELS, SELECT } from '../styles'
import { completeTask, deleteTask, editTask, setEstimate } from '../tasks'

// One task from the priority queue
const props = defineProps({
  task: { type: Object, required: true },
})

const TYPE_OPTIONS = [...new Set(Object.values(TYPES))]
const SUBJECT_LIST = [...new Set(Object.values(SUBJECTS))].sort()

const mode = ref('view') // 'view', 'edit' or 'confirm-delete'
const busy = ref(false)
const error = ref('')

const title = computed(() => taskTitle(props.task))
const due = computed(() => (props.task.dueDate ? formatDue(props.task.dueDate, new Date()) : 'No due date'))
const subjectOptions = computed(() => [...new Set([...SUBJECT_LIST, 'Other', props.task.subject])])
// still the estimator's time, not one the student changed
const estimated = computed(() => props.task.estimateMin === estimateTime(props.task.text, props.task.type))

// Runs a change and shows any error under the task
async function save(change) {
  if (!session.user) {
    error.value = describeError({ code: 'auth/not-signed-in' })
    return false
  }
  busy.value = true
  error.value = ''
  try {
    await change(session.user.uid)
    return true
  } catch (err) {
    error.value = describeError(err)
    return false
  } finally {
    busy.value = false
  }
}

const markDone = () => save((uid) => completeTask(uid, props.task.id))
const remove = () => save((uid) => deleteTask(uid, props.task.id))

// Change the time estimate (SC4)
const editingEstimate = ref(false)
const estimateDraft = ref('')
const estimateInput = ref(null)

async function startEstimate() {
  estimateDraft.value = props.task.estimateMin
  error.value = ''
  editingEstimate.value = true
  await nextTick()
  estimateInput.value?.select()
}

function cancelEstimate() {
  error.value = ''
  editingEstimate.value = false
}

function saveEstimate() {
  if (!editingEstimate.value) return
  const minutes = Number(estimateDraft.value)
  if (minutes === props.task.estimateMin) {
    cancelEstimate()
    return
  }
  if (!isValidEstimate(minutes)) {
    error.value = ESTIMATE_ERROR // keep the box open
    return
  }
  editingEstimate.value = false
  save((uid) => setEstimate(uid, props.task.id, minutes))
}

// Edit (SC9)
const draft = reactive({ text: '', subject: '', type: '', due: '', estimate: '' })
const errors = ref({})

function startEdit() {
  Object.assign(draft, {
    text: props.task.text,
    subject: props.task.subject,
    type: props.task.type,
    due: toInputDate(props.task.dueDate),
    estimate: props.task.estimateMin,
  })
  errors.value = {}
  error.value = ''
  mode.value = 'edit'
}

async function saveEdit() {
  const found = {}
  if (!draft.text.trim()) found.text = 'Type a task first'
  if (!isValidEstimate(Number(draft.estimate))) found.estimate = ESTIMATE_ERROR
  errors.value = found
  if (Object.keys(found).length > 0) return

  const saved = await save((uid) => editTask(uid, props.task, {
    text: draft.text.trim(),
    subject: draft.subject,
    type: draft.type,
    dueDate: fromInputDate(draft.due),
    estimateMin: Number(draft.estimate),
  }))
  if (saved) mode.value = 'view'
}
</script>
