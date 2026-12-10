<script setup lang="ts">
/**
 * Email sign-up for the waitlist. Posts JSON { email, lang, source } to the endpoint set in
 * NUXT_PUBLIC_WAITLIST_ENDPOINT (Formspree, a Supabase REST insert, a Worker…). A hidden
 * "company" field catches bots: if it is filled the form pretends to succeed and sends nothing.
 */
const props = withDefaults(defineProps<{ source?: string }>(), { source: 'hero' })

const { t, locale } = useLocale()
const config = useRuntimeConfig()

const email = ref('')
const company = ref('')
const status = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const error = ref('')
const id = useId()

async function submit() {
  if (status.value === 'sending') return
  error.value = ''
  if (company.value) return void (status.value = 'done')
  const endpoint = config.public.waitlistEndpoint as string
  if (!endpoint) {
    console.warn('[waitlist] NUXT_PUBLIC_WAITLIST_ENDPOINT is not set; nothing was sent.')
    status.value = 'error'
    error.value = t('join.closed')
    return
  }
  status.value = 'sending'
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: email.value.trim(), lang: locale.value, source: props.source }),
    })
    if (!res.ok) throw new Error(String(res.status))
    status.value = 'done'
  } catch {
    status.value = 'error'
    error.value = t('join.error')
  }
}
</script>

<template>
  <div class="waitlist">
    <Transition name="swap" mode="out-in">
      <p v-if="status === 'done'" key="done" class="done" role="status">
        <span class="dot" aria-hidden="true" />
        {{ t('join.done') }}
      </p>
      <form v-else key="form" class="form" @submit.prevent="submit">
        <label :for="id" class="sr-only">{{ t('join.label') }}</label>
        <input
          :id="id"
          v-model="email"
          type="email"
          name="email"
          required
          autocomplete="email"
          inputmode="email"
          :placeholder="t('join.placeholder')"
          :aria-invalid="status === 'error'"
          :aria-describedby="`${id}-msg`"
        />
        <input v-model="company" class="trap" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <button class="btn primary" type="submit" :disabled="status === 'sending'">
          {{ status === 'sending' ? t('join.sending') : t('join.cta') }}
        </button>
      </form>
    </Transition>
    <p :id="`${id}-msg`" class="msg" :class="{ err: status === 'error' }" aria-live="polite">
      {{ status === 'error' ? error : status === 'done' ? '' : t('join.note') }}
    </p>
  </div>
</template>

<style scoped>
.waitlist {
  width: min(100%, 480px);
}
.form {
  display: flex;
  gap: 6px;
  padding: 6px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: blur(16px) saturate(1.5);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  box-shadow: var(--shadow-btn);
  transition: border-color 0.25s, box-shadow 0.3s;
}
.form:focus-within {
  border-color: var(--ink);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 22%, transparent), var(--shadow-btn);
}
input[type='email'] {
  flex: 1;
  min-width: 0;
  padding: 0 16px;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: 15px;
  outline: none;
}
input::placeholder {
  color: var(--faint);
}
.btn {
  flex: none;
  font-size: 14px;
  padding: 0.85em 1.3em;
  border-radius: 999px;
}
.trap {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
}
.done {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0;
  min-height: 58px;
  padding: 0 20px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: blur(16px) saturate(1.5);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  font-weight: 600;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 12px var(--accent-glow);
}
.msg {
  min-height: 1.5em;
  margin: 10px 0 0;
  font-size: 12.5px;
  color: var(--muted);
  text-align: center;
}
.msg.err {
  color: var(--rose-ink);
  font-weight: 600;
}
.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s, transform 0.35s var(--ease-out);
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
@media (max-width: 420px) {
  .form {
    flex-direction: column;
    border-radius: 22px;
  }
  input[type='email'] {
    min-height: 46px;
  }
}
</style>
