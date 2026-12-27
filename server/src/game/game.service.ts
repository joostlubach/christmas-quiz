import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { RoomStore } from '../storage/store.interface';
import {
  isCorrectOption,
  newToken,
  scoreForAnswer,
  rankOptions,
  scoreRank,
} from './room.util';
import { sampleQuestions } from './questions.sample';
import { isHostPassword } from './host-password';
import { CATEGORIES } from './categories';
import { POINT_FACTORS } from './point-factors';
import { countCorrectPrices, priceOptions } from './price-map';
import { answerForNpcs, newNpc, planNpcAnswers } from './npc';
import { buildDeck, DeckSlide } from './deck';
import { DeckCard, deckCards } from './deck-cards';
import { cleanTopFive, groupTopFive, scoreTopFives, tallyTopFive, topFiveCandidates } from './top-five';
import { multiSelectTotal, scoreMultiSelect } from './multi-select';
import { scoreNumberGuess } from './number-guess';
import { correctSelection, countRightPlacements, familyNames, rightFamilies } from './family-tree';
import { scoreRoute } from './route-build';
import { scoreStopClock } from './stop-clock';
import { scorePour } from './pour';
import { countRightSwipes } from './swipe';
import { NO_GUESS, scoreTaboos, tallyTaboo, withoutConfession } from './taboo';
import { hostQuestionView } from './host-question';
import {
  AfterReveal,
  CategoryView,
  HostGuess,
  HostPlayerAnswer,
  HostRoomView,
  LeaderboardEntry,
  Player,
  PlayerQuestionView,
  PlayerRoomView,
  ReactionKind,
  Room,
  RoomStatus,
  SlideKind,
} from './types';

export class GameService {
  constructor(private readonly store: RoomStore) {}

  // With a room already there, this browser mirrors it. Only replaceRoom wipes it.
  async claimHost(password: string, origin?: string): Promise<{ hostToken: string }> {
    if (!isHostPassword(password, origin)) throw new ForbiddenException('Wrong password');
    const room = await this.store.get();
    if (room) return { hostToken: room.hostToken };
    return this.createRoom();
  }

  async replaceRoom(hostToken: string): Promise<{ hostToken: string }> {
    await this.requireHost(hostToken);
    return this.createRoom();
  }

  private async createRoom(): Promise<{ hostToken: string }> {
    const room = newRoom();
    await this.store.delete();
    await this.store.set(room);
    return { hostToken: room.hostToken };
  }

  async joinRoom(name: string, avatar: string): Promise<{ playerId: string; playerToken: string }> {
    await this.requireRoom();
    const id = newToken();
    const player: Player = {
      id,
      token: newToken(),
      name: name.trim().slice(0, 24) || 'Anonimo',
      avatar,
      score: 0,
      joinedAt: Date.now(),
      answers: {},
    };
    if (!(await this.store.addPlayer(player))) {
      throw new ForbiddenException('That avatar has already been picked');
    }
    return { playerId: id, playerToken: player.token };
  }

  // For runthroughs: stands in for a guest, answering randomly.
  async addNpc(hostToken: string): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (room.status !== 'lobby') throw new BadRequestException('The game has already started');
    const npc = newNpc(room);
    if (!npc) throw new BadRequestException('Everyone on the list has joined');
    if (!(await this.store.addPlayer(npc))) throw new BadRequestException('Somebody just joined as them, try again');
  }

  // Frees the guest up for a real player.
  async removeNpc(hostToken: string, playerId: string): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (room.status !== 'lobby') throw new BadRequestException('The game has already started');
    const player = room.players[playerId];
    if (!player?.npc) throw new NotFoundException('No such NPC');
    await this.store.removePlayer(player);
  }

  async startGame(hostToken: string): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (room.status !== 'lobby') return;
    if (room.questions.length === 0) throw new BadRequestException('There are no questions yet');
    this.enterSlide(room, 0);
    await this.store.set(room);
  }

  // `from` makes a double press (button plus space, or two quick presses)
  // advance only once: it's ignored unless the room is still in that status.
  async advance(hostToken: string, from?: RoomStatus): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (from && room.status !== from) return;

    if (room.status === 'lobby') return;
    if (room.status === 'intro') {
      room.status = 'question';
      // Already answered: it stays closed until the host restarts it.
      if (!hasAnswers(room)) this.openQuestion(room);
    } else if (room.status === 'question') {
      await this.reveal(room);
    } else {
      if (room.deckIndex + 1 < buildDeck(room.questions).length) this.enterSlide(room, room.deckIndex + 1);
    }
    await this.store.set(room);
  }

  // Has the question answered again: its answers are wiped, points included.
  async restartQuestion(hostToken: string): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (!(isReplay(room) || room.status === 'reveal') || !hasAnswers(room)) return;
    const question = room.questions[room.currentQuestionIndex];
    const answered = Object.values(room.players).filter((p) => p.answers[question.id]);
    await this.store.deleteAnswers(question.id, answered.map((p) => p.id));
    room.status = 'question';
    this.openQuestion(room);
    await this.store.set(room);
  }

  // Host shortcut: straight to a slide (zero-based). A question that was answered
  // before opens at its results.
  async goTo(hostToken: string, index: number): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (!buildDeck(room.questions)[index]) throw new BadRequestException('No such slide');
    this.enterSlide(room, index);
    if (room.status === 'intro' && hasAnswers(room)) room.status = 'reveal';
    await this.store.set(room);
  }

  // Host shortcut: a slide back or forward, a question counting as one. Back opens
  // a question at its results, or at its title if nobody has answered it.
  async step(hostToken: string, by: 1 | -1): Promise<void> {
    const room = await this.requireHost(hostToken);
    if (room.status === 'lobby') return;
    const rewinds = room.status === 'question' || (room.status === 'reveal' && !hasAnswers(room));
    const index = by < 0 && rewinds ? room.deckIndex : room.deckIndex + by;
    if (!buildDeck(room.questions)[index]) return;
    this.enterSlide(room, index);
    if (by < 0 && room.status === 'intro' && hasAnswers(room)) room.status = 'reveal';
    await this.store.set(room);
  }

  private openQuestion(room: Room) {
    room.questionStartedAt = Date.now();
    room.npcAnswers = planNpcAnswers(room, room.questions[room.currentQuestionIndex]);
  }

  private enterSlide(room: Room, index: number) {
    const slide = buildDeck(room.questions)[index];
    room.deckIndex = index;
    room.currentQuestionIndex = slide.question;
    if (slide.kind === 'question') {
      room.questionStartedAt = null;
      delete room.npcAnswers;
    }
    room.status = STATUS_OF[slide.kind];
  }

  // Hands in the NPC answers that are due, and closes answering once time is
  // up or everyone has answered. Runs lazily whenever anyone polls, so
  // there's no timer to keep on the server.
  private async settle(room: Room): Promise<void> {
    if (room.status !== 'question' || !room.questionStartedAt) return;
    const question = room.questions[room.currentQuestionIndex];
    const now = Date.now();
    const due = answerForNpcs(room, question, now - room.questionStartedAt);
    await Promise.all(due.map((entry) => this.store.addAnswer(entry)));
    const timeUp = now >= room.questionStartedAt + question.timeLimitSec * 1000 + LATE_ANSWER_GRACE_MS;
    const lastAnswerAt = allAnsweredAt(room);
    const allDone = lastAnswerAt !== null && now >= lastAnswerAt + ALL_ANSWERED_DELAY_MS;
    if (!timeUp && !allDone) return;
    await this.reveal(room);
    await this.store.set(room);
  }

  // On to the question's results.
  private async reveal(room: Room) {
    room.status = 'reveal';
    const question = room.questions[room.currentQuestionIndex];
    await Promise.all(answerForNpcs(room, question).map((entry) => this.store.addAnswer(entry)));
  }

  async submitAnswer(
    playerId: string,
    playerToken: string,
    answer: number | number[],
  ): Promise<void> {
    const room = await this.requireRoom();
    const player = room.players[playerId];
    if (!player || player.token !== playerToken) {
      throw new ForbiddenException('Unknown player');
    }
    const question = room.questions[room.currentQuestionIndex];
    if (!question || room.status !== 'question' || isReplay(room)) {
      throw new ForbiddenException('No question is active');
    }
    if (player.answers[question.id]) {
      return; // already answered, ignore repeats
    }

    const elapsedMs = Date.now() - (room.questionStartedAt ?? Date.now());
    let value: number;
    let correct: boolean;
    let pointsAwarded: number;
    let selection: number[] | undefined;

    if (question.type === 'price_map') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      selection = answer.slice(0, question.hotels.length);
      const total = question.hotels.length;
      value = countCorrectPrices(selection, question.hotels);
      correct = value === total;
      pointsAwarded =
        value > 0 ? scoreForAnswer(Math.round((question.points * value) / total), question.timeLimitSec, elapsedMs) : 0;
    } else if (question.type === 'rank_order') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      // Partial credit per item in (or next to) its right place.
      selection = answer.slice(0, question.items.length);
      const { share, exact } = scoreRank(selection, question.items);
      value = exact;
      correct = exact === question.items.length;
      pointsAwarded =
        share > 0 ? scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, elapsedMs) : 0;
    } else if (question.type === 'multi_select') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      // Partial credit per correctly-set checkbox (leaving a wrong one unchecked
      // counts too), or with `perHit`, per right one ticked.
      selection = answer;
      const scored = scoreMultiSelect(question, selection);
      value = scored.value;
      correct = scored.correct;
      pointsAwarded =
        scored.share > 0
          ? scoreForAnswer(Math.round(question.points * scored.share), question.timeLimitSec, elapsedMs)
          : 0;
    } else if (question.type === 'number_guess') {
      if (typeof answer !== 'number') throw new ForbiddenException('Wrong answer shape for this question');
      value = answer;
      const share = scoreNumberGuess(value, question.correctNumber, question.maxOff);
      correct = share === 1;
      pointsAwarded =
        share > 0 ? scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, elapsedMs) : 0;
    } else if (question.type === 'route_build') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      // A quarter off per mistake, on the closest right route.
      selection = answer.slice(0, ROUTE_MAX_STEPS);
      const { share, exact } = scoreRoute(selection, question.routes);
      value = exact;
      correct = share === 1;
      pointsAwarded =
        share > 0 ? scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, elapsedMs) : 0;
    } else if (question.type === 'family_tree') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      const total = correctSelection(question.families).length;
      selection = answer.slice(0, total);
      value = countRightPlacements(selection, question.families);
      correct = value === total;
      pointsAwarded =
        value > 0 ? scoreForAnswer(Math.round((question.points * value) / total), question.timeLimitSec, elapsedMs) : 0;
    } else if (question.type === 'top_five') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      selection = cleanTopFive(answer, topFiveCandidates(room).length);
      value = selection.length;
      // Depends on everyone's answers: see scoreTopFives.
      correct = false;
      pointsAwarded = 0;
    } else if (question.type === 'stop_clock') {
      if (typeof answer !== 'number') throw new ForbiddenException('Wrong answer shape for this question');
      value = answer;
      const scored = scoreStopClock(value, question);
      correct = scored.correct;
      // No time factor: being quick is the opposite of the point.
      pointsAwarded = Math.round(question.points * scored.share);
    } else if (question.type === 'pour') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      selection = answer.slice(0, question.ingredients.length);
      const scored = scorePour(selection, question.ingredients);
      value = Math.round(scored.share * 100);
      correct = scored.correct;
      pointsAwarded = scoreForAnswer(Math.round(question.points * scored.share), question.timeLimitSec, elapsedMs);
    } else if (question.type === 'swipe') {
      if (!Array.isArray(answer)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      const total = question.cards.length;
      selection = answer.slice(0, total);
      value = countRightSwipes(selection, question.cards);
      correct = value === total;
      pointsAwarded = scoreForAnswer(Math.round((question.points * value) / total), question.timeLimitSec, elapsedMs);
    } else if (question.type === 'taboo') {
      if (!Array.isArray(answer) || (answer[0] !== 0 && answer[0] !== 1)) {
        throw new ForbiddenException('Wrong answer shape for this question');
      }
      value = Math.max(NO_GUESS, answer[1] ?? NO_GUESS);
      selection = [answer[0], value];
      // Depends on everyone's answers: see scoreTaboos.
      correct = false;
      pointsAwarded = 0;
    } else {
      if (typeof answer !== 'number') throw new ForbiddenException('Wrong answer shape for this question');
      value = answer;
      if (value < 0 || value >= question.options.length) {
        throw new ForbiddenException('Invalid option');
      }
      correct = isCorrectOption(question.correctIndex, value);
      pointsAwarded = correct ? scoreForAnswer(question.points, question.timeLimitSec, elapsedMs) : 0;
    }
    pointsAwarded = scaledPoints(player, pointsAwarded);

    const saved = {
      value,
      answeredAtMs: elapsedMs,
      correct,
      pointsAwarded,
      ...(selection ? { selection } : {}),
    };
    // Only the answer itself is written, so answers arriving at the same time can't overwrite each other.
    await this.store.addAnswer({ playerId, questionId: question.id, answer: saved });
  }

  async react(playerId: string, playerToken: string, kind: ReactionKind): Promise<void> {
    // Only reads the room (to check who's reacting); the reaction itself is
    // stored separately so it never overwrites an answer saved meanwhile.
    const room = await this.requireRoom();
    const player = room.players[playerId];
    if (!player || player.token !== playerToken) {
      throw new ForbiddenException('Unknown player');
    }
    // Phones hide the buttons on other screens, but may not have caught up yet.
    if (room.status !== 'lobby' && playerStatus(room) !== 'reveal') return;
    await this.store.addReaction({
      id: newToken(),
      playerId,
      name: player.name,
      avatar: player.avatar,
      kind,
      at: Date.now(),
    });
  }

  async getHostView(hostToken: string): Promise<HostRoomView> {
    const room = await this.requireHost(hostToken);
    await this.settle(room);
    const since = Date.now() - REACTION_WINDOW_MS;
    const reactions = (await this.store.recentReactions()).filter((r) => r.at >= since);
    return { ...this.toHostView(room), reactions };
  }

  async getDeck(hostToken: string): Promise<DeckCard[]> {
    return deckCards((await this.requireHost(hostToken)).questions);
  }

  // Only once revealed, like everyone's guesses.
  async getPlayerAnswer(hostToken: string, playerId: string): Promise<HostPlayerAnswer> {
    const room = await this.requireHost(hostToken);
    const player = room.players[playerId];
    const question = room.questions[room.currentQuestionIndex];
    if (!player || !question) throw new NotFoundException('No such player or question');
    const revealed = room.status === 'reveal' || room.status === 'ended';
    if (question.type === 'taboo') throw new ForbiddenException("That's between them and Penny");
    return {
      playerId,
      name: player.name,
      avatar: player.avatar,
      answer: revealed ? player.answers[question.id] ?? null : null,
    };
  }

  async getPlayerView(playerId: string, playerToken: string): Promise<PlayerRoomView> {
    const room = await this.requireRoom();
    const player = room.players[playerId];
    if (!player || player.token !== playerToken) {
      throw new ForbiddenException('Unknown player');
    }
    await this.settle(room);
    return this.toPlayerView(room, player);
  }

  private toHostView(room: Room): HostRoomView {
    scoreTopFives(room);
    scoreTaboos(room);
    const deck = buildDeck(room.questions);
    const question = room.questions[room.currentQuestionIndex] ?? null;
    const revealed = room.status === 'reveal' || room.status === 'ended';
    const answeredCount = question
      ? Object.values(room.players).filter((p) => p.answers[question.id]).length
      : 0;
    // Only after the reveal, so the tallies give no hints to slower players.
    const optionCounts =
      !question || !revealed
        ? []
        : question.type === 'multiple_choice'
        ? question.options.map(
            (_, i) => Object.values(room.players).filter((p) => p.answers[question.id]?.value === i).length,
          )
        : question.type === 'price_map'
        ? question.hotels.map((hotel, h) => {
            const options = priceOptions(question.hotels);
            return Object.values(room.players).filter(
              (p) => options[p.answers[question.id]?.selection?.[h] ?? -1] === hotel.price,
            ).length;
          })
        : question.type === 'rank_order'
        ? question.items.map((item, place) => {
            const options = rankOptions(question.items);
            return Object.values(room.players).filter(
              (p) => options[p.answers[question.id]?.selection?.[place] ?? -1] === item.label,
            ).length;
          })
        : question.type === 'multi_select'
        ? question.options.map(
            (_, i) =>
              Object.values(room.players).filter((p) => p.answers[question.id]?.selection?.includes(i)).length,
          )
        : question.type === 'route_build'
        ? question.routes.map(
            (route) =>
              Object.values(room.players).filter((p) => {
                const built = p.answers[question.id]?.selection;
                return built?.length === route.length && route.every((step, i) => built[i] === step);
              }).length,
          )
        : question.type === 'family_tree'
        ? familyNames(question.families).babies.map(
            (_, b) =>
              Object.values(room.players).filter(
                (p) => rightFamilies(p.answers[question.id]?.selection ?? [], question.families)[b],
              ).length,
          )
        : question.type === 'top_five'
        ? tallyTopFive(room, question.id)
        : question.type === 'swipe'
        ? question.cards.map(
            (card, i) =>
              Object.values(room.players).filter((p) => p.answers[question.id]?.selection?.[i] === card.side).length,
          )
        : question.type === 'taboo'
        ? tallyTaboo(room, question.id)
        : [];
    const guesses: HostGuess[] =
      question && revealed
        ? Object.values(room.players)
            .filter((p) => p.answers[question.id])
            .map((p) => ({
              playerId: p.id,
              name: p.name,
              avatar: p.avatar,
              value: p.answers[question.id].value,
              correct: p.answers[question.id].correct,
              pointsAwarded: p.answers[question.id].pointsAwarded,
              ...(question.type === 'pour' ? { selection: p.answers[question.id].selection } : {}),
            }))
        : [];

    return {
      status: room.status,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: room.questions.length,
      questionStartedAt: room.questionStartedAt,
      question: hostQuestionView(question, revealed),
      category: categoryView(room),
      slide: room.status === 'story' ? deck[room.deckIndex]?.slide ?? null : null,
      deckIndex: room.deckIndex,
      deck: deck.map(({ kind, question }) => ({ kind, question })),
      answeredCount,
      optionCounts,
      candidates: question?.type === 'top_five' ? topFiveCandidates(room) : [],
      topFive: question?.type === 'top_five' && revealed ? groupTopFive(room, question.id) : [],
      guesses,
      afterReveal: afterReveal(deck[room.deckIndex + 1]),
      playerCount: Object.keys(room.players).length,
      players: Object.values(room.players).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score, npc: Boolean(p.npc) })),
      leaderboard: this.leaderboard(room),
      reactions: [],
    };
  }

  private toPlayerView(room: Room, player: Player): PlayerRoomView {
    scoreTopFives(room);
    scoreTaboos(room);
    const question = room.questions[room.currentQuestionIndex] ?? null;
    const status = playerStatus(room);
    const revealed = status === 'reveal' || status === 'ended';
    const board = this.leaderboard(room);
    const rank = board.findIndex((p) => p.id === player.id) + 1;

    let playerQuestion: PlayerQuestionView | null = null;
    if (question && status === 'question') {
      if (question.type === 'multiple_choice') {
        playerQuestion = {
          id: question.id,
          type: 'multiple_choice',
          title: question.title,
          text: question.playerText ?? question.text,
          options: question.options,
          imageUrl: question.imageUrl,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'price_map') {
        playerQuestion = {
          id: question.id,
          type: 'price_map',
          title: question.title,
          text: question.playerText ?? question.text,
          mapUrl: question.mapUrl,
          aspectRatio: question.aspectRatio,
          hotels: question.hotels.map(({ price: _, ...hotel }) => hotel),
          prices: priceOptions(question.hotels),
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'rank_order') {
        playerQuestion = {
          id: question.id,
          type: 'rank_order',
          title: question.title,
          text: question.playerText ?? question.text,
          options: rankOptions(question.items),
          topLabel: question.topLabel,
          bottomLabel: question.bottomLabel,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'multi_select') {
        playerQuestion = {
          id: question.id,
          type: 'multi_select',
          title: question.title,
          text: question.playerText ?? question.text,
          options: question.options,
          look: question.look,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'number_guess') {
        playerQuestion = {
          id: question.id,
          type: 'number_guess',
          title: question.title,
          text: question.playerText ?? question.text,
          maxOff: question.maxOff,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'route_build') {
        playerQuestion = {
          id: question.id,
          type: 'route_build',
          title: question.title,
          text: question.playerText ?? question.text,
          steps: question.steps,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'family_tree') {
        playerQuestion = {
          id: question.id,
          type: 'family_tree',
          title: question.title,
          text: question.playerText ?? question.text,
          ...familyNames(question.families),
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'top_five') {
        playerQuestion = {
          id: question.id,
          type: 'top_five',
          title: question.title,
          text: question.playerText ?? question.text,
          round: question.round,
          rounds: question.rounds,
          timeLimitSec: question.timeLimitSec,
          points: question.points,
        };
      } else if (question.type === 'stop_clock') {
          playerQuestion = {
            id: question.id,
            type: 'stop_clock',
            title: question.title,
            text: question.playerText ?? question.text,
            targetSec: question.targetSec,
            maxEarlySec: question.maxEarlySec,
            timeLimitSec: question.timeLimitSec,
            points: question.points,
          };
        } else if (question.type === 'pour') {
          playerQuestion = {
            id: question.id,
            type: 'pour',
            title: question.title,
            text: question.playerText ?? question.text,
            glassMl: question.glassMl,
            ingredients: question.ingredients.map(({ ml: _, ...ingredient }) => ingredient),
            timeLimitSec: question.timeLimitSec,
            points: question.points,
          };
        } else if (question.type === 'swipe') {
          playerQuestion = {
            id: question.id,
            type: 'swipe',
            title: question.title,
            text: question.playerText ?? question.text,
            sides: question.sides,
            cards: question.cards.map(({ name }) => name),
            timeLimitSec: question.timeLimitSec,
            points: question.points,
          };
        } else if (question.type === 'taboo') {
          playerQuestion = {
            id: question.id,
            type: 'taboo',
            title: question.title,
            text: question.playerText ?? question.text,
            maxOff: question.maxOff,
            extraNo: question.extraNo,
            round: question.round,
            rounds: question.rounds,
            timeLimitSec: question.timeLimitSec,
            points: question.points,
          };
        }
    }

    let correctValue: number | null = null;
    if (question && revealed) {
      if (question.type === 'multiple_choice') {
        correctValue = Array.isArray(question.correctIndex) ? question.correctIndex[0] : question.correctIndex;
      }
      else if (question.type === 'multi_select') correctValue = multiSelectTotal(question);
      else if (question.type === 'number_guess') correctValue = question.correctNumber;
      else if (question.type === 'route_build') correctValue = Math.max(...question.routes.map((r) => r.length));
      else if (question.type === 'family_tree') correctValue = correctSelection(question.families).length;
      else if (question.type === 'rank_order') correctValue = question.items.length;
      else if (question.type === 'price_map') correctValue = question.hotels.length;
      else if (question.type === 'swipe') correctValue = question.cards.length;
      else correctValue = 1;
    }

    const lastResult = (question && player.answers[question.id]) ?? null;

    return {
      status,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: room.questions.length,
      questionStartedAt: room.questionStartedAt,
      question: playerQuestion,
      revealedQuestion: status === 'reveal' ? hostQuestionView(question, true) : null,
      candidates: question?.type === 'top_five' ? topFiveCandidates(room) : [],
      topFive: question?.type === 'top_five' && revealed ? groupTopFive(room, question.id) : [],
      hasAnswered: question ? Boolean(player.answers[question.id]) : false,
      lastResult: lastResult && question?.type === 'taboo' ? withoutConfession(lastResult) : lastResult,
      avatar: player.avatar,
      correctValue,
      score: player.score,
      rank: rank || board.length,
      playerCount: board.length,
    };
  }

  private leaderboard(room: Room): LeaderboardEntry[] {
    return Object.values(room.players)
      .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }

  private async requireRoom(): Promise<Room> {
    const room = await this.store.get();
    if (!room) {
      throw new NotFoundException('The room has not been created yet');
    }
    return room;
  }

  async requireHost(hostToken: string): Promise<Room> {
    const room = await this.requireRoom();
    if (room.hostToken !== hostToken) {
      throw new ForbiddenException('Invalid host token');
    }
    return room;
  }
}

function newRoom(): Room {
  return {
    hostToken: newToken(),
    status: 'lobby',
    questions: sampleQuestions.map((q, i) => ({ ...q, id: `q${i}` })),
    currentQuestionIndex: -1,
    deckIndex: -1,
    questionStartedAt: null,
    players: {},
    createdAt: Date.now(),
  };
}

// Whether anyone has answered the current question.
function hasAnswers(room: Room): boolean {
  const question = room.questions[room.currentQuestionIndex];
  return Object.values(room.players).some((p) => p.answers[question.id]);
}

// On a question that has been answered before, and isn't restarted.
function isReplay(room: Room): boolean {
  return room.status === 'question' && room.questionStartedAt === null;
}

// Phones show a replayed question's results.
function playerStatus(room: Room): RoomStatus {
  return isReplay(room) ? 'reveal' : room.status;
}

// When the last player answered the current question, or null while some still haven't.
function allAnsweredAt(room: Room): number | null {
  const question = room.questions[room.currentQuestionIndex];
  const players = Object.values(room.players);
  if (!question || !room.questionStartedAt || players.length === 0) return null;
  let last = 0;
  for (const player of players) {
    const answer = player.answers[question.id];
    if (!answer) return null;
    last = Math.max(last, answer.answeredAtMs);
  }
  return room.questionStartedAt + last;
}

function scaledPoints(player: Player, points: number): number {
  return Math.round(points * (POINT_FACTORS[player.avatar] ?? 1));
}

function categoryView(room: Room): CategoryView | null {
  const key = room.questions[room.currentQuestionIndex]?.category;
  return (key && CATEGORIES[key as keyof typeof CATEGORIES]) || null;
}

function afterReveal(next: DeckSlide | undefined): AfterReveal {
  if (next?.kind === 'image') return 'story';
  if (next?.kind === 'final') return 'finale';
  return 'intro';
}

const STATUS_OF: Record<SlideKind, RoomStatus> = {
  act: 'category',
  'act-end': 'category',
  image: 'story',
  question: 'intro',
  final: 'ended',
};
const ROUTE_MAX_STEPS = 20;
// After everyone has answered, give the last one a moment to look up.
const ALL_ANSWERED_DELAY_MS = 2000;
// Answers auto-submitted by phones as their countdown hits zero still count.
const LATE_ANSWER_GRACE_MS = 1500;
// Reactions older than this aren't sent to the host anymore.
const REACTION_WINDOW_MS = 10_000;
