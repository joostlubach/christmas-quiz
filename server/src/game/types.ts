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

// One photo of the story the host tells between the questions.
export interface Slide {
  imageUrl: string;
  caption?: string;
  // The group photo taken on the night, as Gemini made it (see /photo).
  groupPhoto?: boolean;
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

// Player orders one dish per course from a restaurant menu card. Dishes are
// indexed across all courses in order; `correctIndexes` holds the right dish
// of each course. Scored per course.
export interface MenuOrderQuestion extends QuestionBase {
  type: 'menu_order';
  menu: MenuCourse[];
  correctIndexes: number[];
}

// Player types a free answer. Nobody knows the right one beforehand: it's
// whatever the `answerFrom` player typed, or else what the host types in at
// the reveal. With a `rivalAnswerFrom`, the host instead picks between the
// two players' answers. Answers are only scored then.
export interface OpenAnswerQuestion extends QuestionBase {
  type: 'open_answer';
  // Set at the reveal; null when the host ruled that nobody gets points.
  correctAnswer?: string | null;
  // Avatar key of the player whose answer is the right one (e.g. the cook).
  answerFrom?: string;
  // Avatar key of a player who also claims to know the answer. Revealed after
  // the `answerFrom` one, then the host picks which counts (see RulingPick).
  rivalAnswerFrom?: string;
  // Taken off the `answerFrom` player's score when they don't answer.
  noAnswerPenalty?: number;
  // Other players whose answers are shown on the big screen too. Everyone
  // else's stays private.
  showAnswersOf?: string[];
}

// Whose answer the host rules correct, for an open question with a rival.
export const RULING_PICKS = ['answerFrom', 'rival', 'nobody'] as const;
export type RulingPick = (typeof RULING_PICKS)[number];

// Player types an answer in each of `boxes` boxes, scored right away against
// a fixed list, which may hold more right answers than there are boxes. Each
// right answer counts once.
export interface MultiTextQuestion extends QuestionBase {
  type: 'multi_text';
  boxes: number;
  correctAnswers: string[];
}

export interface MenuCourse {
  course: string;
  dishes: MenuDish[];
}

export interface MenuDish {
  name: string;
  description?: string;
}

// Player drags a token onto a canvas once per guessed occurrence; there's no
// running counter shown to them, just the pile of tokens they've dropped.
export interface DragCountQuestion extends QuestionBase {
  type: 'drag_count';
  dragLabel: string;
  correctCount: number;
  // Partial credit for guesses that are close: within `maxOff` of the right
  // count earns `share` (0-1) of the points. Tightest band first.
  nearMisses?: NearMiss[];
}

export interface NearMiss {
  maxOff: number;
  share: number;
}

// Player sorts the avatars of each group onto a podium in finishing order.
export interface PodiumOrderQuestion extends QuestionBase {
  type: 'podium_order';
  // Avatar keys per group, first place first.
  correctOrder: string[][];
  groupLabels: string[];
}

// Player drags and rotates pieces (an avatar in a go-kart, or lying on the
// ground) onto a map to sketch a situation. Scored per piece by how close it
// is to where it really was; how it's turned doesn't count.
export interface SituationSketchQuestion extends QuestionBase {
  type: 'situation_sketch';
  mapUrl: string;
  // Map width / height.
  aspectRatio: number;
  // The part of the map that's sketched on, zoomed in on once answering opens.
  zoom: MapArea;
  pieces: SketchPiece[];
  correctPlacements: SketchPlacement[];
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

// Where a piece's center is, in fractions of the zoomed area's width/height
// from its top left, and how far it's turned clockwise, in degrees (only for show).
export interface SketchPlacement {
  id: string;
  x: number;
  y: number;
  rotation: number;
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

// Lightning round: the photos show one after another, `photoTimeSec` each,
// and the player picks a floor for each while it shows. Only revealed at the
// end, all at once. Scored per photo.
export interface PhotoFloorsQuestion extends QuestionBase {
  type: 'photo_floors';
  floors: string[];
  photos: FloorPhoto[];
  photoTimeSec: number;
}

export interface FloorPhoto {
  imageUrl: string;
  // Index into `floors`.
  floor: number;
}

export interface Point {
  x: number;
  y: number;
}

// Player drags two control points to place a line that cuts the pictured
// object exactly in half by area. `rows` is a precomputed silhouette mask
// (see server/src/game/ham.ts) used only for server-side scoring -- never
// sent to clients.
export interface HamCutQuestion extends QuestionBase {
  type: 'ham_cut';
  imageUrl: string;
  rows: ([number, number] | null)[];
}

// Player draws freehand strokes over `imageUrl` trying to reproduce the marks
// visible in `revealImageUrl`. `marks` are the hand-traced true strokes (see
// server/src/game/bowie.ts), used only for server-side scoring.
export interface TraceMarksQuestion extends QuestionBase {
  type: 'trace_marks';
  imageUrl: string;
  revealImageUrl: string;
  aspectRatio: number;
  marks: Point[][];
}

// A spot on a map image, in fractions of its width/height from the top left.
export interface MapPin {
  label: string;
  icon: string;
  x: number;
  y: number;
  // Which side of the pin its label (and, for stops, the dropped avatars) goes.
  side?: 'left' | 'right';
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

// Player drags each person's avatar onto the map stop where they were.
// Scored per person placed at the right stop.
export interface TravelMapQuestion extends QuestionBase {
  type: 'travel_map';
  mapUrl: string;
  // Map width / height.
  aspectRatio: number;
  // Decorative pins (start and destination), not drop targets.
  landmarks: MapPin[];
  stops: MapPin[];
  // Avatar keys per stop, in the same order as `stops`.
  correctGroups: string[][];
}

// Estimation: player drags bills and coins into a vase, which shows the
// running total. Nothing comes back out. Amounts are in euro cents.
export interface MoneyVaseQuestion extends QuestionBase {
  type: 'money_vase';
  // Values of the bills and coins the player can drag, largest first.
  denominations: number[];
  correctCents: number;
}

// Player drags their own avatar onto the spot on the map where `answer` is.
// Scored by distance: full points within `fullPointsKm`, none beyond `zeroPointsKm`.
export interface MapPinQuestion extends QuestionBase {
  type: 'map_pin';
  mapUrl: string;
  // Map width / height.
  aspectRatio: number;
  mapWidthKm: number;
  answer: Point;
  fullPointsKm: number;
  zeroPointsKm: number;
}

// Player drags each baby to its family and ties the umbilical cord to the
// birth mother. Scored per baby: half for the family, half for the cord.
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

export type Question =
  | FamilyTreeQuestion
  | MultipleChoiceQuestion
  | MapPinQuestion
  | MoneyVaseQuestion
  | TravelMapQuestion
  | DragCountQuestion
  | PodiumOrderQuestion
  | SituationSketchQuestion
  | HamCutQuestion
  | MultiSelectQuestion
  | RankOrderQuestion
  | PriceMapQuestion
  | MenuOrderQuestion
  | OpenAnswerQuestion
  | MultiTextQuestion
  | TraceMarksQuestion
  | PhotoFloorsQuestion
  | NumberGuessQuestion
  | RouteBuildQuestion;

// Plain `Omit<Question, K>` doesn't distribute over the union and collapses
// to the shared shape, losing the type-specific fields -- this does.
export type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;

export interface PlayerAnswer {
  answeredAtMs: number;
  correct: boolean;
  pointsAwarded: number;
  // Meaning depends on the question type: option index for multiple_choice,
  // dragged-token count for drag_count, correct placements for podium_order,
  // guessed amount in cents for money_vase, distance in km for map_pin.
  value: number;
  // Where the avatar was dropped -- map_pin.
  point?: Point;
  // The dish indexes ordered -- menu_order; options ticked -- multi_select;
  // indexes of the correct answers typed -- multi_text; floor picked per
  // photo (-1 for none) -- photo_floors.
  selection?: number[];
  // What was typed -- open_answer; every box joined by " / " -- multi_text.
  text?: string;
  // The answer as given, to show one player's answer at the reveal.
  detail?: AnswerDetail;
}

export interface AnswerDetail {
  // Avatar keys per group -- podium_order; per stop -- travel_map.
  order?: string[][];
  placements?: SketchPlacement[];
  line?: { p1: Point; p2: Point };
  strokes?: Point[][];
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
  // Stand-in for everyone who didn't join a runthrough; answers randomly.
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

// Only one of these ever exists at a time -- a single reunion, played once.
export interface Room {
  hostToken: string;
  status: RoomStatus;
  questions: Question[];
  currentQuestionIndex: number;
  questionStartedAt: number | null;
  players: Record<string, Player>;
  createdAt: number;
  // A rehearsal: starting fills every free avatar with an NPC.
  runthrough?: boolean;
  // Each NPC's answer to the current question by player id, handed in once
  // its `answeredAtMs` has passed.
  npcAnswers?: Record<string, PlayerAnswer>;
  // At the reveal of an open question with a rival: the rival's answer is shown.
  rivalRevealed?: boolean;
  // The current slide of the deck (see deck.ts); -1 in the lobby.
  deckIndex: number;
}

// The category shows on its own splash screen instead.
export type HostQuestionView = DistributiveOmit<
  | (Omit<MultipleChoiceQuestion, 'correctIndex'> & { correctIndex?: number | number[] })
  | (Omit<DragCountQuestion, 'correctCount'> & { correctCount?: number })
  | (Omit<PodiumOrderQuestion, 'correctOrder'> & { groups: string[][]; correctOrder?: string[][] })
  | (Omit<SituationSketchQuestion, 'correctPlacements'> & { correctPlacements?: SketchPlacement[] })
  | Omit<HamCutQuestion, 'rows'>
  | (Omit<MultiSelectQuestion, 'correctIndexes'> & { correctIndexes?: number[] })
  | (Omit<RankOrderQuestion, 'items'> & { options: string[]; items?: RankItem[] })
  | (Omit<PriceMapQuestion, 'hotels'> & { hotels: Omit<PriceMapHotel, 'price'>[]; prices: number[]; correctPrices?: number[] })
  | (Omit<MenuOrderQuestion, 'correctIndexes'> & { correctIndexes?: number[] })
  | OpenAnswerQuestion
  | (Omit<MultiTextQuestion, 'correctAnswers'> & { correctAnswers?: string[] })
  | (Omit<TraceMarksQuestion, 'marks' | 'revealImageUrl'> & { revealImageUrl?: string })
  | (Omit<PhotoFloorsQuestion, 'photos'> & { photoUrls: string[]; correctFloors?: number[] })
  | (Omit<TravelMapQuestion, 'correctGroups'> & { people: string[]; correctGroups?: string[][] })
  | (Omit<MoneyVaseQuestion, 'correctCents'> & { correctCents?: number })
  | (Omit<MapPinQuestion, 'answer'> & { answer?: Point })
  | (Omit<NumberGuessQuestion, 'correctNumber'> & { correctNumber?: number })
  | (Omit<RouteBuildQuestion, 'routes'> & { routes?: number[][] })
  | (Omit<FamilyTreeQuestion, 'families'> & { families: Omit<Family, 'kids'>[]; babies: string[]; correctTies?: number[] }),
  'category' | 'story' | 'storyAfter'
>;

export interface HostGuess {
  playerId: string;
  name: string;
  avatar: string;
  value: number;
  correct: boolean;
  // What was typed -- open_answer and multi_text only.
  text?: string;
  // Where the avatar was dropped -- map_pin only.
  point?: Point;
  pointsAwarded: number;
}

// `intro` stands for the next question or act; `finale` for the final standings.
export type AfterReveal = 'story' | 'leaderboard' | 'intro' | 'finale';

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
  runthrough: boolean;
  answeredCount: number;
  // Only populated for multiple_choice and menu_order questions; for
  // photo_floors, how many got each photo right.
  optionCounts: number[];
  // Only populated for drag_count and podium_order questions once revealed.
  guesses: HostGuess[];
  // Where advancing from the reveal goes.
  afterReveal: AfterReveal;
  rivalRevealed: boolean;
  playerCount: number;
  players: LeaderboardEntry[];
  leaderboard: LeaderboardEntry[];
  // Standings at the previous ranking screen, on every ranking screen but the first.
  previousLeaderboard: LeaderboardEntry[] | null;
  // Reactions from the last few seconds, oldest first.
  reactions: Reaction[];
}

// The category shows on its own splash screen instead.
export type PlayerQuestionView = DistributiveOmit<
  | Omit<MultipleChoiceQuestion, 'correctIndex'>
  | Omit<DragCountQuestion, 'correctCount'>
  // Groups are sorted alphabetically so they don't leak the answer.
  | (Omit<PodiumOrderQuestion, 'correctOrder'> & { groups: string[][] })
  | Omit<SituationSketchQuestion, 'correctPlacements'>
  | Omit<HamCutQuestion, 'rows'>
  | Omit<MultiSelectQuestion, 'correctIndexes'>
  // Options are sorted alphabetically so they don't leak the answer.
  | (Omit<RankOrderQuestion, 'items'> & { options: string[] })
  | (Omit<PriceMapQuestion, 'hotels'> & { hotels: Omit<PriceMapHotel, 'price'>[]; prices: number[] })
  | Omit<MenuOrderQuestion, 'correctIndexes'>
  | Omit<OpenAnswerQuestion, 'correctAnswer'>
  | Omit<MultiTextQuestion, 'correctAnswers'>
  | Omit<TraceMarksQuestion, 'marks' | 'revealImageUrl'>
  | (Omit<PhotoFloorsQuestion, 'photos'> & { photoUrls: string[] })
  // People are sorted alphabetically so they don't leak the answer.
  | (Omit<TravelMapQuestion, 'correctGroups'> & { people: string[] })
  | Omit<MoneyVaseQuestion, 'correctCents'>
  | Omit<MapPinQuestion, 'answer'>
  | Omit<NumberGuessQuestion, 'correctNumber'>
  | Omit<RouteBuildQuestion, 'routes'>
  | (Omit<FamilyTreeQuestion, 'families'> & { families: Omit<Family, 'kids'>[]; babies: string[] }),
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
  hasAnswered: boolean;
  // An open_answer question that the host hasn't given the right answer for yet.
  awaitingGrading: boolean;
  lastResult: PlayerAnswer | null;
  // The player's own avatar key.
  avatar: string;
  // The correct option index, correct count or total placements, depending on question type.
  correctValue: number | null;
  score: number;
  rank: number;
  playerCount: number;
}
