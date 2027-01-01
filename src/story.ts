export const rooms = {
  bed: 'Bedroom',
  lounge: 'Living room',
  kitchen: 'Kitchen',
  street: 'Maple Street',
  mart: 'Mini-mart',
  shop: 'Bike shop',
}
export type Room = keyof typeof rooms
export const items = {
  string: 'String',
  magnet: 'Magnet',
  fishing: 'Magnet on string',
  tape: 'Recorder',
  chime: 'Till recording',
  cash: '£5 note',
  link: 'Chain link',
  tube: 'Inner tube & pump',
}
export type Item = keyof typeof items
export type State = {
  room: Room
  bag: Item[]
  cat: 'hidden' | 'following' | 'home'
  tyre: boolean
  chain: boolean
  asked?: boolean // Nell has said yes to the recording
  inspected?: Record<string, number>
  lightsOff?: Partial<Record<Room, boolean>>
  won: boolean
}
export const start = (): State => ({
  room: 'bed',
  bag: [],
  cat: 'hidden',
  tyre: false,
  chain: false,
  won: false,
})
export const names = { me: 'Jamie', kit: 'Kit', nell: 'Nell', gord: 'Gord', sol: 'Sol', mae: 'Mae' }
export type Speaker = keyof typeof names
export type Line = { who: Speaker; text: string; choices?: [string, () => Line | null][] }
const voices = {
  sol: [
    'Are you doing the sunset ride? I can save you a spot at the back.',
    'I saw your chain go. Something bounced straight down that drain outside your flat.',
    'My record is eight pizzas on one bike. Seven if you ask the customers.',
  ],
  mae: [
    'If you’re waiting for the bakery, you’re about six hours late.',
    'The baker’s gone on the sunset ride. Left me in charge of telling people he’s gone.',
    'A ginger cat? Try making a sound like a cash register. Works on my brother, too.',
  ],
  kit: [
    'Hear that purring? Please tell me it’s the telly.',
    'Under the sofa. I offered him tuna. He sent it back.',
    'The minute he hears that till at the mini-mart, he comes running. We could tape it.',
    'Here. Use the blank side. My band’s entire career is on the other one.',
    "Play him that recording. Let's see if he tips.",
    'I miss him already. He was doing the other half of the crossword.',
    "There's string on your desk. Tie it to that magnet on the fridge.",
  ],
  nell: [
    'Watch your step, love. I keep thinking Biscuit’s under my feet.',
    "Biscuit's gone missing. Five quid if you bring him home.",
    "Every time I open the till, he gets a treat. I've created a monster.",
    'Course you can record it. Best sound in the world, that.',
    "Biscuit! Where have you been? You've missed three lunches!",
    "Here's your fiver, love. He's already put in for overtime.",
    "He's asleep on the receipts. We're calling it a paperweight.",
    'Oi! You ask before you go recording my till, love.',
  ],
  gord: [
    'Hang on. Did you walk here? What happened to the bike?',
    'A fiver for a new tube. Tell you what, I’ll throw in the air.',
    "Try the mini-mart. There's a reward out for that ginger cat.",
    'Saw something shiny in the drain. Steel link, was it? Try a magnet.',
    'There you go. Take my pump too. Just bring it back before I retire.',
    'Fit the tube and the link at home. Then give those pedals a spin.',
    "No, I can't put it on your tab. You're sixteen. Your tab is a drawing.",
  ],
}

// Count inspections separately from progress. Puzzle actions and conversations
// always take precedence, even if Jamie has run out of things to say.
const observations: Record<string, string[]> = {
  skate: [
    'Four good wheels. Unfortunately, I’m banned from the sunset ride on this thing.',
    'I did a kickflip once. The board did something completely different.',
    'I once tried delivering soup on this. Once.',
  ],
  sunset: [
    'Kit painted that sunset.',
    'That purple bit is meant to be a mountain.',
    'I thought it was a very big tent.',
  ],
  vinyl: [
    'Kit’s first single. We bought all twelve copies.',
    'The B-side is the same song, but the drummer turns up.',
    'That’s my sneeze just before the chorus.',
  ],
  window: [
    'Look at that sunset. Even the chimney pots have gone pink.',
    'Best view’s from the bridge. Last one there buys the chips.',
    'I’d better get moving before the sun beats me to it.',
  ],
  flat: [
    'That’s our living room. It looks much tidier from out here.',
    'You can’t see the crumbs. That’s the trick.',
    'I should do all my tidying from the pavement.',
  ],
  plant: [
    'A birthday present from Gran. His name’s Alan.',
    'Alan’s been through three pots and a house move.',
    'He’s leaning towards the light. Show-off.',
  ],
  chair: [
    'My office chair. The office is also my bedroom.',
    'It goes all the way round in one push.',
    'Nearly all the way. The desk stops it.',
  ],
  lamp: [
    'Our reading lamp. Nobody reads here.',
    'Kit uses it as a spotlight for band practice.',
    'The audience is mostly moths.',
  ],
  sink: [
    'A sink full of invisible dishes. Mum must have got here first.',
    'The tap drips in time with the kitchen clock.',
    'Almost in time. That’s the problem.',
  ],
  cookbooks: [
    'Every recipe starts with a clean worktop. Ambitious.',
    'There’s a bookmark in the chapter on pancakes.',
    'It’s a pancake.',
  ],
  hydrant: [
    'A fire hydrant. Very popular with local dogs.',
    'Kit thinks they’re little parking meters for dogs.',
    'I’m not checking for loose change.',
  ],
  bin: [
    'I wonder what’s in there.',
    'Someone put a paper plane in here.',
    'It made it further than mine ever did.',
  ],
  cans: [
    'Emergency beans. A whole shelf should do it.',
    'Every tin has a serving suggestion. It’s toast.',
    'The value range just suggests a fork.',
  ],
  racer: [
    'A proper racing bike. Even the saddle looks fast.',
    'That frame weighs less than my school bag.',
    'It also costs more than our car.',
  ],
}
const followUps: Record<string, [string, string]> = {
  bed: ['I found a pair of jeans in there yesterday.', 'I was wearing them at the time.'],
  poster: ['The poster says all abilities welcome.', 'I hope that includes basic bike maintenance.'],
  coffee: [
    'That mug’s been there since Tuesday.',
    'We own eight coasters. They’re all under the short table leg.',
  ],
  sofa: [
    'The remote usually lives between these cushions.',
    'Found it. It’s for a telly we gave away in March.',
  ],
  cat: ['Biscuit just blinked at me. Slowly.', 'He seems to be waiting for his dinner bell.'],
  tv: ['That glacier’s moved a full centimetre since breakfast.', 'Hang on. Kit’s paused it.'],
  toast: ['There’s a setting for bagels.', 'We’ve never owned a bagel.'],
  fruit: ['They’re sold by weight. Even the wax one.', 'I’ll let someone else do the taste test.'],
  tools: [
    'The little one’s got its own hook.',
    'I’d put them in size order, but I’ve seen Gord argue with a spirit level.',
  ],
  desk: ['There’s a drawing of my dream bike in the margin.', 'The maths teacher gave it seven out of ten.'],
  fridge: ['Someone’s put an empty milk bottle back.', 'That someone was me.'],
  headphones: ['She’s halfway through a drum solo.', 'I’ll leave her to it.'],
  bakery: [
    'Look at those teeth marks on the right.',
    'That’s either a very big mouse or a very small horse.',
  ],
  laundry: ['On Tuesdays they wash your trainers.', 'On Wednesdays they apologise.'],
  west: ['I can hear a washing machine through that wall.', 'It’s trying to escape on the spin cycle.'],
  east: ['There’s a tiny gap in the gate.', 'I’d fit if I was a letter.'],
  drain: [
    'A teaspoon, a button and something that used to be a chip.',
    'I’m starting to regret looking in there.',
  ],
  bike: ['I could carry it round the route.', 'No. That’s how I got it home.'],
  till: ['There’s a biscuit tin under the counter.', 'Now I see why the cat likes it here.'],
}
export function interact(s: State, id: string, selected?: Item): Line {
  const facts = observations[id]
  if (selected || (!facts && !followUps[id])) return action(s, id, selected)
  const bag = s.bag
  const first: Line = facts ? { who: 'me', text: facts[0] } : action(s, id)
  if (
    bag !== s.bag ||
    first.choices ||
    first.who !== 'me' ||
    (id === 'cat' && (s.cat !== 'hidden' || bag.includes('chime'))) ||
    (id === 'till' && bag.includes('tape'))
  )
    return first
  const memory = (s.inspected ??= {})
  const context: Record<string, string> = {
    sofa: s.cat,
    till: s.cat,
    drain: s.chain || s.bag.includes('link') ? 'empty' : 'full',
    bike: String(s.tyre) + s.chain,
  }
  const key = id === 'window' ? s.room + '-window' : id + (context[id] ?? '')
  const n = memory[key] ?? 0
  memory[key] = Math.min(3, n + 1)
  if (!n) return first
  return {
    who: 'me',
    text: n >= 3 ? 'That’s it. I’m out of facts about that.' : facts ? facts[n] : followUps[id][n - 1],
  }
}

function action(s: State, id: string, selected?: Item): Line {
  const has = (v: Item) => s.bag.includes(v)
  const swap = (remove: Item[], add?: Item) => {
    s.bag = s.bag.filter((it) => !remove.includes(it))
    if (add && !has(add)) s.bag.push(add)
  }
  const say = (text: string): Line => ({ who: 'me', text })
  const npc = (who: Exclude<Speaker, 'me'>, i: number, choices?: Line['choices']): Line => ({
    who,
    text: voices[who][i],
    choices,
  })
  const bye: [string, () => null] = ['See you later.', () => null]
  const hint = () => npc('kit', 6)
  const ask = () => {
    s.asked = true
    return npc('nell', 3)
  }
  const call = () => {
    s.cat = 'following'
    swap(['chime'])
    return say('One ding and he’s glued to my ankles. Come on, Biscuit. Back to the mini-mart.')
  }
  const pay = () => {
    swap(['cash'], 'tube')
    return npc('gord', 4)
  }
  const reward = () => {
    s.cat = 'home'
    swap([], 'cash')
    return npc('nell', 5)
  }
  const fit = (part: Item) => {
    swap([part])
    if (part === 'link') s.chain = true
    else s.tyre = true
    if (s.chain && s.tyre) return say('Air in the tyre. Chain back on. I can still make the sunset ride!')
    return say(
      part === 'link'
        ? 'Click! The chain’s on. Still need to fix that flat.'
        : 'Pumped up and holding. Just the missing chain link now.',
    )
  }
  if (selected) {
    if ((id === 'string' && selected === 'magnet') || (id === 'magnet' && selected === 'string')) {
      swap(['string', 'magnet'], 'fishing')
      return say('A magnet on a string. Right, let’s go fishing.')
    }
    if (selected === 'fishing' && id === 'drain') {
      swap(['fishing'], 'link')
      return say('Got it! One chain link. Oh, that smell.')
    }
    if (selected === 'tape' && id === 'nell' && !s.asked) return ask()
    if (selected === 'tape' && id === 'till') {
      if (!s.asked) return npc('nell', 7)
      swap(['tape'], 'chime')
      return say('Got it. One perfect ding.')
    }
    if (selected === 'chime' && id === 'cat' && s.cat === 'hidden') return call()
    if (selected === 'chime' && id === 'sofa')
      return say('The cushions don’t look hungry. I should play it right by those little ears.')
    if (selected === 'cash' && id === 'gord') return pay()
    if ((selected === 'link' || selected === 'tube') && id === 'bike') return fit(selected)
    if (selected === 'magnet' && id === 'drain')
      return say('If I drop it, I’ll need another magnet. I need to tie something to it.')
    if (selected === 'string' && id === 'drain')
      return say('The chain link refuses to tie its own knot. What sticks to steel?')
    return say(
      {
        cash: 'I’ve got exactly five pounds. Best save it for the bike shop.',
        chime: 'No reaction. Clearly not hungry enough.',
        tape: 'Compelling audio, but I need the sound of a till.',
        tube: 'This belongs on my bike back in the bedroom.',
        link: 'That’s not my bike. Very few things are.',
        magnet: 'No attraction whatsoever.',
        string: 'An excellent way to get tied up in this for the rest of the afternoon.',
        fishing: 'No bites. Better try the drain on Maple Street.',
      }[selected],
    )
  }
  switch (id) {
    case 'desk':
      if (!has('string') && !has('fishing') && !has('link') && !s.chain) {
        swap([], 'string')
        return say('Oh, my kite string! Last time I used this, I lost a kite and a front tooth.')
      }
      return say('Homework. It’s been very patient. Another day won’t hurt.')
    case 'fridge':
      if (!has('magnet') && !has('fishing') && !has('link') && !s.chain) {
        swap([], 'magnet')
        return say('This magnet holds up six takeaway menus. It can handle a bike part.')
      }
      return say('The light comes on. The cake is still gone.')
    case 'bike': {
      if (s.chain && s.tyre) return say('Both wheels spin! Time to ride.')
      const choices: NonNullable<Line['choices']> = []
      if (has('tube')) choices.push(['Fit the tube and pump up the tyre.', () => fit('tube')])
      if (has('link')) choices.push(['Snap the link into the chain.', () => fit('link')])
      if (choices.length) choices.push(['Maybe later.', () => null])
      return {
        who: 'me',
        text: [
          !s.tyre && !has('tube') ? 'Flat tyre. I’ll need a new inner tube.' : '',
          !s.chain && !has('link') ? 'My chain link’s down the drain outside.' : '',
          choices.length ? 'Let’s get to work.' : '',
        ]
          .filter(Boolean)
          .join(' '),
        choices: choices.length ? choices : undefined,
      }
    }
    case 'kit': {
      const choices: NonNullable<Line['choices']> = []
      if (s.cat === 'hidden') {
        if (has('chime')) choices.push(['I got the sound of the till.', () => npc('kit', 4)])
        else if (has('tape')) choices.push(['What do I record again?', () => npc('kit', 2)])
        else
          choices.push([
            'How do I get Biscuit out?',
            () =>
              npc('kit', 2, [
                [
                  'Can I borrow your recorder?',
                  () => {
                    swap([], 'tape')
                    return npc('kit', 3)
                  },
                ],
                bye,
              ]),
          ])
        choices.push(['Where’s that noise coming from?', () => npc('kit', 1)])
      }
      choices.push(['Any ideas for fishing out a chain link?', hint], bye)
      return npc('kit', s.cat === 'hidden' ? 0 : 5, choices)
    }
    case 'sol':
      return npc('sol', 0, [
        ['Did you see where my chain link went?', () => npc('sol', 1)],
        ['How many pizzas fit on a bike?', () => npc('sol', 2)],
        bye,
      ])
    case 'mae':
      return npc('mae', 0, [
        ['Where’s the baker?', () => npc('mae', 1)],
        ...(s.cat === 'hidden' ? [['Seen a ginger cat?', () => npc('mae', 2)] as [string, () => Line]] : []),
        bye,
      ])
    case 'headphones':
      return say('I said hello. She nodded. Then she nodded another sixteen times, exactly on the beat.')
    case 'bakery':
      return say('Sold out. Even the sign has a bite out of it.')
    case 'laundry':
      return say('Closed for a spin class. I hope they mean bikes.')
    case 'west':
      return say('A dead end. Just me and a bin, waiting for a way out.')
    case 'east':
      return say('Locked tight. So much for my shortcut to the park.')
    case 'coffee':
      return say('Kit’s coffee. Strong enough to take the paint off my bike.')
    case 'sofa':
      return say(
        s.cat === 'hidden'
          ? 'Two lost buttons, a crisp and a warm patch. Something just sneezed underneath.'
          : 'One cushion is ninety percent ginger fur. I’m flipping it over.',
      )
    case 'cat':
      if (s.cat !== 'hidden')
        return say(
          s.cat === 'home'
            ? 'Biscuit is back on the payroll.'
            : 'He’s following me. I’d better take him to Nell at the mini-mart.',
        )
      if (has('chime')) return say('His ears are up. I should play him the recording from my bag.')
      return say(
        'Hello, Biscuit. I can see your whiskers. Biscuit won’t budge. Maybe Kit knows what makes him tick.',
      )
    case 'nell':
      if (s.cat === 'following')
        return npc('nell', 4, [
          ['One cat, slightly used. Was there a reward?', reward],
          ['Just let him finish his lap.', () => null],
        ])
      if (s.cat === 'home') return npc('nell', 6, [bye])
      return npc('nell', 0, [
        ...(has('tape') && !s.asked ? [['Can I record your till?', ask] as [string, () => Line]] : []),
        ['Where’s Biscuit gone?', () => npc('nell', 1)],
        ['How do you call him?', () => npc('nell', 2)],
        bye,
      ])
    case 'till':
      if (has('tape'))
        return say(
          s.asked
            ? 'Nell said yes. I just need the recorder from my bag.'
            : 'One ding from that and Biscuit comes running. I should ask Nell before I record it.',
        )
      return say(
        has('chime')
          ? 'Already got the ding. Time to play it to Biscuit in the living room.'
          : s.cat === 'home'
            ? 'A very small paw print on the cash key.'
            : 'That bell sounds like dinner to a certain cat. Kit has a tape recorder.',
      )
    case 'gord': {
      const choices: NonNullable<Line['choices']> = []
      if (has('cash')) choices.push(['Here’s £5 for the inner tube.', pay])
      else if (!has('tube') && !s.tyre)
        choices.push([
          'How much for a new tube?',
          () =>
            npc('gord', 1, [
              ['Where can I earn a fiver?', () => npc('gord', 2)],
              ['Put it on my tab?', () => npc('gord', 6)],
              bye,
            ]),
        ])
      else choices.push(['Where do I fit the parts?', () => npc('gord', 5)])
      choices.push(['Seen a little chain link anywhere?', () => npc('gord', 3)], bye)
      if (has('cash'))
        return { who: 'gord', text: 'Got that fiver? I’ve got just the tube for you.', choices }
      if (has('tube') || s.tyre) return { who: 'gord', text: 'How’s the repair going?', choices }
      return npc('gord', 0, choices)
    }
    case 'drain':
      if (has('fishing')) return interact(s, id, 'fishing')
      return say(
        s.chain || has('link')
          ? 'Just leaves and an alarming number of teaspoons.'
          : 'There’s the link! I can’t reach it. What if I tied a magnet to some string?',
      )
    case 'bed':
      return say('Mum calls it a duvet. I call it a very flat wardrobe.')
    case 'poster':
      return say('The Maple Street sunset ride. Tonight. My friends are saving me a spot.')
    case 'tv':
      return say('It’s a documentary about glaciers. I can catch up later.')
    case 'toast':
      return say('The toaster’s set to\u00a0“archaeological”.')
    case 'fruit':
      return say('One of these apples is wax. Nell won’t tell me which.')
    case 'tools':
      return say('Gord alphabetises his spanners. They’re all filed under S.')
    default:
      return say('Looks like it’s doing fine without me.')
  }
}

export function tasks(s: State): [boolean, string, string][] {
  const has = (v: Item) => s.bag.includes(v)
  return [
    [
      s.cat === 'home',
      'Earn £5',
      s.cat === 'following'
        ? 'Take Biscuit to Nell at the mini-mart.'
        : has('chime')
          ? 'Take the till recording from your bag and use it on the cat by the sofa.'
          : has('tape')
            ? s.asked
              ? 'Take the recorder from your bag and use it on the mini-mart till.'
              : 'Ask Nell at the mini-mart if you can record the till.'
            : 'Ask Kit in the living room how to coax out the missing cat.',
    ],
    [s.tyre || has('tube'), 'Buy an inner tube', 'Give your £5 to Gord at the bike shop.'],
    [
      s.chain || has('link'),
      'Recover the chain link',
      has('fishing')
        ? 'Fish in the street drain.'
        : has('magnet') && has('string')
          ? 'Select the magnet and string in your bag to combine them.'
          : 'Check the bedroom desk and the kitchen fridge.',
    ],
    [s.tyre && s.chain, 'Fix your bike', 'Click the bike in your bedroom to fit each part.'],
  ]
}
