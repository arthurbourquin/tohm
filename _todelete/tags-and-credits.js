const path = require('path');
const fs = require('fs');

const readFilePath = path.join('tohm-works_17.json');
const readFile = fs.readFileSync(readFilePath, 'utf8');
const writeFilePath = path.join('tohm-works_18.json');

const JJ = JSON.parse(readFile);

const TAGS = new Set();
const ROLES = new Set();

const TAGS_2 = [
    'Fiction', 'Humour', 'Fiction', 'Documentary', 'Commercial',
    'Short Movie', 'Music Video', 'Indie', 'Self Production', 'Festival',
    'Miscellaneous'
]
const tagMap = {
    "commercial"             : "Commercial",
    "motiondesign"           : null,
    "illustration"           : null,
    "animation"              : null,
    "shooting"               : null,
    "miscellaneous"          : "Miscellaneous",
    "vfx"                    : null,
    "humour"                 : "Humour",
    "3d"                     : null,
    "liveaction"             : null,
    "indie"                  : "Self Production",
    "2d"                     : null,
    "voiceover"              : null,
    "sounddesign"            : null,
    "shortmovie"             : "Short Movie",
    "fiction"                : "Fiction",
    "videoclip"              : "Music Video",
    "mix"                    : null,
}


const ROLES_2 = [
    'Script', 'Storyboard', 'Art Direction',
    'Directing', 'Production',
    'Cinematography', 'Photography', 'Editing',
    'Illustration', 'Animation', 'Motion Design', '2D', '3D', 'VFX',
    'Acting', 'Voice',
    'Music', 'Sound Design', 'Mix', 'Mastering',
    'Other'
]


const roleMap = {
    "Scénario"               : "Script",
    "Illustration"           : "Illustration",
    "Animation"              : "Animation",
    "Sound design"           : "Sound Design",
    "Production"             : "Production",
    "Montage"                : "Editing",
    "Motion design"          : "Motion Design",
    "Chef opérateur"         : "Diretor Of Photography",
    "Musique"                : "Music",
    "Watch maker"            : "Other",
    "3D"                     : "3D",
    "VFX"                    : "VFX",
    "Acteur"                 : "Acting",
    "Voix"                   : "Voice",
    "Actrice"                : "Acting",
    "Réalisation"            : "Directing",
    "Photo"                  : "Photography",
    "Mix"                    : "Mix",
    "Mastering"              : "Mastering",
    "Direction Artistique"   : "Art Direction",
    "Storyboard"             : "Storyboard",
    "Sound Design"           : "Sound Design",
}

JJ.forEach(w => {

    const tags = new Set();
    w.tags.forEach(t => {
        tags.add(tagMap[t]);
    });
    tags.delete(null);
    w.tags = [...tags];

    const credits = [];
    w.people.forEach(p => {
        if(p.name === "Tohm & Benohit") {
            for(const n of ["Tohm", "Benohit"]) {
                const c = {};
                c.name = n;
                c.role = [];
                p.functions.forEach(f => {
                    c.role.push(roleMap[f]);
                })
                credits.push(c);
            }
        } else {
            const c = {};
            c.name = p.name;
            c.role = [];
            p.functions.forEach(f => {
                c.role.push(roleMap[f]);
            })
            credits.push(c);
        }
    });
    w.credits = credits;
    delete w.people;
})


const rawOut = JSON.stringify(JJ, null, 4);
fs.writeFileSync(writeFilePath, rawOut, "utf8");









const mapTag_old = {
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
const mapRole_old = {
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
const ROLES_old = [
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


