// Where the room is: the lobby, then one status per kind of slide (see deck.ts):
// an act's title (category), a photo (story), a question (intro while it's read
// out, then question while answering), its results (reveal), the standings
// (leaderboard), and the final standings (ended).
export type RoomStatus = 'lobby' | 'category' | 'story' | 'intro' | 'question' | 'reveal' | 'leaderboard' | 'ended';

export type SlideKind = 'act' | 'image' | 'question' | 'results' | 'leaderboard';

export interface DeckEntry {
  kind: SlideKind;
  // The question it belongs to: an act's title belongs to the act's first.
  question: number;
  // On the last leaderboard: the final standings.
  final?: boolean;
}

export interface MultipleChoiceInput {
  type: 'multiple_choice';
  title: string;
  text: string;
  options: string[];
  // Several indexes when more than one answer counts.
  correctIndex: number | number[];
  imageUrl?: string;
  timeLimitSec: number;
  points: number;
}

// Order one dish per course. Dishes are indexed across all courses in order;
// `correctIndexes` holds the right dish of each course.
export interface MenuOrderInput {
  type: 'menu_order';
  title: string;
  text: string;
  playerText?: string;
  menu: MenuCourse[];
  correctIndexes: number[];
  timeLimitSec: number;
  points: number;
}

// Free text answer; the host types the right answer in at the reveal.
export interface OpenAnswerInput {
  type: 'open_answer';
  title: string;
  text: string;
  playerText?: string;
  timeLimitSec: number;
  points: number;
}

// A few free text answers, scored against a fixed list that may hold more
// right answers than there are boxes.
export interface MultiTextInput {
  type: 'multi_text';
  title: string;
  text: string;
  playerText?: string;
  boxes: number;
  correctAnswers: string[];
  timeLimitSec: number;
  points: number;
}

export interface MenuCourse {
  course: string;
  dishes: { name: string; description?: string }[];
}

export interface DragCountInput {
  type: 'drag_count';
  title: string;
  text: string;
  dragLabel: string;
  correctCount: number;
  // Within `maxOff` of the right count earns `share` (0-1) of the points.
  nearMisses?: { maxOff: number; share: number }[];
  timeLimitSec: number;
  points: number;
}

export interface PodiumOrderInput {
  type: 'podium_order';
  title: string;
  text: string;
  // Avatar keys per group, first place first.
  correctOrder: string[][];
  groupLabels: string[];
  timeLimitSec: number;
  points: number;
}

// Drag and rotate pieces onto a map to sketch a situation.
export interface SituationSketchInput {
  type: 'situation_sketch';
  title: string;
  text: string;
  playerText?: string;
  mapUrl: string;
  aspectRatio: number;
  zoom: MapArea;
  pieces: SketchPiece[];
  correctPlacements: SketchPlacement[];
  timeLimitSec: number;
  points: number;
}

export interface SketchPiece {
  id: string;
  kind: 'kart' | 'body';
  // Whose face is on it, if anyone's.
  avatar?: string;
  // Shown in the tray instead of the avatar's name.
  label?: string;
}

// In fractions of the map's width/height from the top left.
export interface MapArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Center in fractions of the zoomed area's width/height. Rotation (clockwise,
// in degrees) is only for show; it doesn't count for the score.
export interface SketchPlacement {
  id: string;
  x: number;
  y: number;
  rotation: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface HamCutInput {
  type: 'ham_cut';
  title: string;
  text: string;
  imageUrl: string;
  rows: ([number, number] | null)[];
  timeLimitSec: number;
  points: number;
}

export interface MultiSelectInput {
  type: 'multi_select';
  title: string;
  text: string;
  options: string[];
  correctIndexes: number[];
  perHit?: boolean;
  allCorrectBonus?: number;
  look?: 'coffin';
  timeLimitSec: number;
  points: number;
}

export interface NumberGuessInput {
  type: 'number_guess';
  title: string;
  text: string;
  playerText?: string;
  correctNumber: number;
  maxOff: number;
  timeLimitSec: number;
  points: number;
}

// `routes` are indexes into `steps`.
export interface RouteBuildInput {
  type: 'route_build';
  title: string;
  text: string;
  playerText?: string;
  steps: string[];
  routes: number[][];
  timeLimitSec: number;
  points: number;
}

export interface PriceMapInput {
  type: 'price_map';
  title: string;
  text: string;
  playerText?: string;
  mapUrl: string;
  aspectRatio: number;
  hotels: { name: string; price: number; x: number; y: number }[];
  timeLimitSec: number;
  points: number;
}

export interface RankOrderInput {
  type: 'rank_order';
  title: string;
  text: string;
  playerText?: string;
  // In the right order, first place first.
  items: { label: string; detail?: string }[];
  topLabel: string;
  bottomLabel: string;
  timeLimitSec: number;
  points: number;
}

export interface TraceMarksInput {
  type: 'trace_marks';
  title: string;
  text: string;
  playerText?: string;
  imageUrl: string;
  revealImageUrl: string;
  aspectRatio: number;
  marks: Point[][];
  timeLimitSec: number;
  points: number;
}

// Lightning round: photos shown `photoTimeSec` each; pick a floor for each.
export interface PhotoFloorsInput {
  type: 'photo_floors';
  title: string;
  text: string;
  playerText?: string;
  floors: string[];
  // `floor` indexes `floors`.
  photos: { imageUrl: string; floor: number }[];
  photoTimeSec: number;
  timeLimitSec: number;
  points: number;
}

// A spot on a map image, in fractions of its width/height from the top left.
export interface MapPin {
  label: string;
  icon: string;
  x: number;
  y: number;
  side?: 'left' | 'right';
}

export interface TravelMapInput {
  type: 'travel_map';
  title: string;
  text: string;
  playerText?: string;
  mapUrl: string;
  aspectRatio: number;
  landmarks: MapPin[];
  stops: MapPin[];
  // Avatar keys per stop, in the same order as `stops`.
  correctGroups: string[][];
  timeLimitSec: number;
  points: number;
}

// Estimation: drag bills and coins into a vase. Amounts in euro cents.
export interface MoneyVaseInput {
  type: 'money_vase';
  title: string;
  text: string;
  playerText?: string;
  denominations: number[];
  correctCents: number;
  timeLimitSec: number;
  points: number;
}

// Drag your own avatar to `answer` on the map; scored by distance in km.
export interface MapPinInput {
  type: 'map_pin';
  title: string;
  text: string;
  playerText?: string;
  mapUrl: string;
  aspectRatio: number;
  mapWidthKm: number;
  answer: Point;
  fullPointsKm: number;
  zeroPointsKm: number;
  timeLimitSec: number;
  points: number;
}

export interface Family {
  father: string;
  mothers: string[];
  // `birthMother` is an index into `mothers`.
  kids: { name: string; birthMother: number }[];
}

export interface FamilyTreeInput {
  type: 'family_tree';
  title: string;
  text: string;
  playerText?: string;
  families: Family[];
  timeLimitSec: number;
  points: number;
}

export type QuestionInput =
  | FamilyTreeInput
  | MultipleChoiceInput
  | MapPinInput
  | MoneyVaseInput
  | TravelMapInput
  | DragCountInput
  | PodiumOrderInput
  | SituationSketchInput
  | HamCutInput
  | MultiSelectInput
  | RankOrderInput
  | PriceMapInput
  | MenuOrderInput
  | OpenAnswerInput
  | MultiTextInput
  | TraceMarksInput
  | PhotoFloorsInput
  | NumberGuessInput
  | RouteBuildInput;

export interface SketchAnswer {
  placements: SketchPlacement[];
}

export interface HamLine {
  p1: Point;
  p2: Point;
}

export interface MultiSelectAnswer {
  selected: number[];
}

export interface TraceAnswer {
  strokes: Point[][];
}

export interface TextAnswer {
  text: string;
}

export interface TextsAnswer {
  texts: string[];
}

export interface PinAnswer {
  pin: Point;
}

// Floor index per photo, -1 for none.
export interface FloorsAnswer {
  floors: number[];
}

export type HostQuestionView = (
  | {
      id: string;
      type: 'multiple_choice';
      title: string;
      text: string;
      options: string[];
      imageUrl?: string;
      timeLimitSec: number;
      points: number;
      correctIndex?: number | number[];
    }
  | {
      id: string;
      type: 'menu_order';
      title: string;
      text: string;
      menu: MenuCourse[];
      timeLimitSec: number;
      points: number;
      correctIndexes?: number[];
    }
  | {
      id: string;
      type: 'open_answer';
      title: string;
      text: string;
      timeLimitSec: number;
      points: number;
      // Typed in by the host at the reveal; null when the host ruled that nobody gets points.
      correctAnswer?: string | null;
      // Avatar key of the player whose answer is the right one.
      answerFrom?: string;
      // Avatar key of a player who also claims to know it; the host picks whose answer counts.
      rivalAnswerFrom?: string;
      // Other players whose answers are shown on the big screen too.
      showAnswersOf?: string[];
    }
  | {
      id: string;
      type: 'multi_text';
      title: string;
      text: string;
      boxes: number;
      timeLimitSec: number;
      points: number;
      correctAnswers?: string[];
    }
  | {
      id: string;
      type: 'drag_count';
      title: string;
      text: string;
      dragLabel: string;
      timeLimitSec: number;
      points: number;
      correctCount?: number;
    }
  | {
      id: string;
      type: 'podium_order';
      title: string;
      text: string;
      groups: string[][];
      groupLabels: string[];
      timeLimitSec: number;
      points: number;
      correctOrder?: string[][];
    }
  | {
      id: string;
      type: 'situation_sketch';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      zoom: MapArea;
      pieces: SketchPiece[];
      timeLimitSec: number;
      points: number;
      correctPlacements?: SketchPlacement[];
    }
  | {
      id: string;
      type: 'ham_cut';
      title: string;
      text: string;
      imageUrl: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'multi_select';
      title: string;
      text: string;
      options: string[];
      perHit?: boolean;
      allCorrectBonus?: number;
      look?: 'coffin';
      timeLimitSec: number;
      points: number;
      correctIndexes?: number[];
      revealOrder?: number[];
    }
  | {
      id: string;
      type: 'number_guess';
      title: string;
      text: string;
      maxOff: number;
      timeLimitSec: number;
      points: number;
      correctNumber?: number;
    }
  | {
      id: string;
      type: 'family_tree';
      title: string;
      text: string;
      families: { father: string; mothers: string[] }[];
      // Alphabetical.
      babies: string[];
      timeLimitSec: number;
      points: number;
      // Per baby (see familyTree.ts), once revealed.
      correctTies?: number[];
    }
  | {
      id: string;
      type: 'route_build';
      title: string;
      text: string;
      steps: string[];
      timeLimitSec: number;
      points: number;
      routes?: number[][];
    }
  | {
      id: string;
      type: 'price_map';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      hotels: { name: string; x: number; y: number }[];
      // Cheapest first; answers are indexes into this.
      prices: number[];
      timeLimitSec: number;
      points: number;
      // Per hotel, once revealed.
      correctPrices?: number[];
    }
  | {
      id: string;
      type: 'rank_order';
      title: string;
      text: string;
      // Alphabetical; answers are indexes into this.
      options: string[];
      topLabel: string;
      bottomLabel: string;
      timeLimitSec: number;
      points: number;
      // The right order, once revealed.
      items?: { label: string; detail?: string }[];
    }
  | {
      id: string;
      type: 'trace_marks';
      title: string;
      text: string;
      imageUrl: string;
      aspectRatio: number;
      timeLimitSec: number;
      points: number;
      revealImageUrl?: string;
    }
  | {
      id: string;
      type: 'photo_floors';
      title: string;
      text: string;
      floors: string[];
      photoUrls: string[];
      photoTimeSec: number;
      timeLimitSec: number;
      points: number;
      correctFloors?: number[];
    }
  | {
      id: string;
      type: 'travel_map';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      landmarks: MapPin[];
      stops: MapPin[];
      people: string[];
      timeLimitSec: number;
      points: number;
      correctGroups?: string[][];
    }
  | {
      id: string;
      type: 'money_vase';
      title: string;
      text: string;
      denominations: number[];
      timeLimitSec: number;
      points: number;
      correctCents?: number;
    }
  | {
      id: string;
      type: 'map_pin';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      mapWidthKm: number;
      fullPointsKm: number;
      zeroPointsKm: number;
      timeLimitSec: number;
      points: number;
      answer?: Point;
    }
) & {
  // The short text players see; the host shows it everywhere but the intro.
  playerText?: string;
};

export interface HostGuess {
  playerId: string;
  name: string;
  avatar: string;
  value: number;
  correct: boolean;
  text?: string;
  // Where the avatar was dropped -- map_pin only.
  point?: Point;
  pointsAwarded: number;
}

export type ReactionKind = 'hohoho' | 'nonono' | 'jingle' | 'cracker' | 'bells' | 'rocket' | 'organ' | 'snowball' | 'merry';

export interface Reaction {
  id: string;
  playerId: string;
  name: string;
  avatar: string;
  kind: ReactionKind;
  at: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  score: number;
}

// One photo of the story the host tells between the questions.
export interface Slide {
  imageUrl: string;
  caption?: string;
  // The group photo taken on the night, as Gemini made it (see /photo).
  groupPhoto?: boolean;
}

export interface GroupPhotoStatus {
  // `review`: made, but not accepted on the phone yet; `ready`: accepted, on the big screen.
  state: 'none' | 'generating' | 'review' | 'failed' | 'ready';
  // Changes with every new image.
  version: number;
  error?: string;
}

// The current question's category.
export interface CategoryView {
  title: string;
  emoji: string;
  imageUrl?: string;
  videoUrl?: string;
  backdrop?: 'music';
}

// Whose answer the host rules correct, for an open question with a rival.
export type RulingPick = 'answerFrom' | 'rival' | 'nobody';

export interface HostRoomView {
  status: RoomStatus;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionStartedAt: number | null;
  question: HostQuestionView | null;
  category: CategoryView | null;
  // In `story`: the photo.
  slide: Slide | null;
  // Where the game is in the deck, and the deck itself.
  deckIndex: number;
  deck: DeckEntry[];
  // Starting fills every free avatar with a randomly scoring NPC.
  runthrough: boolean;
  answeredCount: number;
  optionCounts: number[];
  guesses: HostGuess[];
  afterReveal: 'story' | 'leaderboard' | 'intro' | 'finale';
  // At the reveal of an open question with a rival: the rival's answer is shown.
  rivalRevealed: boolean;
  playerCount: number;
  players: LeaderboardEntry[];
  leaderboard: LeaderboardEntry[];
  // Standings at the previous ranking screen, on every ranking screen but the first.
  previousLeaderboard: LeaderboardEntry[] | null;
  reactions: Reaction[];
}

export type PlayerQuestionView =
  | {
      id: string;
      type: 'multiple_choice';
      title: string;
      text: string;
      options: string[];
      imageUrl?: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'menu_order';
      title: string;
      text: string;
      menu: MenuCourse[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'open_answer';
      title: string;
      text: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'multi_text';
      title: string;
      text: string;
      boxes: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'drag_count';
      title: string;
      text: string;
      dragLabel: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'podium_order';
      title: string;
      text: string;
      groups: string[][];
      groupLabels: string[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'situation_sketch';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      zoom: MapArea;
      pieces: SketchPiece[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'ham_cut';
      title: string;
      text: string;
      imageUrl: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'multi_select';
      title: string;
      text: string;
      options: string[];
      look?: 'coffin';
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'number_guess';
      title: string;
      text: string;
      maxOff: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'family_tree';
      title: string;
      text: string;
      families: { father: string; mothers: string[] }[];
      // Alphabetical.
      babies: string[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'route_build';
      title: string;
      text: string;
      steps: string[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'price_map';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      hotels: { name: string; x: number; y: number }[];
      prices: number[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'rank_order';
      title: string;
      text: string;
      options: string[];
      topLabel: string;
      bottomLabel: string;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'trace_marks';
      title: string;
      text: string;
      imageUrl: string;
      aspectRatio: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'photo_floors';
      title: string;
      text: string;
      floors: string[];
      photoUrls: string[];
      photoTimeSec: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'travel_map';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      landmarks: MapPin[];
      stops: MapPin[];
      people: string[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'money_vase';
      title: string;
      text: string;
      denominations: number[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'map_pin';
      title: string;
      text: string;
      mapUrl: string;
      aspectRatio: number;
      mapWidthKm: number;
      fullPointsKm: number;
      zeroPointsKm: number;
      timeLimitSec: number;
      points: number;
    };

// One player's answer to the current question, for the host to show at the reveal.
export interface HostPlayerAnswer {
  playerId: string;
  name: string;
  avatar: string;
  answer: HostAnswer | null;
}

export interface HostAnswer {
  value: number;
  correct: boolean;
  pointsAwarded: number;
  // Dish indexes -- menu_order; options ticked -- multi_select; option indexes in order -- rank_order; floor per photo -- photo_floors.
  selection?: number[];
  // What was typed -- open_answer and multi_text.
  text?: string;
  // Where the avatar was dropped -- map_pin.
  point?: Point;
  // The answer as given. Missing for NPCs, which only make up a score.
  detail?: {
    // Avatar keys per group -- podium_order; per stop -- travel_map.
    order?: string[][];
    placements?: SketchPlacement[];
    line?: HamLine;
    strokes?: Point[][];
  };
}

export interface PlayerRoomView {
  status: RoomStatus;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionStartedAt: number | null;
  question: PlayerQuestionView | null;
  // Only at the question's results: the question with its right answer.
  revealedQuestion: HostQuestionView | null;
  hasAnswered: boolean;
  awaitingGrading: boolean;
  lastResult: HostAnswer | null;
  // The player's own avatar key.
  avatar: string;
  correctValue: number | null;
  score: number;
  rank: number;
  playerCount: number;
}

// Someone players can join as.
export interface Avatar {
  key: string;
  name: string;
}
