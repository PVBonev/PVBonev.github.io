/**
 * Compact startup banner shown when the console initializes.
 * Kept under 46 chars wide so it never wraps inside the right-docked window.
 */
export const STARTUP_BANNER: readonly string[] = [
  '  ___  __   __  ___ ',
  ' | _ \\ \\ \\ / / | _ )',
  ' |  _/  \\ V /  | _ \\',
  ' |_|     \\_/   |___/',
];

const ROBOT_FACES = ['o_o', '?_?', '-_-', '^_^', '0_0'] as const;

/**
 * Renders a friendly phosphor-green ASCII robot with a speech bubble
 * whenever the user enters an unrecognized command.
 */
export function renderUnknownCommandRobot(rawCmd: string): string[] {
  const face = ROBOT_FACES[Math.floor(Math.random() * ROBOT_FACES.length)] ?? '?_?';
  const cleaned = rawCmd.trim().slice(0, 14);
  const displayCmd = rawCmd.trim().length > 14 ? `${cleaned}..` : cleaned;

  const line1 = `Beep! Unknown: "${displayCmd}"`;
  const line2 = 'I did not understand that.';
  const line3 = 'Try typing "help"!';

  const innerWidth = Math.max(line1.length, line2.length, line3.length);
  const pad = (s: string): string => s.padEnd(innerWidth, ' ');
  const border = '-'.repeat(innerWidth + 2);

  return [
    `   .---.   +${border}+`,
    `  | ${face} |  | ${pad(line1)} |`,
    `  |  ^  | <| ${pad(line2)} |`,
    `  '-----'  | ${pad(line3)} |`,
    `   _| |_   +${border}+`,
  ];
}

export interface AsciiArtPiece {
  readonly id: string;
  readonly label: string;
  readonly lines: readonly string[];
}

export const ASCII_GALLERY: readonly AsciiArtPiece[] = [
  {
    id: 'mountain',
    label: 'Mountain Trail',
    lines: [
      '               /\\',
      '              /**\\     /\\',
      '             /****\\   /**\\',
      '      /\\    /      \\ /    \\',
      '     /  \\  /        \\      \\',
      '  __/____\\/__________\\______\\__',
      '        [ hiking // mountains ]',
    ],
  },
  {
    id: 'bike',
    label: 'Weekend Ride',
    lines: [
      '            __o',
      '          _`\\<,_',
      '         (*)/ (*)',
      '  ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '      [ biking // cruising ]',
    ],
  },
  {
    id: 'gamepad',
    label: 'Controller',
    lines: [
      '      .-----------------------.',
      '     /   _                 O   \\',
      '    |  _| |_   ==  ==    O   O  |',
      '    | |_   _|              O    |',
      '     \\  |_|   .-------.        /',
      "      '------'         '------'",
      '       [ gaming // fps & indie ]',
    ],
  },
  {
    id: 'coffee',
    label: 'Late-Night Fuel',
    lines: [
      '          (  (',
      '           )  )',
      '        ........',
      '        |      |]',
      '        \\      /',
      "         `----'",
      '      [ fueled by caffeine ]',
    ],
  },
  {
    id: 'robot',
    label: 'Console Bot',
    lines: [
      '          [===]',
      '          |o_o|',
      '        --|___|--',
      '          |   |',
      '          d   b',
      '     [ pvbonev helper bot ]',
    ],
  },
];
