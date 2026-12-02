<template>
  <div class="min-h-screen">
    <AppHeader
      show-settings
      show-sign-out
    />

    <main class="mx-auto max-w-3xl px-4 py-6">
      <RouterLink
        to="/"
        class="text-sm text-muted underline underline-offset-2 hover:text-ink"
      >
        Back to tasks
      </RouterLink>

      <!-- Reminder settings: on or off, and how many days before each type of task (SC7) -->
      <h1 class="mt-3 text-xl font-bold">
        Reminder Settings
      </h1>

      <form
        class="mt-5 space-y-4"
        novalidate
        @submit.prevent="handleSave"
      >
        <div class="flex items-center gap-4">
          <span class="w-24 shrink-0">Reminders:</span>
          <button
            type="button"
            class="w-16"
            :class="[BUTTON, form.on && 'bg-fill']"
            :aria-pressed="form.on"
            @click="form.on = !form.on"
          >
            {{ form.on ? 'On' : 'Off' }}
          </button>
        </div>

        <!-- Days before: one row per task type -->
        <div
          v-for="type in TYPE_ORDER"
          :key="type"
          class="flex items-center gap-4"
        >
          <span class="w-24 shrink-0">{{ type }}:</span>
          <div class="flex flex-wrap items-center gap-2">
            <template
              v-for="(_, i) in form.days[type]"
              :key="i"
            >
              <span v-if="i > 0">and</span>
              <input
                v-model="form.days[type][i]"
                type="number"
                min="1"
                :max="MAX_DAYS_BEFORE"
                step="1"
                class="w-16 text-center"
                :class="[INPUT, showErrors && !isValidDaysBefore(form.days[type][i]) ? 'border-danger' : 'border-line']"
                :aria-label="`${type}, reminder ${i + 1}: days before`"
                :disabled="!form.on"
              >
            </template>
            <span :class="!form.on && 'text-faint'">{{ type === 'Homework' && form.days[type][0] === 1 ? 'day' : 'days' }} before</span>
          </div>
        </div>

        <p
          v-if="error"
          role="alert"
          class="text-danger"
        >
          {{ error }}
        </p>

        <div class="flex items-center gap-3 pt-1">
          <button
            type="submit"
            :class="MAIN_BUTTON"
            :disabled="saving"
          >
            {{ saving ? 'Saving...' : 'Save' }}
          </button>
          <span
            v-if="saved"
            role="status"
            class="text-muted"
          >Saved</span>
        </div>
      </form>

      <!-- Notifications: turns push notifications on or off for this browser (SC7) -->
      <section class="mt-10 border-t border-card pt-6">
        <h2 class="text-lg font-bold">
          Notifications on this device
        </h2>
        <p class="mt-1 text-muted">
          Reminders come at 4:00 PM on the days above, even when OnTrack is closed.
        </p>

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <span>{{ STATUS_TEXT[notify] }}</span>
          <button
            v-if="notify === 'off'"
            type="button"
            :class="BUTTON"
            :disabled="notifyBusy"
            @click="changeNotifications(turnOnNotifications)"
          >
            Turn on
          </button>
          <button
            v-if="notify === 'on'"
            type="button"
            :class="BUTTON"
            :disabled="notifyBusy"
            @click="changeNotifications(turnOffNotifications)"
          >
            Turn off
          </button>
        </div>
        <p
          v-if="notify === 'unsupported' && isIphoneBrowser"
          class="mt-2 text-sm text-muted"
        >
          On an iPhone or iPad, tap Share, then Add to Home Screen, and open OnTrack from there.
        </p>
        <p
          v-if="notifyError"
          role="alert"
          class="mt-2 text-sm text-danger"
        >
          {{ notifyError }}
        </p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { DEFAULT_REMINDER_DAYS, MAX_DAYS_BEFORE, isValidDaysBefore } from '../logic/reminders.js'
import { notificationStatus, turnOffNotifications, turnOnNotifications } from '../notifications'
import { describeError, saveReminderSettings, session } from '../session'
import { BUTTON, INPUT, MAIN_BUTTON } from '../styles'

const TYPE_ORDER = ['Homework', 'Quiz', 'Test', 'Project']

// Reminder form: starts from what's saved, filling gaps with the defaults (Homework one reminder, the others two)
function startingDays() {
  const saved = session.profile?.reminderDays || {}
  const days = {}
  for (const type of TYPE_ORDER) {
    const defaults = DEFAULT_REMINDER_DAYS[type]
    days[type] = defaults.map((value, i) => saved[type]?.[i] ?? value)
  }
  return days
}

const form = reactive({
  on: session.profile?.remindersOn ?? true,
  days: startingDays(),
})

const saving = ref(false)
const saved = ref(false)
const error = ref('')
const showErrors = ref(false)

watch(form, () => {
  saved.value = false
}, { deep: true })

// Saving: every number must be 1 to 14, then each list is saved biggest first with no repeats, like [3, 1]
async function handleSave() {
  error.value = ''
  const values = TYPE_ORDER.flatMap((type) => form.days[type])
  if (form.on && !values.every(isValidDaysBefore)) {
    showErrors.value = true
    error.value = `Pick a number of days from 1 to ${MAX_DAYS_BEFORE}.`
    return
  }
  showErrors.value = false

  const reminderDays = {}
  for (const type of TYPE_ORDER) {
    const valid = form.days[type].filter(isValidDaysBefore)
    reminderDays[type] = valid.length ? [...new Set(valid)].sort((a, b) => b - a) : DEFAULT_REMINDER_DAYS[type]
  }

  saving.value = true
  try {
    await saveReminderSettings({ remindersOn: form.on, reminderDays })
    saved.value = true
  } catch (err) {
    error.value = describeError(err)
  } finally {
    saving.value = false
  }
}

// Notifications on this device: shows the status and turns them on or off
const STATUS_TEXT = {
  checking: 'Checking...',
  on: 'On for this device.',
  off: 'Off for this device.',
  blocked: 'Blocked. Allow notifications for this site in your browser settings.',
  unsupported: "This browser can't show notifications.",
}
const notify = ref('checking')
const notifyBusy = ref(false)
const notifyError = ref('')
const isIphoneBrowser = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone

onMounted(async () => {
  if (!session.user) return
  notify.value = await notificationStatus(session.user.uid).catch(() => 'unsupported')
})

async function changeNotifications(change) {
  if (!session.user) return
  notifyBusy.value = true
  notifyError.value = ''
  try {
    notify.value = await change(session.user.uid)
  } catch (err) {
    notifyError.value = describeError(err)
  } finally {
    notifyBusy.value = false
  }
}
</script>
