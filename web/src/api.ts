import {
  Avatar,
  HamLine,
  HostPlayerAnswer,
  HostRoomView,
  MultiSelectAnswer,
  PinAnswer,
  FloorsAnswer,
  GroupPhotoStatus,
  TextsAnswer,
  PlayerRoomView,
  QuestionInput,
  ReactionKind,
  RoomStatus,
  RulingPick,
  SketchAnswer,
  TextAnswer,
  TraceAnswer,
} from './types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message || `Request failed: ${res.status}`);
  }
  // POSTs that return nothing still come back 201, with an empty body.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// The session belongs to a room that's gone or was replaced.
export function isStaleSession(error: Error | null): boolean {
  return error instanceof ApiError && (error.status === 403 || error.status === 404);
}

export const api = {
  getQuestions() {
    return request<QuestionInput[]>('/questions');
  },

  getAvatars() {
    return request<Avatar[]>('/avatars');
  },

  addPlayer(hostToken: string, name: string, photo: Blob) {
    return request<Avatar>(`/avatars?token=${encodeURIComponent(hostToken)}&name=${encodeURIComponent(name)}`, {
      method: 'POST',
      body: photo,
      headers: { 'Content-Type': 'image/jpeg' },
    });
  },

  removePlayer(hostToken: string, key: string) {
    return request<void>(`/avatars/${encodeURIComponent(key)}?token=${encodeURIComponent(hostToken)}`, {
      method: 'DELETE',
    });
  },

  joinRoom(name: string, avatar: string) {
    return request<{ playerId: string; playerToken: string }>('/room/join', {
      method: 'POST',
      body: JSON.stringify({ name, avatar }),
    });
  },

  getPlayerView(playerId: string, token: string) {
    return request<PlayerRoomView>(
      `/room/state?playerId=${encodeURIComponent(playerId)}&token=${encodeURIComponent(token)}`,
    );
  },

  react(playerId: string, playerToken: string, kind: ReactionKind) {
    return request<void>('/room/react', {
      method: 'POST',
      body: JSON.stringify({ playerId, playerToken, kind }),
    });
  },

  submitAnswer(
    playerId: string,
    playerToken: string,
    answer: number | string[][] | SketchAnswer | HamLine | MultiSelectAnswer | TraceAnswer | TextAnswer | TextsAnswer | PinAnswer | FloorsAnswer,
  ) {
    let payload: object;
    if (Array.isArray(answer)) payload = { order: answer };
    else if (typeof answer !== 'object') payload = { value: answer };
    else if ('p1' in answer) payload = { line: answer };
    else if ('selected' in answer) payload = { multiSelect: answer.selected };
    else if ('strokes' in answer) payload = { strokes: answer.strokes };
    else if ('text' in answer) payload = { text: answer.text };
    else if ('texts' in answer) payload = { texts: answer.texts };
    else if ('pin' in answer) payload = { pin: answer.pin };
    else if ('floors' in answer) payload = { floors: answer.floors };
    else payload = { placements: answer.placements };
    return request<void>('/room/answer', {
      method: 'POST',
      body: JSON.stringify({ playerId, playerToken, ...payload }),
    });
  },

  ...hostApi('/room'),
};

// /runthrough: one slide on its own, `number` counting from 1.
export const runthroughApi = {
  getSlide(number: number) {
    return request<HostRoomView>(`/runthrough/${number}`);
  },
};

// The group photo: uploaded from /photo, shown on the last photo slide.
export const groupPhotoApi = {
  getStatus() {
    return request<GroupPhotoStatus>('/group-photo');
  },

  // Waits for Gemini, which takes a while.
  upload(photo: Blob) {
    return request<GroupPhotoStatus>('/group-photo', {
      method: 'POST',
      body: photo,
      headers: { 'Content-Type': photo.type },
    });
  },

  // A version made in Gemini's own site.
  uploadResult(photo: Blob) {
    return request<GroupPhotoStatus>('/group-photo/result', {
      method: 'POST',
      body: photo,
      headers: { 'Content-Type': photo.type },
    });
  },

  // Puts it on the big screen.
  accept() {
    return request<GroupPhotoStatus>('/group-photo/accept', { method: 'POST' });
  },

  retry() {
    return request<GroupPhotoStatus>('/group-photo/retry', { method: 'POST' });
  },

  imageUrl(version: number, original = false) {
    return `/api/group-photo/image?v=${version}${original ? '&original=1' : ''}`;
  },
};

// The big screen's calls.
function hostApi(base: '/room') {
  return {
    claimHost(password: string) {
      return request<{ hostToken: string }>(`${base}/claim`, { method: 'POST', body: JSON.stringify({ password }) });
    },

    // Replaces the current room.
    createRoom(token: string, runthrough = false) {
      return request<{ hostToken: string }>(
        `${base}?token=${encodeURIComponent(token)}${runthrough ? '&runthrough=1' : ''}`,
        { method: 'POST' },
      );
    },

    getPlayerAnswer(token: string, playerId: string) {
      return request<HostPlayerAnswer>(
        `${base}/answer?token=${encodeURIComponent(token)}&playerId=${encodeURIComponent(playerId)}`,
      );
    },

    getHostView(token: string) {
      return request<HostRoomView>(`${base}/host?token=${encodeURIComponent(token)}`);
    },

    startGame(token: string) {
      return request<void>(`${base}/start?token=${encodeURIComponent(token)}`, { method: 'POST' });
    },

    // `from` is the status being advanced out of, so a double press only advances once.
    advance(token: string, from: RoomStatus) {
      return request<void>(`${base}/advance?token=${encodeURIComponent(token)}&from=${from}`, { method: 'POST' });
    },

    goTo(token: string, index: number) {
      return request<void>(`${base}/goto?token=${encodeURIComponent(token)}&index=${index}`, { method: 'POST' });
    },

    grade(token: string, correctAnswer: string) {
      return request<void>(`${base}/grade?token=${encodeURIComponent(token)}`, {
        method: 'POST',
        body: JSON.stringify({ correctAnswer }),
      });
    },

    rule(token: string, pick: RulingPick) {
      return request<void>(`${base}/rule?token=${encodeURIComponent(token)}`, {
        method: 'POST',
        body: JSON.stringify({ pick }),
      });
    },

    // Back to the first question nobody has answered yet.
    resume(token: string) {
      return request<void>(`${base}/resume?token=${encodeURIComponent(token)}`, { method: 'POST' });
    },

    // To the final standings.
    finish(token: string) {
      return request<void>(`${base}/finish?token=${encodeURIComponent(token)}`, { method: 'POST' });
    },
  };
}
