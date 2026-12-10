const path = require('path');
const fs = require('fs');

const filePath = path.join('tohm-works.json');
const content = fs.readFileSync(filePath, 'utf8');

const JJ = JSON.parse(content);


JJ.forEach(w => {
    const TAGS = new Set();
    const ROLES = new Set();
    if(w.tags)
        w.tags.forEach(t => TAGS.add(t));
    if(w.people)
        w.people.forEach(p => p.functions.forEach(f => ROLES.add(f)))
    if(w.credits)
        console.warn("reste caca", w.title);
    w.tags = {technic: [], genre: [], domain: []}
    w.people = []
    TAGS.forEach(t => a = 1)
})

// fs.writeFileSync(destFile, content);


const mapTag = {
    "commercial": ["domain", "Commercial"],
    "videoclip": ["domain", "Videoclip"],
    "shortmovie": ["domain", "Shortmovie"],
    "indie": ["domain", "Indie"],

    "humour": ["genre", "Humour"],
    "fiction": ["genre", "Fiction"],

    "motiondesign": ["technic", "Motion Design"],
    "illustration": ["technic", "Illustration"],
    "animation": ["technic", "Animation"],
    "shooting": ["technic", "Shooting"],
    "vfx": ["technic", "VFX"],
    "3d": ["technic", "3D"],
    "liveaction": ["technic", "Live Action"],
    "2d": ["technic", "2D"],

    "voiceover": ["technic", "Voice Over"],
    "sounddesign": ["technic", "Sound Design"],
    "mix": ["technic", "Mix"],

    "miscellaneous": ["miscellaneous", "other"],
}

const mapRole = {
    "Scénario": "Script",
    "Illustration": "Illustration",
    "Animation": "Animation",
    "Sound design": "Sound Design",
    "Production": "Production",
    "Montage": "Editing",
    "Motion design": "Motion Design",
    "Chef opérateur": "Direction Of Photography",
    "Musique": "Music",
    "Watch maker": "Other",
    "3D": "3D",
    "VFX": "VFX",
    "Acteur": "Acting", "Actrice": "Acting",
    "Voix": "Voice",
    "Réalisation": "Direction",
    "Photo": "Photo",
    "Mix": "Mix",
    "Mastering": "ouaiMasterings",
    "Direction Artistique": "Art Direction",
    "Storyboard": "Storyboard",
    "Sound Design": "Sound Design",
}


const TAGS_ = [
  // domain
  'commercial',
  'shortmovie',
  'videoclip',
  'indie',

  // technic
  '2d',
  '3d',
  'animation',
  'motiondesign',
  'vfx',
  'liveaction',
  'illustration',
  'shooting',
  'sounddesign',
  'voiceover',
  'mix',

  // Genres
  'fiction',
  'humour',
  'documentary'

  // miscellaneous
]

const ROLES_ = [
  'Script',
  'Storyboard',
  'Art Direction',

  'Direction',
  'Production',

  'Direction Of Photography',
  'Photo',
  'Editing',

  'Illustration',
  'Animation',
  'Motion Design',
  '3D',
  'VFX',

  'Acting',
  'Voice',

  'Music',
  'Sound Design',
  'Mix',
  'Mastering',

  'Other'
]

const cTAGS = {
  format:    ['Commercial', 'Short Movie', 'Music Video', 'Indie'],
  technique: ['2D', '3D', 'Animation', 'Motion Design', 'VFX', 'Live Action', 'Illustration', 'Shooting'],
  audio:     ['Sound Design', 'Voice Over', 'Mix'],
  genre:     ['Fiction', 'Humour', 'Documentary'],
}

const cROLES = [
  'Script', 'Storyboard', 'Art Direction',
  'Directing', 'Production',
  'Cinematography', 'Photography', 'Editing',
  'Illustration', 'Animation', 'Motion Design', '3D', 'VFX',
  'Acting', 'Voice',
  'Music', 'Sound Design', 'Mix', 'Mastering',
  'Watchmaker',
]