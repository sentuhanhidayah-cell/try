
export type Dialect = 
  | 'Standard' 
  | 'Kelantan' 
  | 'Terengganu' 
  | 'Kedah' 
  | 'Negeri Sembilan' 
  | 'Johor' 
  | 'Sarawak' 
  | 'Sabah'
  | 'Manual';

export type AspectRatio = '1:1' | '9:16' | '16:9';

export type SubjectType = 'POV' | 'Model' | 'POV_Hand';

export type ActiveTab = 'Dashboard' | 'Creator' | 'CreateImage' | 'Gallery' | 'Theme' | 'Language';

export interface Scene {
  id: number;
  type: 'Hook' | 'Problem' | 'Climax' | 'Proof' | 'USP Product' | 'Urgency Call' | 'Solusi' | 'CTA';
  title: string;
  description?: string;
  mood?: string;
  visualPrompt: string;
  visualPromptBM?: string;
  dialogue: string;
  imageUrl?: string;
  videoUrl?: string;
  isGenerating?: boolean;
  isVideoGenerating?: boolean;
  videoOperationId?: string;
}

export interface StoryState {
  scenes: Scene[];
  isGeneratingAll: boolean;
}

export interface UserInput {
  style: string;
  subjectType: SubjectType;
  storyTheme: string;
  dialogueStyle: string;
  language: string;
  dialect: Dialect;
  aspectRatio: AspectRatio;
  instructions: string;
  photos: string[];
  sceneCount: 4 | 8;
  signboardText?: string;
  signboardStyle?: string;
  backgroundStyle?: string;
  isConsistencyLocked?: boolean;
}

export interface ImageMergeInput {
  productPhotos: string[];
  characterPhotos: string[];
  imageStyle: string;
  backgroundStyle: string;
  viewAngle: string;
  cameraView: string;
  aspectRatio: AspectRatio;
  numImages: number;
  instructions: string;
  initImage?: string;
  editInstructions?: string;
}

export interface SavedProject {
  id: string;
  timestamp: number;
  input: UserInput;
  scenes: Scene[];
}
