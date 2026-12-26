// Where the room is: the lobby, then one status per kind of slide (see deck.ts):
// an act's title or end (category), a photo (story), a question (intro while it's read
// out, then question while answering), its results (reveal), and the
// final standings (ended).
export type RoomStatus = 'lobby' | 'category' | 'story' | 'intro' | 'question' | 'reveal' | 'ended';

export type SlideKind = 'act' | 'act-end' | 'image' | 'question' | 'final';

export interface DeckEntry {
  kind: SlideKind;
  // The question it belongs to: an act's title belongs to the act's first, its end to the last.
  question: number;
}

// A slide in short, for its miniature.
export interface DeckCard extends DeckEntry {
  // The act's, or the question's.
  title: string;
  text?: string;
  slide?: Slide;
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

export interface Point {
  x: number;
  y: number;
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

export interface StopClockInput {
  type: 'stop_clock';
  title: string;
  text: string;
  playerText?: string;
  targetSec: number;
  maxEarlySec: number;
  timeLimitSec: number;
  points: number;
}

export interface PourInput {
  type: 'pour';
  title: string;
  text: string;
  playerText?: string;
  glassMl: number;
  ingredients: { name: string; color: string; ml: number }[];
  timeLimitSec: number;
  points: number;
}

export interface SwipeInput {
  type: 'swipe';
  title: string;
  text: string;
  playerText?: string;
  // Left, right.
  sides: [string, string];
  cards: { name: string; side: 0 | 1 }[];
  timeLimitSec: number;
  points: number;
}

export type QuestionInput =
  | StopClockInput
  | PourInput
  | SwipeInput
  | FamilyTreeInput
  | MultipleChoiceInput
  | MultiSelectInput
  | RankOrderInput
  | PriceMapInput
  | NumberGuessInput
  | RouteBuildInput;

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
      fathers: string[];
      // Both alphabetical.
      mothers: string[];
      babies: string[];
      timeLimitSec: number;
      points: number;
      // A flattened Placement (see familyTree.ts), once revealed.
      correctSelection?: number[];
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
      type: 'stop_clock';
      title: string;
      text: string;
      targetSec: number;
      maxEarlySec: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'pour';
      title: string;
      text: string;
      glassMl: number;
      ingredients: { name: string; color: string }[];
      timeLimitSec: number;
      points: number;
      // In ml per ingredient, once revealed.
      recipe?: number[];
    }
  | {
      id: string;
      type: 'swipe';
      title: string;
      text: string;
      // Left, right.
      sides: [string, string];
      cards: string[];
      timeLimitSec: number;
      points: number;
      // Per card, once revealed.
      correctSides?: number[];
    }
  | TabooView
  | TopFiveView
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
  pointsAwarded: number;
  // Only for a pour, to show everyone's glass.
  selection?: number[];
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

export interface RoomPlayer extends LeaderboardEntry {
  npc: boolean;
}

// Waiting for it, the photo, the credits (web/src/credits.yaml), and the photo with its caption.
export type GroupPhotoStep = 'waiting' | 'photo' | 'credits' | 'end';

// One photo of the story the host tells between the questions.
export interface Slide {
  imageUrl: string;
  caption?: string;
  // One of the closing slides around the group photo taken on the night (see /photo).
  groupPhoto?: GroupPhotoStep;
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
  answeredCount: number;
  optionCounts: number[];
  // Who can be picked, in a top five; `optionCounts` has their points.
  candidates: Candidate[];
  // Everyone's top five together, as indexes into `candidates`; only once revealed.
  topFive: number[];
  guesses: HostGuess[];
  afterReveal: 'story' | 'intro' | 'finale';
  playerCount: number;
  players: RoomPlayer[];
  leaderboard: LeaderboardEntry[];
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
      fathers: string[];
      // Both alphabetical.
      mothers: string[];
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
      type: 'stop_clock';
      title: string;
      text: string;
      targetSec: number;
      maxEarlySec: number;
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'pour';
      title: string;
      text: string;
      glassMl: number;
      ingredients: { name: string; color: string }[];
      timeLimitSec: number;
      points: number;
    }
  | {
      id: string;
      type: 'swipe';
      title: string;
      text: string;
      // Left, right.
      sides: [string, string];
      cards: string[];
      timeLimitSec: number;
      points: number;
    }
  | TabooView
  | TopFiveView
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
  // Options ticked -- multi_select; option indexes in order -- rank_order; and so on.
  selection?: number[];
}

export interface PlayerRoomView {
  status: RoomStatus;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionStartedAt: number | null;
  question: PlayerQuestionView | null;
  // Only at the question's results: the question with its right answer.
  revealedQuestion: HostQuestionView | null;
  // Who can be picked, in a top five.
  candidates: Candidate[];
  // Everyone's top five together, as indexes into `candidates`; only once revealed.
  topFive: number[];
  hasAnswered: boolean;
  lastResult: HostAnswer | null;
  // The player's own avatar key.
  avatar: string;
  correctValue: number | null;
  score: number;
  rank: number;
  playerCount: number;
}

// The minigame: everyone ranks their five favourite candidates.
export interface TopFiveView {
  id: string;
  type: 'top_five';
  title: string;
  text: string;
  // Which one it is, out of how many in a row.
  round: number;
  rounds: number;
  timeLimitSec: number;
  points: number;
}

// Everyone secretly says yes or no, then guesses how many said yes.
export interface TabooView {
  id: string;
  type: 'taboo';
  title: string;
  text: string;
  maxOff: number;
  // An extra answer next to yes and no, which counts as no.
  extraNo?: string;
  round: number;
  rounds: number;
  timeLimitSec: number;
  points: number;
}

export interface Candidate {
  avatar: string;
  name: string;
}

// Someone players can join as.
export interface Avatar {
  key: string;
  name: string;
}
