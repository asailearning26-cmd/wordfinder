// ------------------------------------------------------------
// AVATARS
// Five original cartoon heroes drawn as inline SVG, plus the things each one
// says. Every avatar has a closed mouth and an open "cheering" mouth; the
// open one is shown while the avatar has the .cheering class (see hero.css).
// ------------------------------------------------------------
(function (root) {

  const SHADOW = '<ellipse cx="60" cy="113" rx="28" ry="5" fill="#000" opacity="0.18"/>';

  const SVG = {

    ghost: `
      ${SHADOW}
      <ellipse cx="22" cy="76" rx="10" ry="6" transform="rotate(-28 22 76)" fill="#F3F0FF" stroke="#C9C1EE" stroke-width="2"/>
      <ellipse cx="98" cy="76" rx="10" ry="6" transform="rotate(28 98 76)" fill="#F3F0FF" stroke="#C9C1EE" stroke-width="2"/>
      <path d="M22 94 L22 56 C22 32 38 16 60 16 C82 16 98 32 98 56 L98 94 Q88.5 110 79 94 Q69.5 110 60 94 Q50.5 110 41 94 Q31.5 110 22 94 Z" fill="#F3F0FF" stroke="#C9C1EE" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 50 Q32 34 46 26" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>
      <ellipse cx="46" cy="54" rx="7" ry="9.5" fill="#2A2347"/>
      <ellipse cx="74" cy="54" rx="7" ry="9.5" fill="#2A2347"/>
      <circle cx="48.5" cy="50" r="2.6" fill="#fff"/><circle cx="76.5" cy="50" r="2.6" fill="#fff"/>
      <ellipse cx="36" cy="68" rx="6" ry="3.6" fill="#FF9BB5" opacity="0.55"/>
      <ellipse cx="84" cy="68" rx="6" ry="3.6" fill="#FF9BB5" opacity="0.55"/>
      <g class="mouth-closed"><path d="M52 70 Q60 78 68 70" stroke="#2A2347" stroke-width="3" stroke-linecap="round" fill="none"/></g>
      <g class="mouth-open"><ellipse cx="60" cy="74" rx="7" ry="8" fill="#2A2347"/><ellipse cx="60" cy="78" rx="4" ry="3" fill="#FF8FAF"/></g>`,

    cowboy: `
      ${SHADOW}
      <path d="M24 120 Q26 95 60 95 Q94 95 96 120 Z" fill="#3F7CC4" stroke="#2A4F82" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M38 93 L82 93 L60 114 Z" fill="#D64545" stroke="#9E2B2B" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="52" cy="99" r="1.8" fill="#fff"/><circle cx="68" cy="99" r="1.8" fill="#fff"/><circle cx="60" cy="106" r="1.8" fill="#fff"/>
      <circle cx="33" cy="70" r="5.5" fill="#F6CFA3" stroke="#D9A877" stroke-width="2"/>
      <circle cx="87" cy="70" r="5.5" fill="#F6CFA3" stroke="#D9A877" stroke-width="2"/>
      <ellipse cx="60" cy="68" rx="27" ry="28" fill="#F6CFA3" stroke="#D9A877" stroke-width="2.5"/>
      <circle cx="50" cy="66" r="3.3" fill="#2B2118"/><circle cx="70" cy="66" r="3.3" fill="#2B2118"/>
      <circle cx="51.2" cy="64.8" r="1.1" fill="#fff"/><circle cx="71.2" cy="64.8" r="1.1" fill="#fff"/>
      <ellipse cx="42" cy="76" rx="5" ry="3" fill="#F28B82" opacity="0.5"/>
      <ellipse cx="78" cy="76" rx="5" ry="3" fill="#F28B82" opacity="0.5"/>
      <g class="mouth-closed"><path d="M52 87 Q60 92 68 87" stroke="#8A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>
      <g class="mouth-open"><path d="M51 85 Q60 99 69 85 Z" fill="#7A2B25"/><ellipse cx="60" cy="91" rx="4" ry="2.4" fill="#F28B82"/></g>
      <path d="M45 80 Q53 73 60 78 Q67 73 75 80 Q68 85 60 81 Q52 85 45 80 Z" fill="#7A4A22"/>
      <ellipse cx="60" cy="48" rx="49" ry="11" fill="#9A6232" stroke="#6B4121" stroke-width="2.5"/>
      <path d="M36 48 Q33 14 60 14 Q87 14 84 48 Z" fill="#A66B37" stroke="#6B4121" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M45 19 Q60 28 75 19" stroke="#6B4121" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <rect x="35" y="37" width="50" height="9" fill="#7A2E22"/>
      <path d="M60 37.5 L61.9 41 L65.5 41.3 L62.8 43.7 L63.6 47 L60 45.2 L56.4 47 L57.2 43.7 L54.5 41.3 L58.1 41 Z" fill="#F4C542"/>`,

    knight: `
      ${SHADOW}
      <ellipse cx="25" cy="107" rx="17" ry="11" fill="#9FAAB9" stroke="#6B7787" stroke-width="2.5"/>
      <ellipse cx="95" cy="107" rx="17" ry="11" fill="#9FAAB9" stroke="#6B7787" stroke-width="2.5"/>
      <path d="M30 120 Q34 95 60 95 Q86 95 90 120 Z" fill="#B7C1CE" stroke="#6B7787" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M58 22 Q44 12 48 3 Q60 7 66 16 Q76 7 87 12 Q81 24 66 27 Z" fill="#D64545" stroke="#9E2B2B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M27 76 Q27 20 60 20 Q93 20 93 76 L93 90 Q60 105 27 90 Z" fill="#B7C1CE" stroke="#6B7787" stroke-width="3" stroke-linejoin="round"/>
      <path d="M37 42 Q43 29 55 27" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.7"/>
      <rect x="39" y="49" width="42" height="40" rx="17" fill="#F6CFA3" stroke="#6B7787" stroke-width="2.5"/>
      <circle cx="33" cy="78" r="2.6" fill="#6B7787"/><circle cx="87" cy="78" r="2.6" fill="#6B7787"/>
      <path d="M45 60 Q50 57 55 59" stroke="#3a2e22" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M75 60 Q70 57 65 59" stroke="#3a2e22" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <circle cx="51" cy="68" r="3.3" fill="#2B2118"/><circle cx="69" cy="68" r="3.3" fill="#2B2118"/>
      <circle cx="52.2" cy="66.8" r="1.1" fill="#fff"/><circle cx="70.2" cy="66.8" r="1.1" fill="#fff"/>
      <ellipse cx="44" cy="78" rx="4.5" ry="2.8" fill="#F28B82" opacity="0.5"/>
      <ellipse cx="76" cy="78" rx="4.5" ry="2.8" fill="#F28B82" opacity="0.5"/>
      <g class="mouth-closed"><path d="M53 80 Q60 86 67 80" stroke="#8A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>
      <g class="mouth-open"><path d="M51 79 Q60 94 69 79 Z" fill="#7A2B25"/><ellipse cx="60" cy="85" rx="4" ry="2.4" fill="#F28B82"/></g>`,

    dragon: `
      ${SHADOW}
      <g fill="#7BD88F" stroke="#2C8F4B" stroke-width="2.2" stroke-linejoin="round">
        <path d="M32 68 Q4 54 8 20 Q20 30 28 24 Q30 38 42 41 Q38 52 46 57 Z"/>
        <path d="M88 68 Q116 54 112 20 Q100 30 92 24 Q90 38 78 41 Q82 52 74 57 Z"/>
      </g>
      <path d="M52 36 L60 22 L68 36 Z" fill="#2C8F4B"/>
      <path d="M38 47 L28 16 L53 38 Z" fill="#FFE9B0" stroke="#D9B96A" stroke-width="2" stroke-linejoin="round"/>
      <path d="M82 47 L92 16 L67 38 Z" fill="#FFE9B0" stroke="#D9B96A" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="68" rx="35" ry="31" fill="#4CC16B" stroke="#2C8F4B" stroke-width="2.6"/>
      <ellipse cx="60" cy="87" rx="22" ry="14.5" fill="#9BEAAE" stroke="#2C8F4B" stroke-width="2"/>
      <ellipse cx="53" cy="84" rx="2.3" ry="3.2" fill="#1F6B3A"/><ellipse cx="67" cy="84" rx="2.3" ry="3.2" fill="#1F6B3A"/>
      <circle cx="45" cy="62" r="8.5" fill="#fff" stroke="#2C8F4B" stroke-width="1.8"/>
      <circle cx="75" cy="62" r="8.5" fill="#fff" stroke="#2C8F4B" stroke-width="1.8"/>
      <circle cx="46.5" cy="63" r="4.4" fill="#1B2A1F"/><circle cx="73.5" cy="63" r="4.4" fill="#1B2A1F"/>
      <circle cx="48" cy="61.2" r="1.6" fill="#fff"/><circle cx="75" cy="61.2" r="1.6" fill="#fff"/>
      <ellipse cx="33" cy="78" rx="5.5" ry="3.4" fill="#FF8FAF" opacity="0.45"/>
      <ellipse cx="87" cy="78" rx="5.5" ry="3.4" fill="#FF8FAF" opacity="0.45"/>
      <g class="mouth-closed"><path d="M50 94 Q60 99 70 94" stroke="#1F6B3A" stroke-width="2.8" stroke-linecap="round" fill="none"/></g>
      <g class="mouth-open">
        <ellipse cx="60" cy="95" rx="9.5" ry="6" fill="#7A1F2B"/>
        <path d="M52 99 Q45 111 55 118 Q55 108 61 110 Q65 117 72 108 Q70 104 68 99 Z" fill="#FF8A1F"/>
        <path d="M57 101 Q54 109 60 113 Q62 108 64 101 Z" fill="#FFD43B"/>
      </g>`,

    astronaut: `
      ${SHADOW}
      <path d="M22 120 Q24 94 60 94 Q96 94 98 120 Z" fill="#F3F5F9" stroke="#B9C0CE" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="48" y="101" width="24" height="13" rx="3.5" fill="#D9DFEA" stroke="#B9C0CE" stroke-width="1.5"/>
      <circle cx="54" cy="107.5" r="2.3" fill="#E5484D"/><circle cx="60" cy="107.5" r="2.3" fill="#4CAF50"/><circle cx="66" cy="107.5" r="2.3" fill="#3B82F6"/>
      <ellipse cx="60" cy="93" rx="25" ry="6" fill="#C9D0DD" stroke="#B9C0CE" stroke-width="2"/>
      <path d="M88 28 L95 11" stroke="#B9C0CE" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="95.5" cy="9.5" r="4.2" fill="#E5484D"/>
      <circle cx="60" cy="56" r="39" fill="#F3F5F9" stroke="#B9C0CE" stroke-width="3"/>
      <circle cx="21" cy="58" r="6.5" fill="#F5A623" stroke="#C77D0A" stroke-width="2"/>
      <circle cx="99" cy="58" r="6.5" fill="#F5A623" stroke="#C77D0A" stroke-width="2"/>
      <ellipse cx="60" cy="58" rx="29" ry="25" fill="#1E2A52" stroke="#8FA0C8" stroke-width="2.6"/>
      <path d="M38 47 Q44 38 57 35" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.6"/>
      <circle cx="75" cy="40" r="2.2" fill="#fff" opacity="0.6"/>
      <circle cx="50" cy="60" r="4.2" fill="#BFE9FF"/><circle cx="70" cy="60" r="4.2" fill="#BFE9FF"/>
      <ellipse cx="41" cy="68" rx="5" ry="3" fill="#FF9BB5" opacity="0.5"/>
      <ellipse cx="79" cy="68" rx="5" ry="3" fill="#FF9BB5" opacity="0.5"/>
      <g class="mouth-closed"><path d="M52 69 Q60 76 68 69" stroke="#BFE9FF" stroke-width="3" stroke-linecap="round" fill="none"/></g>
      <g class="mouth-open"><ellipse cx="60" cy="71" rx="6.5" ry="5.5" fill="#BFE9FF"/></g>`
  };

  const AVATARS = [
    { id: 'ghost',     label: 'Ghost',     placeholder: 'Boo' },
    { id: 'cowboy',    label: 'Cowboy',    placeholder: 'Tex' },
    { id: 'knight',    label: 'Knight',    placeholder: 'Sir Gwain' },
    { id: 'dragon',    label: 'Dragon',    placeholder: 'Ember' },
    { id: 'astronaut', label: 'Astronaut', placeholder: 'Nova' }
  ];

  // What each hero says. {name} is the player's hero name, {score} the round score.
  const SAYINGS = {
    ghost: {
      start:   ["Let's haunt this board, {name}!", "Boo! Let the word hunt begin!"],
      cheer:   ["You're spooktacular, {name}!", "Ooooh, you're on a roll!", "Keep floating through those letters!", "I'm boo-lieving in you!", "That's a-boo-solutely great!", "Haunting this board like a pro!"],
      found:   ["Boo-tiful word!", "Ooooh, nicely done!", "Spooky good, {name}!"],
      big:     ["Whoa, that gave me chills!", "A truly ghoulish find, {name}!"],
      longest: ["The longest one! Spook-tacular!", "The biggest word! Boo-yah!"],
      oops:    ["No worries, {name}, keep going!", "Even ghosts miss sometimes!"],
      hurry:   ["Hurry, {name}! Time is fading!", "Tick tock, the clock is spooky!"],
      endGood: ["Boo-tiful game, {name}! {score} points!", "Spooktacular! {score} points, {name}!"],
      endNone: ["Next time we'll haunt harder, {name}!"]
    },
    cowboy: {
      start:   ["Saddle up, {name}! Let's ride!", "Yeehaw! Time to round up words!"],
      cheer:   ["Yeehaw, {name}! Keep it up!", "You're quick on the draw!", "Well, I'll be! Nice work!", "That's the spirit, partner!", "You're the sheriff of this board!", "Ride 'em, {name}!"],
      found:   ["Yeehaw, nice word!", "Now that's a keeper!", "Good find, partner!"],
      big:     ["Hot diggity, what a word!", "That's a big'un, {name}!"],
      longest: ["Longest word in the county! Yeehaw!", "You wrangled the longest word!"],
      oops:    ["Easy there, partner. Try again!", "Even the best cowboys miss!"],
      hurry:   ["Clock's runnin', {name}! Giddy up!", "Time's burnin', partner!"],
      endGood: ["Mighty fine ridin', {name}! {score} points!", "Yeehaw! {score} points, partner!"],
      endNone: ["Next round's yours, partner!"]
    },
    knight: {
      start:   ["To battle, {name}! Find those words!", "Hark! The word quest begins!"],
      cheer:   ["Huzzah, {name}!", "A true word warrior!", "Onward, brave {name}!", "Your vocabulary is mighty!", "The realm is proud of you!", "Valiant work, keep going!"],
      found:   ["Huzzah, a fine word!", "Well fought, {name}!", "A noble find!"],
      big:     ["By my sword, what a word!", "Magnificent, {name}!"],
      longest: ["The longest word in the kingdom!", "A legendary word! Huzzah!"],
      oops:    ["Fear not, {name}! Try again!", "A knight never gives up!"],
      hurry:   ["Quickly, {name}! The hour grows late!", "Time runs short, brave knight!"],
      endGood: ["A glorious quest, {name}! {score} points!", "Huzzah! {score} points, {name}!"],
      endNone: ["Rest, {name}. We ride again!"]
    },
    dragon: {
      start:   ["Time to ignite, {name}! Let's go!", "Roar! Let the word hunt begin!"],
      cheer:   ["You're on fire, {name}!", "Roar-some work!", "Keep that fire burning!", "Fiery words, {name}!", "You're blazing through this!", "Hot stuff! Keep going!"],
      found:   ["Roar-some word!", "Sizzling find, {name}!", "That's hot!"],
      big:     ["Whoa, that word is scorching!", "Fire-breathing good, {name}!"],
      longest: ["The longest word! Blaze of glory!", "The biggest one! ROAR!"],
      oops:    ["A little smoke, no fire. Try again!", "Shake it off, {name}. Keep burning!"],
      hurry:   ["The fire's fading, {name}! Hurry!", "Time's heating up! Faster!"],
      endGood: ["Scorching game, {name}! {score} points!", "Roar-some! {score} points, {name}!"],
      endNone: ["We'll light it up next time, {name}!"]
    },
    astronaut: {
      start:   ["Ready for liftoff, {name}!", "Mission start! Find those words!"],
      cheer:   ["Out of this world, {name}!", "Stellar work, keep orbiting!", "You're a word-space ace!", "Sky's the limit, {name}!", "Mission control is impressed!", "You're a shooting star!"],
      found:   ["Stellar word!", "Houston, we have a word!", "Great find, {name}!"],
      big:     ["Whoa, that word is astronomical!", "Out of this world, {name}!"],
      longest: ["Longest word in the galaxy!", "Mission accomplished: the biggest word!"],
      oops:    ["Small glitch, {name}. Try again!", "Recalculating... you've got this!"],
      hurry:   ["Oxygen's getting low, {name}! Hurry!", "The mission clock is ticking!"],
      endGood: ["Mission complete, {name}! {score} points!", "Stellar! {score} points, {name}!"],
      endNone: ["Next mission's yours, {name}!"]
    }
  };

  root.Avatars = {
    list: AVATARS,
    sayings: SAYINGS,
    get(id) { return AVATARS.find(a => a.id === id) || null; },
    // Markup for one avatar. `cls` is added to the <svg> element.
    svg(id, cls) {
      const body = SVG[id];
      if (!body) return '';
      const label = (AVATARS.find(a => a.id === id) || {}).label || id;
      return `<svg class="av av-${id} ${cls || ''}" viewBox="0 0 120 120" role="img" aria-label="${label}">${body}</svg>`;
    }
  };

})(window);
