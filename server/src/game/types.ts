// Where the room is: the lobby, then one status per kind of slide (see deck.ts):
// an act's title or end (category), a photo (story), a question, and the final
// standings (ended). A question is one slide in three parts: a, its title while
// it's read out (intro); b, answering (question); and c, its results (reveal).
export type RoomStatus = 'lobby' | 'category' | 'story' | 'intro' | 'question' | 'reveal' | 'ended';

export type SlideKind = 'act' | 'act-end' | 'image' | 'question' | 'final';

export interface DeckEntry {
  kind: SlideKind;
  // The question it belongs to: an act's title belongs to the act's first, its end to the last.
  question: number;
}

export interface Category {
  title: string;
  emoji: string;
  imageUrl?: string;
  // Played with sound instead of the image; the quiz music pauses for it.
  videoUrl?: string;
  // Decoration floating behind the big screen for the whole category.
  backdrop?: 'music';
}

// The current question's category.
export type CategoryView = Category;

// Waiting for it, the photo, the credits (web/src/credits.yaml), and the photo with its caption.
export type GroupPhotoStep = 'waiting' | 'photo' | 'credits' | 'end';

// One photo of the story the host tells between the questions.
export interface Slide {
  imageUrl: string;
  caption?: string;
  // One of the closing slides around the group photo taken on the night (see /photo).
  groupPhoto?: GroupPhotoStep;
}

interface QuestionBase {
  id: string;
  // Key into CATEGORIES (see categories.ts).
  category: string;
  title: string;
  text: string;
  // Shown on players' phones instead of `text` when set; the host always shows `text`.
  playerText?: string;
  // The slides shown before the question's intro, and after its reveal.
  story?: Slide[];
  storyAfter?: Slide[];
  timeLimitSec: number;
  points: number;
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple_choice';
  options: string[];
  // Several indexes when more than one answer counts (players still pick one).
  correctIndex: number | number[];
  // Optional photo shown above the options.
  imageUrl?: string;
}

// Like multiple_choice, but any number of options can be correct. Scored
// per-option (was each checkbox left as the player set it, right or wrong).
export interface MultiSelectQuestion extends QuestionBase {
  type: 'multi_select';
  options: string[];
  correctIndexes: number[];
  // Option indexes in the order the reveal lists them (correct ones, then
  // wrong ones, each in this order). Defaults to the options' own order.
  revealOrder?: number[];
  // Scored per right option ticked instead, every wrong one ticked cancelling
  // a right one out.
  perHit?: boolean;
  // Part of `points`, only for ticking exactly the right ones.
  allCorrectBonus?: number;
  // Phones show the options as names to drag into a coffin.
  look?: 'coffin';
}

// Estimation: player types a number. Full points when spot on, sliding down
// to nothing at `maxOff` off.
export interface NumberGuessQuestion extends QuestionBase {
  type: 'number_guess';
  correctNumber: number;
  maxOff: number;
}

// Player builds a route out of `steps`, each usable any number of times.
// Scored against the closest of the `routes`, per step in its right place.
export interface RouteBuildQuestion extends QuestionBase {
  type: 'route_build';
  steps: string[];
  // Indexes into `steps`; each route counts as right.
  routes: number[][];
}

// Player puts the items in order, e.g. hotels from most to least expensive.
// Phones show them alphabetically. Scored per item: full credit in the right
// place, half when one place off.
export interface RankOrderQuestion extends QuestionBase {
  type: 'rank_order';
  // In the right order, first place first.
  items: RankItem[];
  // What first and last place mean, e.g. "Most expensive" / "Cheapest".
  topLabel: string;
  bottomLabel: string;
}

export interface RankItem {
  label: string;
  // Shown next to it at the reveal, e.g. the price.
  detail?: string;
}

// Player drags each price onto the hotel pin it belongs to. Scored per hotel.
export interface PriceMapQuestion extends QuestionBase {
  type: 'price_map';
  mapUrl: string;
  aspectRatio: number;
  hotels: PriceMapHotel[];
}

export interface PriceMapHotel {
  name: string;
  // Euros per night.
  price: number;
  x: number;
  y: number;
  side?: 'left' | 'right';
}

// Player drags the parents and the baby to the right father, and ties the
// umbilical cord to the birth mother. Each parent, the baby and the cord are a
// quarter of the family's points.
export interface FamilyTreeQuestion extends QuestionBase {
  type: 'family_tree';
  families: Family[];
}

export interface Family {
  father: string;
  mothers: string[];
  // `birthMother` is an index into `mothers`.
  kids: { name: string; birthMother: number }[];
}

// The minigame: players rank their five favourite candidates (see
// top-five.ts), and score by how close they are to everyone's together.
export interface TopFiveQuestion extends QuestionBase {
  type: 'top_five';
  // Which one it is, out of how many in a row.
  round: number;
  rounds: number;
}

// Player stops a clock they can't see at `targetSec`. Past it scores nothing;
// before it, points slide down to nothing at `maxEarlySec` early. No time factor.
export interface StopClockQuestion extends QuestionBase {
  type: 'stop_clock';
  targetSec: number;
  maxEarlySec: number;
}

// Player mixes a drink by holding down bottles. The answer is ml per ingredient.
export interface PourQuestion extends QuestionBase {
  type: 'pour';
  glassMl: number;
  ingredients: PourIngredient[];
}

export interface PourIngredient {
  name: string;
  color: string;
  ml: number;
}

// Player swipes each card left (0) or right (1). Scored per card.
export interface SwipeQuestion extends QuestionBase {
  type: 'swipe';
  // Left, right.
  sides: [string, string];
  cards: SwipeCard[];
}

export interface SwipeCard {
  name: string;
  side: 0 | 1;
}

// Everyone secretly answers yes (1) or no (0), then guesses how many said yes
// (see taboo.ts). The answer is both, in that order.
export interface TabooQuestion extends QuestionBase {
  type: 'taboo';
  maxOff: number;
  // An extra answer next to yes and no, which counts as no.
  extraNo?: string;
  // Which one it is, out of how many in a row.
  round: number;
  rounds: number;
}

export interface Candidate {
  avatar: string;
  name: string;
}

export type Question =
  | FamilyTreeQuestion
  | MultipleChoiceQuestion
  | MultiSelectQuestion
  | RankOrderQuestion
  | PriceMapQuestion
  | NumberGuessQuestion
  | RouteBuildQuestion
  | TopFiveQuestion
  | StopClockQuestion
  | PourQuestion
  | SwipeQuestion
  | TabooQuestion;

// Plain `Omit<Question, K>` doesn't distribute over the union and collapses
// to the shared shape, losing the type-specific fields -- this does.
export type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;

export interface PlayerAnswer {
  answeredAtMs: number;
  correct: boolean;
  pointsAwarded: number;
  // The option index for multiple_choice, the number for number_guess, and
  // how many were right for the rest.
  value: number;
  // The answer as given, for the types that take a list of indexes.
  selection?: number[];
}

// One player's answer to the current question, for the host to show at the reveal.
export interface HostPlayerAnswer {
  playerId: string;
  name: string;
  avatar: string;
  answer: PlayerAnswer | null;
}

export interface Player {
  id: string;
  token: string;
  name: string;
  avatar: string;
  score: number;
  joinedAt: number;
  answers: Record<string, PlayerAnswer>;
  // Added by the host in the lobby; answers randomly.
  npc?: boolean;
}

export const REACTION_KINDS = ['hohoho', 'nonono', 'jingle', 'cracker', 'bells', 'rocket', 'organ', 'snowball', 'merry'] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

// A player's reaction, shown and heard on the big screen for a moment.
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

// Only one of these ever exists at a time -- a single reunion, played once.
export interface Room {
  hostToken: string;
  status: RoomStatus;
  questions: Question[];
  currentQuestionIndex: number;
  // Null in `question` when it was answered before: closed until the host restarts it.
  questionStartedAt: number | null;
  players: Record<string, Player>;
  createdAt: number;
  // Each NPC's answer to the current question by player id, handed in once
  // its `answeredAtMs` has passed.
  npcAnswers?: Record<string, PlayerAnswer>;
  // The current slide of the deck (see deck.ts); -1 in the lobby.
  deckIndex: number;
}

// The category shows on its own splash screen instead.
export type HostQuestionView = DistributiveOmit<
  | (Omit<MultipleChoiceQuestion, 'correctIndex'> & { correctIndex?: number | number[] })
  | (Omit<MultiSelectQuestion, 'correctIndexes'> & { correctIndexes?: number[] })
  | (Omit<RankOrderQuestion, 'items'> & { options: string[]; items?: RankItem[] })
  | (Omit<PriceMapQuestion, 'hotels'> & { hotels: Omit<PriceMapHotel, 'price'>[]; prices: number[]; correctPrices?: number[] })
  | (Omit<NumberGuessQuestion, 'correctNumber'> & { correctNumber?: number })
  | (Omit<RouteBuildQuestion, 'routes'> & { routes?: number[][] })
  | (Omit<FamilyTreeQuestion, 'families'> & { fathers: string[]; mothers: string[]; babies: string[]; correctSelection?: number[] })
  | StopClockQuestion
  | (Omit<PourQuestion, 'ingredients'> & { ingredients: Omit<PourIngredient, 'ml'>[]; recipe?: number[] })
  | (Omit<SwipeQuestion, 'cards'> & { cards: string[]; correctSides?: number[] })
  | TabooQuestion
  | TopFiveQuestion,
  'category' | 'story' | 'storyAfter'
>;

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

// `intro` stands for the next question or act; `finale` for the final standings.
export type AfterReveal = 'story' | 'intro' | 'finale';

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
  // How many picked each option, or got each part right, or each candidate's points in a top five; only once revealed.
  optionCounts: number[];
  // Who can be picked, in a top five.
  candidates: Candidate[];
  // Everyone's top five together, as indexes into `candidates`; only once revealed.
  topFive: number[];
  // Only once revealed.
  guesses: HostGuess[];
  // Where advancing from the reveal goes.
  afterReveal: AfterReveal;
  playerCount: number;
  players: RoomPlayer[];
  leaderboard: LeaderboardEntry[];
  // Reactions from the last few seconds, oldest first.
  reactions: Reaction[];
}

// The category shows on its own splash screen instead.
export type PlayerQuestionView = DistributiveOmit<
  | Omit<MultipleChoiceQuestion, 'correctIndex'>
  | Omit<MultiSelectQuestion, 'correctIndexes'>
  // Options are sorted alphabetically so they don't leak the answer.
  | (Omit<RankOrderQuestion, 'items'> & { options: string[] })
  | (Omit<PriceMapQuestion, 'hotels'> & { hotels: Omit<PriceMapHotel, 'price'>[]; prices: number[] })
  | Omit<NumberGuessQuestion, 'correctNumber'>
  | Omit<RouteBuildQuestion, 'routes'>
  | (Omit<FamilyTreeQuestion, 'families'> & { fathers: string[]; mothers: string[]; babies: string[] })
  | StopClockQuestion
  | (Omit<PourQuestion, 'ingredients'> & { ingredients: Omit<PourIngredient, 'ml'>[] })
  | (Omit<SwipeQuestion, 'cards'> & { cards: string[] })
  | TabooQuestion
  | TopFiveQuestion,
  'category' | 'story' | 'storyAfter'
>;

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
  lastResult: PlayerAnswer | null;
  // The player's own avatar key.
  avatar: string;
  // The correct option index, correct count or total placements, depending on question type.
  correctValue: number | null;
  score: number;
  rank: number;
  playerCount: number;
}
