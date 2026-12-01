<template>
  <div class="min-h-screen bg-white">
    <AppHeader>
      <!-- Dark mode (SC10) and Settings (SC7) aren't built yet -->
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Dark mode
      </button>
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Settings
      </button>
      <button
        type="button"
        :class="BUTTON"
        :disabled="signingOut"
        @click="handleSignOut"
      >
        Sign out
      </button>
    </AppHeader>

    <main class="mx-auto max-w-3xl px-4 py-5">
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
          class="min-w-0 flex-1 bg-white"
          :class="[INPUT, addError ? 'border-red-600' : 'border-black']"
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
        class="mt-1 text-sm text-red-600"
      >
        {{ addError }}
      </p>

      <!-- Switching views (SC8) isn't built yet -->
      <div
        class="mt-5 flex gap-10"
        role="tablist"
      >
        <button
          v-for="tab in TABS"
          :key="tab"
          type="button"
          role="tab"
          :aria-selected="tab === 'Priority'"
          :disabled="tab !== 'Priority'"
          class="disabled:cursor-not-allowed"
          :class="tab === 'Priority' ? 'font-bold underline underline-offset-4' : 'text-gray-500'"
        >
          {{ tab }}
        </button>
      </div>

      <p
        v-if="listError"
        role="alert"
        class="mt-5 text-red-600"
      >
        {{ listError }}
      </p>

      <p
        v-if="!loaded"
        class="mt-6 text-gray-600"
      >
        Loading tasks...
      </p>
      <p
        v-else-if="queue.length === 0"
        class="mt-6 text-gray-600"
      >
        No tasks yet, {{ firstName }}. Try typing "math hw due friday" above.
      </p>
      <ul
        v-else
        class="mt-5 space-y-3"
      >
        <TaskItem
          v-for="task in queue"
          :key="task.id"
          :task="task"
          @done="handleDone(task)"
        />
      </ul>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import TaskItem from '../components/TaskItem.vue'
import { updateQueue } from '../logic/priority.js'
import { describeError, session, signOutUser } from '../session'
import { BUTTON, INPUT, MAIN_BUTTON } from '../styles'
import { addTask, completeTask, watchTasks } from '../tasks'

const TABS = ['Priority', 'Week', 'Filter']

const router = useRouter()
const firstName = computed(() => session.profile?.displayName.split(' ')[0])

// Tasks from Firestore, kept up to date by watchTasks, then sorted into the priority queue
const tasks = ref([])
const loaded = ref(false)
const listError = ref('')
const now = ref(new Date())
const queue = computed(() => updateQueue(tasks.value, now.value))

let stopWatching = null

onMounted(() => {
  stopWatching = watchTasks(
    session.user.uid,
    (list) => {
      tasks.value = list
      now.value = new Date()
      loaded.value = true
      listError.value = ''
    },
    (err) => {
      listError.value = describeError(err)
      loaded.value = true
    },
  )
})

onUnmounted(() => stopWatching?.())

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

function handleDone(task) {
  completeTask(session.user.uid, task.id).catch((err) => {
    listError.value = describeError(err)
  })
}

const signingOut = ref(false)

async function handleSignOut() {
  signingOut.value = true
  // Stop listening first, or Firestore reports a permission error once we're signed out
  stopWatching?.()
  stopWatching = null
  try {
    await signOutUser()
    await router.replace({ name: 'Login' })
  } finally {
    signingOut.value = false
  }
}
</script>
