<script setup lang="ts">
import SlIcon from '@/components/guide/sl/SlIcon.vue'
import HelpBasicsPicture from '@/components/help/HelpBasicsPicture.vue'
import HelpDuelPicture from '@/components/help/HelpDuelPicture.vue'
import HelpGenerateButton from '@/components/help/HelpGenerateButton.vue'
import HelpGeneratorPicture from '@/components/help/HelpGeneratorPicture.vue'
import HelpImportPicture from '@/components/help/HelpImportPicture.vue'
import HelpMapsPicture from '@/components/help/HelpMapsPicture.vue'
import HelpModeSwitch from '@/components/help/HelpModeSwitch.vue'
import HelpRostersPicture from '@/components/help/HelpRostersPicture.vue'
import HelpShopPicture from '@/components/help/HelpShopPicture.vue'
import HelpTeamsPicture from '@/components/help/HelpTeamsPicture.vue'
import HelpToggle from '@/components/help/HelpToggle.vue'
import HelpWwwPicture from '@/components/help/HelpWwwPicture.vue'
import IconArrowUpRight from '@/components/ui/IconArrowUpRight.vue'
import IconBell from '@/components/ui/IconBell.vue'
import IconChevronRight from '@/components/ui/IconChevronRight.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconFilter from '@/components/ui/IconFilter.vue'
import IconGlobe from '@/components/ui/IconGlobe.vue'
import IconHelp from '@/components/ui/IconHelp.vue'
import IconImage from '@/components/ui/IconImage.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconLink from '@/components/ui/IconLink.vue'
import IconMore from '@/components/ui/IconMore.vue'
import IconSave from '@/components/ui/IconSave.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import IconTiles from '@/components/ui/IconTiles.vue'
import IconTrash from '@/components/ui/IconTrash.vue'
import UpgradeDock from '@/components/ui/UpgradeDock.vue'
import UpgradeIcon from '@/components/ui/UpgradeIcon.vue'
import UpgradeLayerChips from '@/components/ui/UpgradeLayerChips.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useContactForm } from '@/composables/useContactForm'
import { ATTR_PARAGON } from '@/lib/characters/attributes'
import {
  guidePath,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  WWW_PATH,
} from '@/lib/guide'

const { open: openContact } = useContactForm()

const SKILL = {
  hero: 'frieren',
  heroName: 'Frieren',
  title: 'Ultimate: Zoltraak',
  meta: 'Cooldown: 0 · Initial Cooldown: 0 · Range: Global',
  text: 'Frieren moves to the rearmost position that maximizes the number of enemies her Ultimate can hit, dealing 220% ATK damage per second.',
}
</script>

<template>
  <div class="help-top">
    <div>
      <h1 class="help-title">How to use Stargazer</h1>
      <p class="help-intro">
        Start with the basics. Everything else is further down if you need it.
      </p>
    </div>
    <HelpModeSwitch mouse="Mouse" touch="Touch" />
  </div>

  <section id="grid" class="help-sec">
    <h2>Using the grid</h2>
    <ol class="help-grid help-basics">
      <li>
        <HelpBasicsPicture kind="add" />
        <h3>Add a hero</h3>
        <p class="help-mouse">
          Click an empty tile and a hero list pops up there. Click a hero, or type a name and press
          <kbd>Enter</kbd> once only one hero is left. The cursor stays in the search box, so you
          can keep typing and pressing <kbd>Enter</kbd> to add more.
        </p>
        <p class="help-touch">Tap an empty tile, then tap a hero in the list below.</p>
      </li>
      <li>
        <HelpBasicsPicture kind="move" />
        <h3>Move or swap</h3>
        <p class="help-mouse">Drag a hero to another tile. Drop it on another hero to swap them.</p>
        <p class="help-touch">
          Tap a hero, then tap where you want it. Tap another hero instead to swap them.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="remove" />
        <h3>Remove a hero</h3>
        <p class="help-mouse">
          Click it on the grid, or click it again in the hero list. Heroes already on the grid are
          grey in the list.
        </p>
        <p class="help-touch">
          Tap it twice on the grid, or tap it again in the hero list. Heroes already on the grid are
          grey in the list.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="target" />
        <h3>Skill targeting</h3>
        <p>
          With <b>Skills</b> on, arrows show which enemy each hero goes after, and skill ranges show
          up on the map. Its menu turns these off for one hero or artifact at a time, or for all of
          Ally or Enemy. A faint dashed arrow points at a hero who is passed over because they can't
          be targeted as the battle starts.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="skills" :skill="SKILL" />
        <h3>View skills</h3>
        <p class="help-mouse">
          Right-click any hero on the grid or in the hero list. Hovering over one shows its faction,
          class and range.
        </p>
        <p class="help-touch">
          Press and hold any hero on the grid or in the hero list until the circle fills up.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="mechanics" />
        <h3>Filter by mechanic</h3>
        <p>
          Pick an effect in <b>Mechanics</b>, above the hero list, like <b>Summon</b> or
          <b>Energy Denial</b>. Some narrow further, like <b>Temp Buff</b> to <b>Opening</b>.
          <span class="help-mouse"
            ><b>+</b> lays the main mechanics out as buttons, and the last button leads to the
            rest.</span
          >
        </p>
      </li>
    </ol>
  </section>

  <section id="teams" class="help-sec">
    <h2>Teams and saved teams</h2>
    <div class="help-grid">
      <HelpTeamsPicture />
      <div class="help-side">
        <p class="help-lead">Plan several fights at once, and keep the teams you like.</p>
        <ol class="help-steps">
          <li>
            <span>
              Choose the number of <b>Maps</b>, from 1 to 5. <b>SL</b>, <b>SA</b>, <b>GD</b> and
              <b>TR</b> load the Supreme League, Supreme Arena, Guild Duel and Treasure Rush maps.
            </span>
          </li>
          <li>
            <span>
              Set up each grid like in the Arena. To change a grid's map, press
              <span class="help-inline-btn round neutral"><IconTiles :size="12" /></span> under it.
              <span class="help-mouse">
                To swap two grids, drag
                <span class="help-inline-btn round"><IconSwap :size="10" /></span> onto the other
                one.
              </span>
              <span class="help-touch">
                To swap two grids, tap
                <span class="help-inline-btn round"><IconSwap :size="10" /></span>, then tap the
                other one. If it says <b>Tap again to swap</b>, tap it once more.
              </span>
            </span>
          </li>
          <li>
            <span>
              <b>Save</b> adds the team to the <b>Saved</b> tab, or updates the one you loaded.
              <b>Save as New</b
              ><span class="help-phone"
                >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
              >
              makes a copy.
            </span>
          </li>
          <li>
            <span>
              <b>Load</b
              ><span class="help-phone"
                >, also under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
              >
              puts one side of a saved team back on the grids, on either side.
            </span>
          </li>
          <li>
            <span>
              In <b>Saved</b>, type a hero's or artifact's name to find the teams that use it.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          In <b>Saved</b>, <span class="help-mouse">click</span
          ><span class="help-touch">tap</span> a team's name to rename it.
        </li>
        <li>
          Pick heroes or artifacts from the list under the search box to see only the teams that
          field them together. A team's name works too.
        </li>
        <li>
          <span class="help-wide"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
          ><span class="help-phone"
            ><b>Import screenshots</b>, under
            <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
          >
          imports a match from screenshots, as <a href="#import">Import from screenshots</a> shows.
        </li>
        <li>
          Saved teams stay in your browser. <b>Export</b
          ><span class="help-phone"
            >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
          >
          makes a backup file.
        </li>
        <li>
          <b>Data</b>, under <span class="help-inline-btn"><IconHelp :size="13" /></span> at the
          top, backs up saved teams and rosters from any page.
        </li>
      </ul>
    </div>
  </section>

  <section id="rosters" class="help-sec">
    <h2>Rosters</h2>
    <div class="help-grid">
      <HelpRostersPicture />
      <div class="help-side">
        <p class="help-lead">
          A roster is a list of the heroes you own, with their levels. Pick one and the hero list
          only shows those heroes.
        </p>
        <ol class="help-steps">
          <li>
            <span
              >Go to the <b>Rosters</b> tab and choose <b>New</b
              ><span class="help-wide">. Use the pencil to rename it.</span
              ><span class="help-phone">
                under <span class="help-inline-btn"><IconMore :size="13" /></span>. <b>Rename</b> is
                there too.</span
              ></span
            >
          </li>
          <li>
            <span class="help-mouse">
              Click the heroes you own, or drag across several. Click
              <UpgradeIcon kind="paragon" /> or <UpgradeIcon kind="refinement" /> under a hero to
              set its level.
            </span>
            <span class="help-touch">
              Tap the heroes you own. Tap <UpgradeIcon kind="paragon" /> or
              <UpgradeIcon kind="refinement" /> under a hero to set its level.
            </span>
          </li>
          <li>
            <span>
              Choose your roster at the top of the hero list. Heroes go on the grid at your levels.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          <span class="help-wide">The buttons above the heroes change</span
          ><span class="help-phone">The <b>Upgrades</b> menu above the heroes changes</span>
          everyone you can see. To change only some, choose <b>Select</b>, pick those heroes, then
          pick a level.
        </li>
        <li>Pick <b>All heroes</b> to see every hero again.</li>
        <li>
          Rosters are saved in your browser. <b>Export</b> and <b>Import</b
          ><span class="help-phone"
            >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
          >
          move them to another device.
        </li>
      </ul>
    </div>
  </section>

  <section id="import" class="help-sec">
    <h2>Import from screenshots</h2>
    <div class="help-grid">
      <HelpImportPicture />
      <div class="help-side">
        <p class="help-lead">
          Turn game screenshots into a saved team or a roster, instead of placing every hero by
          hand.
        </p>
        <h3 class="help-col-h">A match</h3>
        <ol class="help-steps">
          <li>
            <span>
              On the <RouterLink to="/teams">Teams page</RouterLink>, press
              <span class="help-wide"
                ><span class="help-inline-btn"><IconImagePlus :size="13" /></span> next to
                <b>Load</b></span
              ><span class="help-phone"
                ><b>Import screenshots</b> under
                <span class="help-inline-btn"><IconMore :size="13" /></span></span
              >.
            </span>
          </li>
          <li>
            <span>
              Add one <b>Battle Stats</b> screen per map. That gives both teams' heroes, their
              levels, their artifacts and who won.
            </span>
          </li>
          <li>
            <span>
              To put each hero on its exact tile, add the formation screenshots too. Formation
              screenshots also work alone, and each one becomes a team.
            </span>
          </li>
          <li>
            <span>
              If the formations weren't saved, add one paused replay screenshot per map instead (on
              a computer) and set each unit's starting tile.
            </span>
          </li>
          <li>
            <span>
              Check anything the importer is unsure of, which it shows first, then press
              <b>Save as New</b>. The match becomes a new saved team.
            </span>
          </li>
        </ol>
      </div>
      <div class="help-below">
        <h3 class="help-col-h">A roster</h3>
        <ol class="help-steps">
          <li>
            <span
              >In the <b>Rosters</b> tab, press <span class="help-wide"><b>Screenshots</b></span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
              >.</span
            >
          </li>
          <li>
            <span>
              Add screenshots of your heroes from the <b>Resonating Hall</b>. Take as many as you
              like, as long as every hero shows whole in at least one.
            </span>
          </li>
          <li>
            <span>
              Check any hero it's unsure of, then press <b>Save as New Roster</b>. The roster is
              picked for you.
            </span>
          </li>
        </ol>
        <ul class="help-notes reading-secondary">
          <li>
            <a href="#www">Who Would Win?</a> also takes screenshots, of the Supreme League knockout
            matchup screen.
          </li>
          <li>You can paste a screenshot anywhere in the import window.</li>
          <li>Cropped screenshots and whole phone screens both work.</li>
          <li>Screenshots need to be at least 400 pixels wide.</li>
          <li>Screenshots stay on your device.</li>
          <li>
            When you correct a hero, the importer remembers that hero on this device. A reset link
            under the review clears what it has learned.
          </li>
          <li>Match screens have only been tested with the game in English.</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="maps" class="help-sec">
    <h2>Map editor</h2>
    <div class="help-grid">
      <HelpMapsPicture />
      <div class="help-side">
        <p class="help-lead">Change an arena's tiles, or draw a map of your own.</p>
        <ol class="help-steps">
          <li>
            <span
              >In the Arena, open the <b>Maps</b> list under the <b>Arena</b> tab and turn on
              <b>Edit Tiles</b>.</span
            >
          </li>
          <li>
            <span>
              Pick a tile type: <b>Empty</b>, <b>Ally Tile</b>, <b>Enemy Tile</b>, <b>Blocked</b> or
              <b>Breakable</b>.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              Click a tile to paint it, or hold the button down and drag across several.
            </span>
            <span class="help-touch">Tap each tile you want to paint.</span>
          </li>
          <li>
            <span>Turn <b>Edit Tiles</b> off to put heroes on the grid again.</span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>Painting a tile that has a hero on it removes the hero.</li>
        <li>
          <b>Fill</b> paints every tile with the chosen type. <b>Clear</b> puts the arena back the
          way it was. Both remove all heroes.
        </li>
        <li>
          A buff brush puts a buff on an ally or enemy tile, and <b>No Buff</b> takes it off. A tile
          with a buff can be a <b>Hidden Tile</b> as well.
        </li>
        <li>A shared link keeps your edited map.</li>
      </ul>
    </div>
  </section>

  <section id="generator" class="help-sec">
    <h2>PvP team generator</h2>
    <div class="help-grid">
      <HelpGeneratorPicture />
      <div class="help-side">
        <p class="help-lead">
          Get a team for each map of a match of 1 to 5 maps, Supreme League and Supreme Arena
          included, made from your own heroes and picked from games players recorded.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              In the <b>Guide</b>, open the
              <RouterLink :to="SL_GENERATOR_PATH">PvP team generator</RouterLink>.
            </span>
          </li>
          <li>
            <span>
              <span class="help-wide"
                >Pick your roster next to <b>Roster</b>, or make one with <b>Screenshots</b>. </span
              ><span class="help-phone"
                >Pick your roster at the top of the page, or make one with
                <span class="help-inline-btn"><IconImagePlus :size="13" /></span>.
              </span>
              <b>All heroes</b> uses every hero, fully upgraded.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              Click heroes to add or remove them, or drag across several. Click
              <UpgradeIcon kind="paragon" /> or <UpgradeIcon kind="refinement" /> under a hero to
              set its level. Changes are saved to your roster as you make them. Under
              <b>All heroes</b>, <b>Save</b> shows once you change something and keeps the heroes on
              screen as a new roster, and <b>Export</b
              ><span class="help-phone"
                >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
              >
              downloads them.
            </span>
            <span class="help-touch">
              Tap heroes to add or remove them, and tap <UpgradeIcon kind="paragon" /> or
              <UpgradeIcon kind="refinement" /> under a hero to set its level. Changes are saved to
              your roster as you make them. Under <b>All heroes</b>, <b>Save</b> shows once you
              change something and keeps the heroes on screen as a new roster, and <b>Export</b
              ><span class="help-phone"
                >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
              >
              downloads them.
            </span>
          </li>
          <li>
            <span>
              Choose the number of <b>Maps</b>, then the maps as on the
              <RouterLink to="/teams">Teams page</RouterLink>: <b>SL</b>, <b>SA</b>, <b>GD</b> and
              <b>TR</b> for the Supreme League, Supreme Arena, Guild Duel and Treasure Rush maps, or
              <b>Default</b> to use map 1 for every grid. Then press <b>Generate</b>.
            </span>
          </li>
          <li>
            <span>
              The set shows above your heroes: one team on each map, each with its own artifact, and
              no hero used twice. <b>Open in Teams</b> opens it on the Teams page as a new team,
              ready to save.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          On the Arena and Teams pages,
          <HelpGenerateButton /> fills your side of the grids from your roster in one press.
          <span class="help-wide"
            ><span class="help-inline-btn"><IconArrowUpRight :size="13" /></span> next to it</span
          ><span class="help-phone"
            ><b>Open in the PvP team generator</b>, under
            <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
          >
          opens this page on those grids, Map editor maps included.
        </li>
        <li>
          <UpgradeIcon kind="paragon" before-level />0+
          <span class="help-wide">next to <b>Generate</b></span
          ><span class="help-phone">above your heroes</span> sets the lowest paragon a team may use.
          Heroes below it are left out of the set and stay in your roster as they are.
        </li>
        <li>
          Under each map, <SlIcon name="games" class="inline-icon" /> is how many recorded games the
          team's comp has on all maps together.
        </li>
        <li>
          <SlIcon name="lock" class="inline-icon" /> marks the core heroes, which stay.
          <SlIcon name="swap" class="inline-icon" /> lists swaps taken from recorded teams of the
          same comp, using your heroes the set leaves free: the hero or pair on the left for any on
          the right, best first.
        </li>
        <li>
          <b>How it works</b> explains how the set is picked from the records and how its chance to
          win is worked out.
        </li>
        <li>
          <b>About the data</b>, next to the page title, says which season the teams come from and
          how many games they cover.
        </li>
      </ul>
    </div>
  </section>

  <section id="www" class="help-sec">
    <h2>Who Would Win?</h2>
    <div class="help-grid">
      <HelpWwwPicture />
      <div class="help-side">
        <p class="help-lead">Set up two Supreme League teams and see which should win, and why.</p>
        <ol class="help-steps">
          <li>
            <span>
              In the <b>Guide</b>, open <RouterLink :to="WWW_PATH">Who Would Win?</RouterLink>. It
              starts with one game. <b>Add game</b> adds more, up to the five of a Supreme League
              match.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              Click an empty slot, then pick heroes from the list that opens. They fill the team's
              slots in turn. Click a hero to take it off.
            </span>
            <span class="help-touch">
              Tap a slot, then tap a hero in the list. Tap a hero in a slot to take it off.
            </span>
          </li>
          <li>
            <span>
              <span class="help-mouse">Click</span><span class="help-touch">Tap</span> the round
              slot at the outer end of a team to pick its artifact. The phantimal follows from the
              heroes.
            </span>
          </li>
          <li>
            <span>
              Set levels with <UpgradeIcon kind="paragon" /> and
              <UpgradeIcon kind="refinement" /> under each hero, or for a whole team with
              <span class="help-wide">its <b>Upgrades</b> menu</span
              ><span class="help-phone">the <b>Upgrades</b> menu at the top</span>. Heroes start at
              your roster's levels on Team A, and fully upgraded on Team B.
            </span>
          </li>
          <li>
            <span>
              Press <b>Predict winner</b>. <b>Why</b> splits the chance into heroes, counters,
              artifacts and upgrades. <span class="help-mouse">Click</span
              ><span class="help-touch">Tap</span> a row to see what's behind it.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          With more than one game, a team fields each hero and artifact once across them, as in the
          game, so the lists leave out what it already uses. The result gives Team A's chance to win
          more than half of the games and a button for each game. Pick one to see its reasons. The ×
          beside a game's name removes that game.
        </li>
        <li>
          <span class="help-wide"><b>Screenshots</b></span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span
          ></span>
          fills all five games from the Supreme League knockout matchup screen. One screenshot will
          do, or several taken while scrolling, as long as each team's cards show whole in at least
          one.
        </li>
        <li>
          A team can have fewer than five heroes. Each empty slot counts as weaker than the weakest
          recorded hero, with no upgrades.
        </li>
        <li>
          A mark next to the verdict warns where the records are thin, such as a hero with few
          recorded games. Such a hero counts as close to average.
        </li>
        <li>
          <b>Swap sides</b> swaps the two teams, and <b>Clear</b> empties every game.<span
            class="help-phone"
          >
            Both are under <span class="help-inline-btn"><IconMore :size="13" /></span>.</span
          >
        </li>
      </ul>
    </div>
  </section>

  <section id="hd-board" class="help-sec">
    <h2>Honor Duel grid</h2>
    <div class="help-grid">
      <HelpDuelPicture />
      <div class="help-side">
        <p class="help-lead">
          Plan an Honor Duel formation: heroes and Trial units at their tiers, with equipment and
          each side's artifact.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              In the Arena, open the <b>Honor Duel</b> tab. The grid changes to an Honor Duel grid
              of its own, and your Arena grid is kept. Pick the map in the menu
              <span class="help-wide">at the right end of the tabs</span
              ><span class="help-phone">above the grid</span>.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              Click a unit in <b>Units</b> to place it, or click an empty tile and pick from the
              list that pops up, where <b>Shop</b> and <b>Trial</b> choose what it lists.
            </span>
            <span class="help-touch">Tap an empty tile, then tap a unit in <b>Units</b>.</span>
          </li>
          <li>
            <span class="help-mouse">
              Hover over a placed hero to see its three controls. Click the <b>+</b> at the upper
              left to give it equipment, the <b>T</b> at the upper right to change it between a
              normal and a Trial copy, and the tier letter at the lower left to step through its
              tiers.
            </span>
            <span class="help-touch">
              Tap a placed hero. The row above it has its three controls: the tier letter steps
              through its tiers, <b>+</b> gives it equipment, and <b>T</b> changes it between a
              normal and a Trial copy.
            </span>
          </li>
          <li>
            <span>
              In <b>Artifacts</b>, <span class="help-mouse">click</span
              ><span class="help-touch">tap</span> an artifact to give it to your side, and a second
              one for the enemy. <span class="help-mouse">Click</span
              ><span class="help-touch">Tap</span> an artifact on the grid to change it or set its
              level.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          A side can hold one normal copy of a hero and several Trial copies. Celestial and Hypogean
          heroes and creatures come from Trial Cards only, so their <b>T</b> stays on.
        </li>
        <li>
          Copies of a hero on one side share a piece of equipment.
          <span class="help-mouse">
            A piece can also be dragged from <b>Equipment</b> onto a hero.
          </span>
        </li>
        <li>
          The badge next to each artifact shows that side's
          <RouterLink :to="guidePath('factions')">faction bonus</RouterLink>.
        </li>
        <li>
          <span class="help-mouse">
            Hover over a piece of equipment or an artifact to read its effect. Right-click any unit
            to see its skills, creatures included.
          </span>
          <span class="help-touch">
            Press and hold any unit to see its skills, creatures included.
          </span>
        </li>
        <li>
          With hero cards on under <b>Grid Info</b>, the cards below the grid have the same three
          controls.
        </li>
        <li><b>Link</b>, <b>Copy</b> and <b>Download</b> work as they do for the Arena grid.</li>
      </ul>
    </div>
  </section>

  <section id="hd-shop" class="help-sec">
    <h2>Honor Duel shop calculator</h2>
    <div class="help-grid">
      <HelpShopPicture />
      <div class="help-side">
        <p class="help-lead">
          Enter the Honor Duel shop in front of you and what you are looking for, and see what to do
          first.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              In the <b>Guide</b>, open the
              <RouterLink :to="HD_SHOP_PATH">Shop Calculator</RouterLink>.
            </span>
          </li>
          <li>
            <span>
              Set <b>Shop level</b> and your <b>Badges</b>. Turn on <b>Levels up next round</b> if
              the shop's level rises next round.
            </span>
          </li>
          <li>
            <span>
              <span class="help-mouse">Click</span><span class="help-touch">Tap</span> each of the
              eight cards and pick what it shows. Press a card's lock if you locked it, and pick
              <b>Bought</b> for a card you already bought. <b>Random</b> fills in an example shop.
            </span>
          </li>
          <li>
            <span>
              Under <b>Looking for</b>, add the heroes and equipment you are after. For a hero, set
              how many more copies you need.
            </span>
          </li>
          <li>
            <span>
              Press <b>Calculate</b>. Each target gets the move with the <b>Best chance</b> of
              finishing it this round and the move that costs the <b>Fewest badges</b> on average,
              and says when it is better to stop for the round.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          The answers show at once. A chance given as a range narrows over the next few seconds.
        </li>
        <li>
          <b>Recalculate with best</b> works the answers out again as if you had made the
          recommended move.
        </li>
        <li>
          <b>Your heroes</b> lists the heroes you would sell when a pack gives them, and the heroes
          you already have at Mythic.
        </li>
        <li>
          A card kept locked from a lower shop level shows that level.
          <span class="help-mouse">Click</span><span class="help-touch">Tap</span> the level to
          change it.
        </li>
        <li>
          <b>See the odds</b> lists what the shop can show at each shop level, and
          <RouterLink :to="HD_SHOP_PROBABILITY_PATH">How the odds work</RouterLink> explains the
          sums.
        </li>
      </ul>
    </div>
  </section>

  <section id="reference" class="help-sec">
    <h2>Quick reference</h2>
    <div class="help-grid">
      <div>
        <h3 class="help-col-h">Grid display</h3>
        <div class="help-rows">
          <HelpToggle label="Flat" />
          <p>View the map from straight above</p>
          <HelpToggle label="Invert" />
          <p>Flip the map around</p>
          <HelpToggle label="Team" />
          <p>Hide the enemy side, handy for screenshots</p>
          <HelpToggle label="Grid Info" split />
          <p>Show tile numbers, hero cards and levels, Placement tips and more on the grid</p>
          <HelpToggle label="Format" menu />
          <p>Play without seasonal content, or add a synergy hero</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">Hero levels</h3>
        <div class="help-rows">
          <UpgradePill :paragon="2" :refinement="1" />
          <p>
            <span class="help-mouse">Click a level to pick another.</span>
            <span class="help-touch">Tap a level to pick another.</span>
          </p>
          <span inert
            ><UpgradeDock><UpgradeLayerChips :lit="ATTR_PARAGON" /></UpgradeDock
          ></span>
          <p>With Grid Info hero cards on, this bar raises or maxes a whole side</p>
        </div>
        <h3 class="help-col-h">Keyboard</h3>
        <div class="help-rows">
          <span><kbd>Ctrl</kbd> <kbd>K</kbd></span>
          <p>
            Search heroes, phantimals, artifacts, Honor Duel and the guide from any page. On a Mac,
            it's
            <span class="help-keys"><kbd>⌘</kbd> <kbd>K</kbd>.</span>
          </p>
          <span><kbd>/</kbd></span>
          <p>Also opens the search</p>
          <span><kbd>Alt</kbd> <kbd>L</kbd></span>
          <p>Switch to the next language</p>
          <span><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></span>
          <p>In the Opening list, go to the step before or after</p>
          <span><kbd>Esc</kbd></span>
          <p>Close a popup</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">Side panel tabs</h3>
        <div class="help-rows">
          <span class="help-tab">Arena</span>
          <p>Five lists: Heroes, Seasonal, Charms, Maps and Opening</p>
          <span class="help-tab">Heroes</span>
          <p>All heroes, with filters for faction, class and mechanics</p>
          <span class="help-tab">Seasonal</span>
          <p>This season's phantimals and artifacts</p>
          <span class="help-tab">Charms</span>
          <p>This season's charms and the Mythic charm types</p>
          <span class="help-tab">Maps</span>
          <p>Pick another arena, or draw your own</p>
          <span class="help-tab">Opening</span>
          <p>What each hero does as the battle starts, step by step, on the Arena page</p>
          <span class="help-tab">Rosters</span>
          <p>Your heroes and their levels</p>
          <span class="help-tab">Honor Duel</span>
          <p>Honor Duel's units, artifacts and equipment, with a grid of its own</p>
          <span class="help-tab">Saved</span>
          <p>Your saved teams, on the <RouterLink to="/teams">Teams page</RouterLink></p>
        </div>
      </div>
    </div>
  </section>

  <section id="tips" class="help-sec">
    <h2>Tips and tricks</h2>
    <ul class="help-grid help-tips">
      <li>
        <IconSearch :size="18" />
        <span>Hover over a hero to see its faction, class, range and energy.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>
          With <b>Grid Info</b> on and <b>Placement tips</b> ticked in its menu,
          <span class="help-mouse">hover over</span><span class="help-touch">tap</span> one of your
          heroes to see why it stands well where it is: what its skills give and to whom, the side
          it leans to, and any tile that would suit it better, outlined in green.
        </span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>Hold <b>Shift</b> while right-clicking to get your browser's normal menu.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>Phantimals and artifacts show their skills the same way heroes do.</span>
      </li>
      <li>
        <IconBell :size="18" />
        <span>
          Some heroes pick a mode before battle, like Dunlingr and Natsu. A button on the hero shows
          its mode, and with <b>Skills</b> on its arrows take the mode's color.
          <span class="help-mouse">Click it to switch modes.</span>
          <span class="help-touch"
            >To switch, tap the hero, then the round button next to <b>Skills</b>.</span
          >
        </span>
      </li>
      <li>
        <IconLink :size="18" />
        <span>
          <b>Link</b> copies a link to everything on your grid, so friends see exactly what you see.
          <b>Copy</b> and <b>Download</b> save the grid as a picture.
        </span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>The pop-up hero list has its own roster menu at the top.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>
          In the Arena, the map menu <span class="help-wide">at the right end of the tabs</span
          ><span class="help-phone">above the grid</span> loads the Supreme League, Supreme Arena,
          Guild Duel and Treasure Rush maps, with their buff tiles. An icon at the top left shows
          any map-wide effect.
        </span>
      </li>
      <li>
        <IconFilter :size="18" />
        <span>
          The <b>Guide</b> has a
          <RouterLink :to="guidePath('mechanics')">Mechanics page</RouterLink> with every hero,
          phantimal, artifact and Honor Duel item for each mechanic. Pick two or more to see who has
          them all, or pick a hero or an item to see its mechanics.
        </span>
      </li>
      <li>
        <IconGlobe :size="18" />
        <span
          ><RouterLink to="/skills">Skill pages</RouterLink> can be read in 16 languages: heroes,
          phantimals, artifacts and Honor Duel. Use the menu at the top of the page.</span
        >
      </li>
      <li>
        <IconImage :size="18" />
        <span
          >The <RouterLink to="/teams">Teams page</RouterLink> has an <b>Image Stitcher</b
          ><span class="help-phone"
            >, under <span class="help-inline-btn"><IconMore :size="13" /></span>,</span
          >
          for joining screenshots into one picture.</span
        >
      </li>
      <li>
        <IconDownload :size="18" />
        <span>On the Teams page, each grid has its own copy and download buttons.</span>
      </li>
      <li>
        <IconSave :size="18" />
        <span>
          <b>Clear</b
          ><span class="help-phone"
            >, <span class="help-inline-btn"><IconTrash :size="13" /></span>,</span
          >
          empties the grids but keeps the team you loaded, so <b>Save</b> still updates it.
        </span>
      </li>
    </ul>
  </section>

  <p class="help-foot reading-meta">
    Something not working?
    <button type="button" class="link-button" @click="openContact">Send feedback</button>
  </p>
</template>
