
import { Dialect, AspectRatio, Scene } from './types';

export const DIALECTS: Dialect[] = [
  'Standard',
  'Kelantan',
  'Terengganu',
  'Kedah',
  'Negeri Sembilan',
  'Johor',
  'Sarawak',
  'Sabah',
  'Manual'
];

export const ASPECT_RATIOS: AspectRatio[] = ['1:1', '9:16', '16:9'];

export const SCENE_MOODS = [
  { id: 'curiosity', label: 'Ingin Tahu', description: 'Buat orang tertanya-tanya', icon: '🤔' },
  { id: 'shock', label: 'Terkejut', description: 'Shocking / Alamak!', icon: '😱' },
  { id: 'emotional', label: 'Emosi', description: 'Menyentuh perasaan', icon: '🥺' },
  { id: 'funny', label: 'Lucu / Santai', description: 'Menghiburkan', icon: '😂' },
  { id: 'urgent', label: 'Mendesak', description: 'Jangan scroll! Penting!', icon: '🚨' },
  { id: 'professional', label: 'Profesional', description: 'Edukasi / Bisnes', icon: '💼' },
  { id: 'mystery', label: 'Misteri', description: 'Pelik / Rahsia', icon: '🕵️' },
  { id: 'controversy', label: 'Kontroversi', description: 'Berani / Provokatif', icon: '🔥' },
  { id: 'inspiration', label: 'Inspirasi', description: 'Naikkan semangat', icon: '✨' },
  { id: 'realistic', label: 'Realistik / Jujur', description: 'Terus terang', icon: '🤝' },
  { id: 'exclusive', label: 'Eksklusif', description: 'Rahsia istimewa', icon: '💎' },
  { id: 'challenge', label: 'Cabaran', description: 'Ajak penonton terlibat', icon: '🎯' },
  { id: 'before_after', label: 'Before-After', description: 'Tunjuk perubahan', icon: '🔄' },
  { id: 'sarcastic', label: 'Sarkastik / Perli', description: 'Sinis & Menarik', icon: '🙄' },
  { id: 'excited', label: 'Teruja / Hype', description: 'Tenaga Tinggi!', icon: '🤩' },
  { id: 'panic', label: 'Cemas / Panik', description: 'Aksi Kelam-kabut', icon: '😰' },
  { id: 'flexing', label: 'Sombong / Flex', description: 'Tunjuk Kemewahan', icon: '💅' },
  { id: 'shy', label: 'Malu-malu', description: 'Comel / Introvert', icon: '☺️' },
  { id: 'angry', label: 'Marah / Garang', description: 'Tegas & Serius', icon: '💢' },
  { id: 'sad', label: 'Sedih / Kesian', description: 'Minta Simpati', icon: '😢' },
  { id: 'relaxed', label: 'Santai Habis', description: 'Chill / Relaks', icon: '😴' }
];

export const DIALOGUE_STYLES = [
  "Santai & Casual (Natural)",
  "Brutally Honest (Tak Klise)",
  "Provokatif & Berani (Edgy)",
  "Slang TikTok / Gen-Z (Trending)",
  "Direct & Hype (Energetic)",
  "ASMR Whispering (Calm & Soft)",
  "Friendly / Bestie Style",
  "Deep & Storytelling (Puitis)",
  "Sarkastik & Kelakar (Witty)",
  "Humble & Authentic (Raw)",
  "Luxury / High-Class (Refined)",
  "Customer Support (Explainer)",
  "Technical & Detail Oriented",
  "POV: Ranting (Emotional)",
  "Retro TV Ad (Nostalgic)",
  "Professional & Minimalist",
  "Manual"
];

export const SCENE_TEMPLATES_8: Pick<Scene, 'id' | 'type' | 'title' | 'description'>[] = [
  { id: 1, type: 'Hook', title: 'The Hook', description: 'Grab attention in the first 3 seconds.' },
  { id: 2, type: 'Problem', title: 'The Pain Point', description: 'Address a relatable struggle.' },
  { id: 3, type: 'Climax', title: 'The Turning Point', description: 'Building tension to the solution.' },
  { id: 4, type: 'Proof', title: 'Social Proof', description: 'Testimonials or results.' },
  { id: 5, type: 'USP Product', title: 'Unique Selling Point', description: 'Why your product is different.' },
  { id: 6, type: 'Urgency Call', title: 'Scarcity / Urgency', description: 'Limited time or stock.' },
  { id: 7, type: 'Solusi', title: 'The Solution', description: 'Present the product/service.' },
  { id: 8, type: 'CTA', title: 'Call to Action', description: 'Direct instruction on what to do next.' }
];

export const SCENE_TEMPLATES_4: Pick<Scene, 'id' | 'type' | 'title' | 'description'>[] = [
  { id: 1, type: 'Hook', title: 'The Hook', description: 'Grab attention immediately.' },
  { id: 2, type: 'Problem', title: 'The Pain Point', description: 'Address the problem.' },
  { id: 3, type: 'Solusi', title: 'The Solution', description: 'Show the product solution.' },
  { id: 4, type: 'CTA', title: 'CTA Beg Kuning', description: 'Call to action with beg kuning.' }
];

export const IMAGE_STYLES = [
  "Imagen 4 Ultra (Next-Gen)",
  "Hyper-Realistic 8K Detail",
  "Cinematic Masterpiece",
  "Studio Editorial Photography",
  "Vintage Film (Kodak 400)",
  "3D Disney/Pixar Style",
  "Ghibli Aesthetic Anime",
  "Cyberpunk / Neon City",
  "Minimalist Scandinavian",
  "Magical Realism / Dreamy",
  "Moody Film Noir",
  "Pop Art / Bold Graphics",
  "Watercolor Masterpiece",
  "Sketch / Charcoal Art",
  "Street Style Photography",
  "High-Fashion Vogue Look",
  "Surreal & Mind-Bending",
  "Retro 90s TV Aesthetic",
  "TikTok Viral Visuals",
  "Manual"
];

export const SIGNBOARD_STYLES = [
  "None",
  "Neon Glow Display",
  "Rustic Vintage Wood",
  "Clean Modern LED",
  "Elegant 3D Gold",
  "Urban Graffiti Art",
  "Futuristic Hologram",
  "Minimalist Matte Black",
  "Retro Lightbox"
];

export const BACKGROUND_STYLES = [
  "Modern Living Room",
  "Minimalist Luxury Kitchen",
  "Professional Tech Studio",
  "Nature / Rainforest",
  "Beach / Tropical Resort",
  "Futuristic Laboratory",
  "Traditional Village (Kampung)",
  "Cozy Coffee Shop",
  "Luxury Executive Office",
  "Gym / Fitness Center",
  "Neon Gamer Setup",
  "Urban Street / Cityscape",
  "Infinite White Studio",
  "Cyberpunk Dark Alley",
  "Industrial Loft / Warehouse",
  "Zen Garden / Greenhouse",
  "Abstract Gradient",
  "Manual"
];

export const VIEW_ANGLES = [
  "Front View (Eye Level)",
  "Side View (45 degree Profile)",
  "Three-Quarter View (Classic)",
  "Top Down (Flat Lay)",
  "Bird's Eye View (Extreme High)",
  "Low Angle (Hero Shot)",
  "Worm's Eye View (Ground Level)",
  "Over the Shoulder (OTS)",
  "Dutch Angle (Tilted / Dramatic)",
  "Close-up Macro (Detail)",
  "Wide Angle (Environment)",
  "Center Symmetrical (Minimalist)",
  "Handheld Shaky (Vlog Style)",
  "Manual"
];

export const CAMERA_VIEWS = [
  "Extreme Close Up (Focus on detail)",
  "Close Up (Face or Product focus)",
  "Medium Close Up (Chest up)",
  "Medium Shot (Waist up)",
  "Medium Wide Shot (Knee up)",
  "Full Body Shot (Total character)",
  "Wide Landscape Shot (Environment)",
  "Extreme Wide Shot (Aerial/Setting)",
  "Macro Shot (Ultra detailed texture)",
  "American Shot (Mid-thigh up)",
  "Over-the-Shoulder (Dialogue focus)",
  "Point-of-View (Subject perspective)",
  "Manual"
];

export const STORY_THEMES = [
  "Situational POV (Relatable)",
  "ASMR & Sensory Experience",
  "Unboxing & First Impressions",
  "Myth Busting & Facts",
  "Day in the Life (Vlog Style)",
  "Cyberpunk / High-Tech CGI",
  "Minimalist 'Quiet Luxury'",
  "Street Interview Style",
  "Emotional & Heartwarming",
  "High-Energy Comedy",
  "Professional & Corporate",
  "Mysterious & Intriguing",
  "Inspirational Success Story",
  "Direct Selling / Hard Sell",
  "Soft Selling Storytelling",
  "Educational / How-to Guide",
  "Manual"
];
