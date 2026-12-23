<script setup lang="ts">
/* The contact window: sends the message to FormSubmit via fetch, so no page
   navigation happens. */

import { ref } from 'vue'

import BaseModal from '@/components/modals/BaseModal.vue'
import { useContactForm } from '@/composables/useContactForm'
import { useToast } from '@/composables/useToast'
import { useI18nStore } from '@/stores/i18n'

const CONTACT_ENDPOINT = 'https://formsubmit.co/ajax/732e046a45752d1b51ca4fda51e1f045'
// The delivery service can accept a request and never answer, which would
// leave Send disabled with no message.
const SEND_TIMEOUT_MS = 20000

const { isOpen: open } = useContactForm()

const i18n = useI18nStore()
const { success, error } = useToast()

const name = ref('')
const message = ref('')
const sending = ref(false)

// On success the window closes and a toast confirms; a failure keeps the
// draft in place for a retry.
const submit = async (): Promise<void> => {
  if (sending.value || !message.value.trim()) return
  sending.value = true
  try {
    const res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        name: name.value.trim(),
        message: message.value.trim(),
        _subject: 'Stargazer contact',
      }).toString(),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })
    // FormSubmit answers 200 even when it turns a message away.
    const reply: { success?: string } = await res.json()
    if (reply.success !== 'true') throw new Error(`contact form rejected: ${res.status}`)
    name.value = ''
    message.value = ''
    open.value = false
    success(i18n.t('app.contact-success'))
  } catch {
    error(i18n.t('app.contact-error'))
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <BaseModal :show="open" :label="i18n.t('app.contact')" narrow @close="open = false">
    <h1>{{ i18n.t('app.contact') }}</h1>
    <form @submit.prevent="submit">
      <div class="field-row">
        <label class="field-label" for="contact-name">{{ i18n.t('app.contact-name') }}</label>
        <input id="contact-name" v-model="name" class="field-input" type="text" data-autofocus />
      </div>
      <div class="field-row">
        <label class="field-label" for="contact-message">
          {{ i18n.t('app.contact-message') }}
        </label>
        <textarea id="contact-message" v-model="message" class="field-input field-area" />
      </div>
      <div class="panel-foot">
        <button type="submit" class="solid-btn send-btn" :disabled="sending || !message.trim()">
          {{ i18n.t('app.send') }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>

<style scoped>
.field-row {
  margin-bottom: 12px;
}

.field-label {
  display: block;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 4px;
}

.field-input {
  width: 100%;
  font: inherit;
  font-size: max(0.85rem, var(--field-min-font-size));
  color: #fff;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: var(--radius-small);
  padding: 8px 10px;
}

.field-input::placeholder {
  color: rgba(255, 255, 255, 0.45);
}

.field-input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 2px rgba(95, 196, 187, 0.3);
}

.field-area {
  resize: vertical;
  min-height: 140px;
}

.panel-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}

.send-btn {
  padding: 6px 14px;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 700;
}

.send-btn:disabled {
  border-color: var(--color-primary-hover);
  background: var(--color-primary-hover);
  cursor: default;
}

@media (max-width: 480px) {
  .field-area {
    min-height: 110px;
  }
}
</style>
