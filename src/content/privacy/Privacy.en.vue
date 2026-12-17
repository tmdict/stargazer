<script setup lang="ts">
import { useContactForm } from '@/composables/useContactForm'
import { useDataPopup } from '@/composables/useDataPopup'

const { open: openContact } = useContactForm()
const { open: openData } = useDataPopup()
</script>

<template>
  <article>
    <h1>Privacy</h1>
    <p>
      Stargazer has no accounts, and nothing you make on the site is sent to it. Your teams stay in
      your browser, unless you choose to connect Google Drive.
    </p>

    <h2>What is stored in your browser</h2>
    <p>
      Your boards, saved teams, rosters and settings are stored in your browser on this device. The
      <button type="button" class="link-button" @click="openData">Data</button> popup shows what is
      stored and lets you export or delete it.
    </p>

    <h2>Google Drive</h2>
    <p>
      Connecting Google Drive is optional. It backs up your saved teams and rosters to your own
      Google Drive and syncs them between your devices.
    </p>
    <ul>
      <li>
        <strong>What Stargazer can access.</strong> It asks for one permission: to see, create and
        delete its own app data in your Google Drive. It cannot see, change or delete your other
        files.
      </li>
      <li>
        <strong>What it reads.</strong> The backup it made, and your Google account's email address.
        The address is read only by your browser, which shows it as "Connected as" so you can tell
        which account is connected. It is never sent to Stargazer, and the site's maintainer cannot
        see it.
      </li>
      <li>
        <strong>What it stores.</strong> Two backup files, one with your saved teams and one with
        your rosters, kept as app data in your own Drive. Your email address and a note of what was
        last synced are kept in your browser.
      </li>
      <li>
        <strong>Where it goes.</strong> Directly between your browser and Google. Nothing from your
        Google account is sent to Stargazer or to anyone else, and it is used for nothing other than
        this backup and sync.
      </li>
      <li>
        <strong>How to stop.</strong> In the
        <button type="button" class="link-button" @click="openData">Data</button> popup, Disconnect
        makes this browser forget the connection, and Delete Drive copy deletes the backup from your
        Drive and withdraws Stargazer's access. You can also remove Stargazer's access in your
        Google Account's settings at any time.
      </li>
    </ul>

    <h2>Contact form</h2>
    <p>
      A message you send with the Contact form is delivered to the site's maintainer by a form
      delivery service. It holds only what you typed: the message, and a name if you gave one.
    </p>

    <h2>Visits</h2>
    <p>
      The service that hosts the site may count visits and visitors in total. Nothing in those
      totals points to a person. Apart from that, the site itself adds no tracking, ads or cookies.
    </p>

    <h2>Questions</h2>
    <p>
      For anything about this page, use the
      <button type="button" class="link-button" @click="openContact">Contact form</button>.
    </p>
  </article>
</template>
