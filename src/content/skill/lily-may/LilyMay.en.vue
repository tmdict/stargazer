<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>When battle starts:</p>
        <ul>
          <li>
            If Lily May is defending and there are multiple targets to interrupt, she prioritizes
            the front-most opponent.
          </li>
          <li>
            If Lily May is attacking and there are multiple targets to interrupt, she prioritizes
            the rear-most opponent.
          </li>
          <li>
            If Lily May does not have target to interrupt, she will use Rainstorm Ballet instead.
          </li>
        </ul>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          Lily May grows in two ways. The bar under her HP and Energy bars fills with each normal
          attack and skill, and she grows when it is full. With Rainfall Bliss she also grows at
          once when an ally gives her a temporary stat buff, once for each ally. Each growth adds
          true damage to her next 4 attacks, and from level 3 of Rainfall Bliss it gives her next
          Rainstorm Ballet 2 more attacks on top of its 6.
        </p>
        <p>
          A growth from an ally's buff counts in full for the Rainstorm Ballet that opens the battle
          when the buff reaches her before her attacks begin: before she flashes to her target, or
          between the flash and the first attack. With buffs from n allies the opening ballet has 6
          + 2n attacks, and 4n of them, or all of them if that is fewer, deal the true damage of her
          growth. That can defeat a frontline enemy at the very start.
        </p>
        <p>
          A non-permanent boost is a buff with a duration, or one that lasts only while she stands
          in an area.
        </p>
        <p>
          A buff given with its caster's first action is in time, for example Evie's Foretold Favor.
          Most buffs come after a short delay, and the delay decides. The buffs of Faramor and
          Daimon come almost at once, and Ravion's Objective and Zandrok's Rallying Roar are usually
          in time. Ravion's Objective goes to a hero in the back, which makes it the easier one to
          land. Other buffs that count but come with a delay include Hugin's Unstoppable!, Velara's
          awakened Ruthless Rite, Mehira's Blissful Whip, Scarlita's buff for a low-HP ally, and
          those of Damian and Lyca.
        </p>
        <p>
          An area buff laid down before she moves counts if she starts inside it or her target
          stands inside it. For a buff along a path, such as Zandrok's, look at where her target
          stands, not only at her own tile. A buff that reaches her after her attacks have begun
          still makes her grow: it adds the true damage to the attacks that remain, and from level 3
          of Rainfall Bliss its 2 attacks to the ballet under way.
        </p>
        <p>
          Her target is the one the game's target line shows during placement, though it can change
          as heroes move.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
