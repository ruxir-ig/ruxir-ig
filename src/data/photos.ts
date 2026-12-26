type Place = [x: number, y: number, width: number];
interface Photo { name: string; caption: string; alt: string; tilt: number; wide: Place; narrow: Place }

/** Positions are percentages of the table's width. Later photos sit on top. */
export const photos: Photo[] = [
  { name: 'hawa-mahal', caption: 'Looking up at Hawa Mahal, Jaipur', alt: 'Looking up at the pink sandstone windows of Hawa Mahal against a blue sky', tilt: -5, wide: [0, 0, 21], narrow: [53, 5, 46] },
  { name: 'rajasthan-sunrise', caption: 'First light in Rajasthan', alt: 'The sun rising behind a carved stone pavilion and a line of trees', tilt: 4, wide: [77.5, 0, 21], narrow: [0, 103, 46] },
  { name: 'lake', caption: 'One long cloud near Pune', alt: 'A long thin cloud over a lake and dark hills at dusk', tilt: 2, wide: [19.5, 0, 31], narrow: [0, 0, 59] },
  { name: 'sinhagad-road', caption: 'Fog on the way to Sinhagad', alt: 'A motorcycle mirror in front of a foggy green valley', tilt: 3, wide: [1.5, 36, 20], narrow: [53, 184, 46] },
  { name: 'marble', caption: 'Rajasthan’s “snow” is marble', alt: 'White mounds of marble waste around a green pool under a clear sky', tilt: 5, wide: [72.5, 36, 27], narrow: [42, 133, 57] },
  { name: 'rafting', caption: 'Into the rapids, Kali River', alt: 'Six people in blue helmets paddling a red raft toward white water', tilt: -3, wide: [48, 3, 31], narrow: [0, 52, 60] },
  { name: 'terrace', caption: 'Evening from my terrace in Pune', alt: 'Evening clouds over Pune with a palm tree on the right', tilt: -2, wide: [47, 50.5, 27], narrow: [42, 263, 57] },
  { name: 'kerala', caption: 'Heavy skies over Kerala’s backwaters', alt: 'Houseboats and palm trees under heavy gray clouds', tilt: 2, wide: [20.5, 48, 28], narrow: [0, 233, 56] },
  { name: 'sinhagad-friends', caption: 'Following friends into the fog, Sinhagad', alt: 'Three friends walking away along a path into thick fog at Sinhagad Fort', tilt: -4, wide: [17, 31, 31], narrow: [37, 94, 62] },
  { name: 'biplane', caption: 'A biplane inside a fort, Bikaner', alt: 'A biplane with a wooden propeller in a pillared hall', tilt: 1, wide: [47.5, 26.5, 27.5], narrow: [0, 181, 56] },
];
