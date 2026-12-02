<template>
  <div class="min-h-screen">
    <AppHeader show-sign-out />

    <main class="mx-auto max-w-3xl px-4 py-6">
      <h1 class="text-xl font-bold">
        Set up your profile
      </h1>
      <p class="mt-1 text-muted">
        Signed in as {{ session.user?.email }}
      </p>

      <!-- Profile form: name, grade and high school, all required (SC1) -->
      <form
        class="mt-6 space-y-5"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div class="sm:flex sm:items-start sm:gap-4">
          <label
            for="name"
            class="block w-32 shrink-0 sm:pt-2"
          >Name:</label>
          <div class="mt-1 flex-1 sm:mt-0 sm:max-w-xs">
            <input
              id="name"
              v-model="form.displayName"
              type="text"
              autocomplete="name"
              maxlength="60"
              :aria-invalid="Boolean(errors.displayName)"
              aria-describedby="name-error"
              :class="fieldClass(errors.displayName)"
            >
            <p
              v-if="errors.displayName"
              id="name-error"
              class="mt-1 text-sm text-danger"
            >
              {{ errors.displayName }}
            </p>
          </div>
        </div>

        <div class="sm:flex sm:items-start sm:gap-4">
          <label
            for="grade"
            class="block w-32 shrink-0 sm:pt-2"
          >Grade:</label>
          <div class="mt-1 flex-1 sm:mt-0 sm:max-w-xs">
            <select
              id="grade"
              v-model="form.grade"
              :aria-invalid="Boolean(errors.grade)"
              aria-describedby="grade-error"
              :class="fieldClass(errors.grade)"
            >
              <option
                :value="null"
                disabled
              >
                Choose your grade
              </option>
              <option
                v-for="grade in GRADES"
                :key="grade"
                :value="grade"
              >
                {{ grade }}th grade
              </option>
            </select>
            <p
              v-if="errors.grade"
              id="grade-error"
              class="mt-1 text-sm text-danger"
            >
              {{ errors.grade }}
            </p>
          </div>
        </div>

        <div class="sm:flex sm:items-start sm:gap-4">
          <label
            for="school"
            class="block w-32 shrink-0 sm:pt-2"
          >High school:</label>
          <div class="mt-1 flex-1 sm:mt-0 sm:max-w-xs">
            <input
              id="school"
              v-model="form.school"
              type="text"
              autocomplete="organization"
              maxlength="100"
              :aria-invalid="Boolean(errors.school)"
              aria-describedby="school-error"
              :class="fieldClass(errors.school)"
            >
            <p
              v-if="errors.school"
              id="school-error"
              class="mt-1 text-sm text-danger"
            >
              {{ errors.school }}
            </p>
          </div>
        </div>

        <p
          v-if="error"
          role="alert"
          class="text-danger"
        >
          {{ error }}
        </p>

        <button
          type="submit"
          :class="MAIN_BUTTON"
          :disabled="saving"
        >
          {{ saving ? 'Saving...' : 'Save' }}
        </button>
      </form>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { GRADES, describeError, saveProfile, session } from '../session'
import { INPUT, MAIN_BUTTON } from '../styles'

// Profile form: starts with the name from their Google account, since most students won't change it
const router = useRouter()
const saving = ref(false)
const error = ref('')
const errors = ref({})

const form = reactive({
  displayName: session.user?.displayName || '',
  grade: null,
  school: '',
})

function fieldClass(hasError) {
  return ['block h-10.5 w-full', INPUT, hasError ? 'border-danger' : 'border-line']
}

// Validation: every field is required and the grade must be 9 to 12
function validate() {
  const found = {}
  if (!form.displayName.trim()) found.displayName = 'Enter your name.'
  if (!GRADES.includes(form.grade)) found.grade = 'Choose your grade.'
  if (!form.school.trim()) found.school = 'Enter your high school.'
  return found
}

// Saving: saves the profile, then goes to the home screen
async function handleSubmit() {
  error.value = ''
  errors.value = validate()
  if (Object.keys(errors.value).length > 0) return

  saving.value = true
  try {
    await saveProfile({
      displayName: form.displayName.trim(),
      grade: form.grade,
      school: form.school.trim(),
    })
    await router.replace({ name: 'Home' })
  } catch (err) {
    error.value = describeError(err)
  } finally {
    saving.value = false
  }
}
</script>
