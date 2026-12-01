<template>
  <div class="min-h-screen">
    <AppHeader
      show-settings
      show-sign-out
    />

    <main class="mx-auto max-w-3xl px-4 py-5">
      <!-- Type a task and press Add or Enter (SC2) -->
      <form
        class="flex gap-2 sm:gap-3"
        novalidate
        @submit.prevent="handleAdd"
      >
        <label
          for="new-task"
          class="sr-only"
        >New task</label>
        <input
          id="new-task"
          v-model="newTask"
          type="text"
          placeholder="Type a task..."
          maxlength="200"
          autocomplete="off"
          :aria-invalid="Boolean(addError)"
          aria-describedby="add-error"
          class="min-w-0 flex-1"
          :class="[INPUT, addError ? 'border-danger' : 'border-line']"
          @input="addError = ''"
        >
        <button
          type="submit"
          :class="MAIN_BUTTON"
        >
          Add
        </button>
      </form>
      <p
        v-if="addError"
        id="add-error"
        role="alert"
        class="mt-1 text-sm text-danger"
      >
        {{ addError }}
      </p>

      <!-- Switch views (SC8) -->
      <div
        class="mt-5 flex gap-8 sm:gap-10"
        role="tablist"
      >
        <button
          v-for="tab in TABS"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="view === tab.id"
          class="pb-0.5"
          :class="view === tab.id ? 'font-bold underline underline-offset-4' : 'text-faint hover:text-ink'"
          @click="showView(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <p
        v-if="listError"
        role="alert"
        class="mt-5 text-danger"
      >
        {{ listError }}
      </p>

      <p
        v-if="!loaded"
        class="mt-6 text-muted"
      >
        Loading tasks...
      </p>

      <template v-else-if="view === 'week'">
        <WeekView
          class="mt-5"
          :queue="queue"
        />
      </template>

      <template v-else>
        <!-- Pick a subject or task type (SC8) -->
        <div
          v-if="view === 'filter'"
          class="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-4"
        >
          <label class="flex items-center gap-2">
            <span class="w-16 sm:w-auto">Subject:</span>
            <select
              v-model="filterSubject"
              class="flex-1 sm:w-48 sm:flex-none"
              :class="SELECT"
            >
              <option value="All">All</option>
              <option
                v-for="subject in subjectOptions"
                :key="subject"
                :value="subject"
              >
                {{ subject }}
              </option>
            </select>
          </label>
          <label class="flex items-center gap-2">
            <span class="w-16 sm:w-auto">Type:</span>
            <select
              v-model="filterType"
              class="flex-1 sm:w-40 sm:flex-none"
              :class="SELECT"
            >
              <option value="All">All</option>
              <option
                v-for="type in TYPE_OPTIONS"
                :key="type"
                :value="type"
              >
                {{ type }}
              </option>
            </select>
          </label>
        </div>

        <ul
          v-if="shown.length"
          class="mt-5 space-y-3"
        >
          <TaskItem
            v-for="task in shown"
            :key="task.id"
            :task="task"
          />
        </ul>
        <p
          v-else-if="view === 'filter'"
          class="mt-6 text-muted"
        >
          No tasks match these filters.
        </p>
        <p
          v-else
          class="mt-6 text-muted"
        >
          No tasks yet, {{ firstName }}. Try typing "math hw due friday" above.
        </p>
      </template>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import TaskItem from '../components/TaskItem.vue'
import WeekView from '../components/WeekView.vue'
import { TYPES } from '../logic/parser.js'
import { updateQueue } from '../logic/priority.js'
import { syncNotifications } from '../notifications'
import { describeError, isSignedIn, session } from '../session'
import { INPUT, MAIN_BUTTON, SELECT } from '../styles'
import { addTask, watchTasks } from '../tasks'

const TABS = [
  { id: 'priority', label: 'Priority' },
  { id: 'week', label: 'Week' },
  { id: 'filter', label: 'Filter' },
]
const TYPE_OPTIONS = [...new Set(Object.values(TYPES))]

const route = useRoute()
const router = useRouter()
const firstName = computed(() => session.profile?.displayName.split(' ')[0])

// The view is in the URL (?view=week), so reloading keeps it
const view = computed(() => (TABS.some((tab) => tab.id === route.query.view) ? route.query.view : 'priority'))

function showView(id) {
  router.replace({ query: id === 'priority' ? {} : { view: id } })
}

// Tasks from Firestore, kept up to date by watchTasks, then sorted into the priority queue
const tasks = ref([])
const loaded = ref(false)
const listError = ref('')
const now = ref(new Date())
const queue = computed(() => updateQueue(tasks.value, now.value))

let stopWatching = null

onMounted(() => {
  const uid = session.user.uid
  stopWatching = watchTasks(
    uid,
    (list) => {
      tasks.value = list
      now.value = new Date()
      loaded.value = true
      listError.value = ''
    },
    (err) => {
      // Signing out cuts off access, which isn't worth showing
      if (!isSignedIn()) return
      listError.value = describeError(err)
      loaded.value = true
    },
  )
  syncNotifications(uid).catch(() => {})
})

onUnmounted(() => stopWatching?.())

// Filter view: only the matching tasks show (SC8)
const filterSubject = ref('All')
const filterType = ref('All')

const subjectOptions = computed(() => {
  const subjects = new Set(queue.value.map((task) => task.subject))
  if (filterSubject.value !== 'All') subjects.add(filterSubject.value)
  return [...subjects].sort()
})

const shown = computed(() => {
  if (view.value !== 'filter') return queue.value
  return queue.value.filter((task) =>
    (filterSubject.value === 'All' || task.subject === filterSubject.value)
    && (filterType.value === 'All' || task.type === filterType.value))
})

const newTask = ref('')
const addError = ref('')

// Doesn't wait for the server: the new task shows up right away through watchTasks
function handleAdd() {
  const text = newTask.value.trim()
  if (!text) {
    addError.value = 'Type a task first'
    return
  }
  newTask.value = ''
  addTask(session.user.uid, text).catch((err) => {
    addError.value = describeError(err)
    newTask.value = text
  })
}
</script>
