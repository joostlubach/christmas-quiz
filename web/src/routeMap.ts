// Traced from web/public/images/route-map.svg; one route per variant of the directions question.
export const ROUTE_MAP: RouteMap = {
  image: '/images/route-map.jpg',
  width: 1200,
  height: 1053,
  places: [
    { name: 'Taboo', x: 813.3, y: 357.2 },
    { name: 'Church', x: 351.4, y: 532.7 },
  ],
  routes: [
    {
      points: [
        [813.5, 357], [809.5, 369.5], [745, 355], [643, 287.5], [608.5, 306.5], [577, 323.5],
        [572.5, 330.5], [572.5, 339], [762, 514], [693, 641], [614, 783.5], [360.5, 526.5], [351.5, 532.5],
      ],
      stops: [1, 3, 4, 6, 8, 9, 10, 11],
    },
    {
      points: [
        [813.5, 357], [809.5, 369.5], [994.5, 409], [974.5, 515], [936.5, 695], [693, 641],
        [681, 662.5], [614, 783.5], [360.5, 526.5], [351.5, 532.5],
      ],
      stops: [1, 2, 3, 4, 5, 6, 7, 8],
    },
  ],
};

export interface RouteMap {
  image: string;
  width: number;
  height: number;
  places: { name: string; x: number; y: number }[];
  routes: RouteGeometry[];
}

export interface RouteGeometry {
  points: [number, number][];
  // Indexes into points where the next step of the route is taken.
  stops: number[];
}
