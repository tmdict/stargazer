<script setup lang="ts">
import LinkHeading from '@/components/ui/LinkHeading.vue'
import RunePicture from '@/components/ui/RunePicture.vue'
import WhatsNewDrivePicture from '@/components/whats-new/WhatsNewDrivePicture.vue'
import WhatsNewInteractionsPicture from '@/components/whats-new/WhatsNewInteractionsPicture.vue'
import WhatsNewJapanese from '@/components/whats-new/WhatsNewJapanese.vue'
import WhatsNewNotePicture from '@/components/whats-new/WhatsNewNotePicture.vue'
import WhatsNewSkillPagePicture from '@/components/whats-new/WhatsNewSkillPagePicture.vue'
import { whatsNewEditionDate } from '@/composables/useWhatsNew'
import { HD_INTERACTIONS_PATH, TOTO_SITE_URL } from '@/lib/guide'
import { skillPath } from '@/lib/skillPath'
import { curatedHeroName } from '@/utils/skillLabels'

const editionDate = whatsNewEditionDate('en')
</script>

<template>
  <article>
    <h1>What's New · {{ editionDate }}</h1>

    <section class="whats-new-entry">
      <h2>Now in Japanese</h2>
      <WhatsNewJapanese />
      <p>
        Stargazer is now available in Japanese. Switch from the language menu at the top of any
        page.
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>Google Drive sync</h2>
      <RunePicture><WhatsNewDrivePicture /></RunePicture>
      <p>
        On the Teams page, press <b>Data</b>, then <b>Connect Google Drive</b> in the popup that
        opens. From then on, <b>Sync now</b> in that popup backs up your saved teams and rosters to
        your own Drive and brings in the changes from your other devices.
      </p>
      <p>
        <b>Data</b>, in the help menu at the top and at the foot of every page, keeps your saved
        data in one place: export or import a backup file, connect Google Drive, or delete what this
        browser holds.
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading to="/skills">Skill pages</LinkHeading>
      <RunePicture><WhatsNewSkillPagePicture /></RunePicture>
      <p>
        We've completely revamped the skill pages. They now read better on wide screens, and the
        <b>Heroes</b> tab keeps switching between heroes quick.
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>New skill notes</h2>
      <p>
        As part of our collaboration with Toto's
        <a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer">Honor Duel Lab</a>, we've
        added 34 new skill notes across 24 heroes. All of their mechanics are hand-tested by Toto.
        Here are a few examples:
      </p>
      <div class="whats-new-guides">
        <div class="link-area">
          <LinkHeading sub :to="skillPath('en', 'peggy')">
            {{ curatedHeroName('peggy', 'en') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="peggy" /></RunePicture>
          <p>
            Where each royal guard appears, and placements that draw the enemy frontline toward the
            guards or send them over a wall.
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('en', 'thane')">
            {{ curatedHeroName('thane', 'en') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="thane" /></RunePicture>
          <p>
            Which opponents he duels and in what order, and the tile he lands on beside each one.
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('en', 'evie')">
            {{ curatedHeroName('evie', 'en') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="evie" /></RunePicture>
          <p>
            The tiles she investigates as a battle starts, the order she takes the other enemies in,
            and the ally her quill follows.
          </p>
        </div>
      </div>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_INTERACTIONS_PATH">Honor Duel Interactions</LinkHeading>
      <RunePicture><WhatsNewInteractionsPicture /></RunePicture>
      <p>
        How heroes' skills, equipment and artifacts behave under Honor Duel's own rules. A hero's
        skill page links to that hero's part. Written by Toto.
      </p>
    </section>
  </article>
</template>
