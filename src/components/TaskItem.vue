<template>
  <li class="border border-gray-400 p-3">
    <div class="flex items-start gap-3 sm:items-center">
      <span
        class="size-6 shrink-0 rounded-full"
        :class="DOT_COLORS[task.color]"
        :title="`Priority score: ${task.score}`"
      >
        <span class="sr-only">{{ PRIORITY_LABELS[task.color] }}</span>
      </span>

      <div
        class="min-w-0 flex-1"
        :title="task.text"
      >
        <p class="font-bold break-words sm:font-normal">
          {{ title }}<span class="hidden sm:inline"> - {{ due }}</span>
        </p>
        <p class="text-sm text-gray-600 sm:hidden">
          {{ due }} - {{ task.estimateMin }} min
        </p>
      </div>

      <div class="hidden shrink-0 gap-1.5 sm:flex">
        <!-- Changing the estimate (SC4) isn't built yet -->
        <button
          type="button"
          class="mr-2"
          :class="BUTTON"
          disabled
          title="Coming soon"
        >
          {{ task.estimateMin }} min
        </button>
        <button
          type="button"
          :class="BUTTON"
          @click="emit('done')"
        >
          Done
        </button>
        <button
          type="button"
          :class="BUTTON"
          disabled
          title="Coming soon"
        >
          Edit
        </button>
        <button
          type="button"
          :class="BUTTON"
          disabled
          title="Coming soon"
        >
          Delete
        </button>
      </div>
    </div>

    <!-- On a phone the buttons go under the task -->
    <div class="mt-2 grid grid-cols-3 gap-1.5 sm:hidden">
      <button
        type="button"
        :class="BUTTON"
        @click="emit('done')"
      >
        Done
      </button>
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Edit
      </button>
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Delete
      </button>
    </div>
  </li>
</template>

<script setup>
import { computed } from 'vue'
import { formatDue } from '../logic/dates.js'
import { BUTTON } from '../styles'

const props = defineProps({
  // A task from the priority queue, with score and color added
  task: { type: Object, required: true },
})
const emit = defineEmits(['done'])

const DOT_COLORS = { red: 'bg-red-600', yellow: 'bg-yellow-400', green: 'bg-green-600' }
const PRIORITY_LABELS = { red: 'High priority:', yellow: 'Medium priority:', green: 'Low priority:' }

// "Math Homework", or what they typed if no subject was found
const title = computed(() => {
  const { subject, type, text } = props.task
  if (subject === 'Other') return text.charAt(0).toUpperCase() + text.slice(1)
  return `${subject} ${type}`
})

const due = computed(() => (props.task.dueDate ? formatDue(props.task.dueDate, new Date()) : 'No due date'))
</script>
