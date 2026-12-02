<template>
  <section>
    <!-- Week picker: arrows move a week at a time (SC8) -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        :class="BUTTON"
        aria-label="Previous week"
        @click="moveWeek(-1)"
      >
        &lt;
      </button>
      <h2 class="min-w-40 text-center font-bold sm:min-w-48 sm:text-lg">
        {{ label }}
      </h2>
      <button
        type="button"
        :class="BUTTON"
        aria-label="Next week"
        @click="moveWeek(1)"
      >
        &gt;
      </button>
      <button
        v-if="!isThisWeek"
        type="button"
        class="ml-2 text-sm text-muted underline underline-offset-2 hover:text-ink"
        @click="weekStart = startOfWeek(new Date())"
      >
        This week
      </button>
    </div>

    <!-- Week grid: seven columns on a computer, like the mockup -->
    <div class="mt-4 hidden overflow-hidden rounded-sm border border-line sm:grid sm:grid-cols-7">
      <div
        v-for="(day, i) in days"
        :key="day.key"
        class="min-h-72 p-2"
        :class="[i > 0 && 'border-l border-line', day.isToday && 'bg-tint']"
      >
        <p class="text-center font-bold">
          {{ day.name }}
        </p>
        <p class="text-center text-sm text-muted">
          {{ day.date.getDate() }}
        </p>
        <ul class="mt-3 space-y-2">
          <li
            v-for="task in day.tasks"
            :key="task.id"
            class="flex items-start gap-1.5 text-sm leading-snug"
            :title="task.text"
          >
            <span
              class="mt-0.5 size-3 shrink-0 rounded-full"
              :class="DOT_COLORS[task.color]"
            />
            <span class="sr-only">{{ PRIORITY_LABELS[task.color] }}:</span>
            <span class="min-w-0 break-words">{{ taskTitle(task) }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Week list: one day per row on a phone -->
    <ul class="mt-4 divide-y divide-card overflow-hidden rounded-sm border border-line sm:hidden">
      <li
        v-for="day in days"
        :key="day.key"
        class="px-3 py-2.5"
        :class="day.isToday && 'bg-tint'"
      >
        <p class="font-bold">
          {{ day.longName }}
        </p>
        <ul
          v-if="day.tasks.length"
          class="mt-1 space-y-1"
        >
          <li
            v-for="task in day.tasks"
            :key="task.id"
            class="flex items-center gap-2"
          >
            <span
              class="size-3 shrink-0 rounded-full"
              :class="DOT_COLORS[task.color]"
            />
            <span class="sr-only">{{ PRIORITY_LABELS[task.color] }}:</span>
            {{ taskTitle(task) }}
          </li>
        </ul>
        <p
          v-else
          class="text-sm text-faint"
        >
          Nothing due
        </p>
      </li>
    </ul>

    <p
      v-if="undatedCount"
      class="mt-3 text-sm text-muted"
    >
      {{ undatedCount === 1 ? '1 task has' : `${undatedCount} tasks have` }} no due date, so
      {{ undatedCount === 1 ? "it isn't" : "they aren't" }} on the calendar.
    </p>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { addDays, daysBetween, formatWeekRange, startOfWeek, toInputDate } from '../logic/dates.js'
import { taskTitle } from '../logic/format.js'
import { BUTTON, DOT_COLORS, PRIORITY_LABELS } from '../styles'

// Week view: the priority queue, so tasks on each day are already sorted most urgent first (SC8)
const props = defineProps({
  queue: { type: Array, required: true },
})

const weekStart = ref(startOfWeek(new Date()))

function moveWeek(direction) {
  weekStart.value = addDays(weekStart.value, 7 * direction)
}

const isThisWeek = computed(() => daysBetween(startOfWeek(new Date()), weekStart.value) === 0)
const label = computed(() => formatWeekRange(weekStart.value, new Date()))

// Days of the week: each task shows on the day it's due
const days = computed(() => {
  const today = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart.value, i)
    const key = toInputDate(date)
    return {
      key,
      date,
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      longName: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      isToday: daysBetween(today, date) === 0,
      tasks: props.queue.filter((task) => task.dueDate && toInputDate(task.dueDate) === key),
    }
  })
})

const undatedCount = computed(() => props.queue.filter((task) => !task.dueDate).length)
</script>
