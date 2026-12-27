// Traced from web/public/images/route-map-route1.svg and route-map.svg; one route per variant of the directions question.
export const ROUTE_MAP: RouteMap = {
  image: '/images/route-map.jpg',
  width: 1200,
  height: 1053,
  places: [
    { name: 'Taboo', icon: '🚲', x: 813.3, y: 357.2 },
    { name: 'Church', icon: '⛪', x: 351.4, y: 532.7 },
  ],
  routes: [
    {
      points: [
        [814.5, 357], [810.5, 369.5], [746, 355], [644, 287.5], [609.5, 306.5], [595.4, 314.1],
        [578, 323.5], [573.5, 330.5], [567, 333.5], [445.5, 221], [438.4, 213.9], [422.5, 198],
        [300, 269.5], [293.2, 273.7], [255, 297], [123.5, 371], [126.3, 378.2], [130, 387.5],
        [140.5, 399.5], [201.5, 362.5], [206, 371], [358.5, 523.5], [351.5, 532.5],
      ],
      stops: [
        { at: 1, kind: 'turn' }, { at: 3, kind: 'turn' }, { at: 5, kind: 'cross' }, { at: 7, kind: 'turn' },
        { at: 10, kind: 'cross' }, { at: 11, kind: 'turn' }, { at: 13, kind: 'cross' }, { at: 15, kind: 'turn' },
        { at: 16, kind: 'cross' }, { at: 18, kind: 'turn' }, { at: 19, kind: 'turn' }, { at: 22, kind: 'arrive' },
      ],
    },
    {
      points: [
        [813.5, 357], [809.5, 369.5], [745, 355], [643, 287.5], [608.5, 306.5], [594.4, 314.1],
        [577, 323.5], [572.5, 330.5], [572.5, 339], [762, 514], [693, 641], [688.9, 648.4],
        [614, 783.5], [360.5, 526.5], [351.5, 532.5],
      ],
      stops: [
        { at: 1, kind: 'turn' }, { at: 3, kind: 'turn' }, { at: 5, kind: 'cross' }, { at: 7, kind: 'turn' },
        { at: 9, kind: 'turn' }, { at: 11, kind: 'cross' }, { at: 12, kind: 'turn' }, { at: 14, kind: 'arrive' },
      ],
    },
    {
      points: [
        [813.5, 357], [809.5, 369.5], [994.5, 409], [974.5, 515], [972.8, 522.8], [936.5, 695],
        [693, 641], [688.8, 648.5], [681, 662.5], [614, 783.5], [360.5, 526.5], [351.5, 532.5],
      ],
      stops: [
        { at: 1, kind: 'turn' }, { at: 2, kind: 'turn' }, { at: 4, kind: 'cross' }, { at: 5, kind: 'turn' },
        { at: 6, kind: 'turn' }, { at: 7, kind: 'cross' }, { at: 9, kind: 'turn' }, { at: 11, kind: 'arrive' },
      ],
    },
    {
      points: [
        [813.5, 357], [809.5, 369.5], [994.5, 409], [974.5, 515], [972.8, 522.8], [936.5, 695], [935, 706],
        [927, 746], [904, 850], [857, 840], [614, 783.5], [360.5, 526.5], [351.5, 532.5],
      ],
      stops: [
        { at: 1, kind: 'turn' }, { at: 2, kind: 'turn' }, { at: 4, kind: 'cross' }, { at: 6, kind: 'cross' },
        { at: 8, kind: 'turn' }, { at: 12, kind: 'arrive' },
      ],
    },
  ],
};

export interface RouteMap {
  image: string;
  width: number;
  height: number;
  places: { name: string; icon: string; x: number; y: number }[];
  routes: RouteGeometry[];
}

export interface RouteGeometry {
  points: [number, number][];
  stops: RouteStop[];
}

// `at` indexes into points: the corner for a turn, the start of the bridge for a crossing, the place on arrival.
export interface RouteStop {
  at: number;
  kind: 'turn' | 'cross' | 'arrive';
}
