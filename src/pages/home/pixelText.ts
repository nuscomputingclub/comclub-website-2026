// Letters for the home page's GitHub window, 7 squares tall like a week in GitHub's graph.
// Only the ones we use are here. To write something else, draw the missing letters the same way.
const LETTERS: Record<string, string[]> = {
  D: ['1111.', '1...1', '1...1', '1...1', '1...1', '1...1', '1111.'],
  E: ['11111', '1....', '1....', '1111.', '1....', '1....', '11111'],
  H: ['1...1', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
  L: ['1....', '1....', '1....', '1....', '1....', '1....', '11111'],
  O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  R: ['1111.', '1...1', '1...1', '1111.', '1.1..', '1..1.', '1...1'],
  W: ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
};

const HEIGHT = 7;

/** One line of text as rows of on and off squares, with a gap after each letter. */
function lineOfText(text: string): boolean[][] {
  return Array.from({ length: HEIGHT }, (_, row) => (
    [...text].map((letter) => LETTERS[letter][row]).join('.').split('').map((dot) => dot === '1')
  ));
}

/** Lines of text centred in a grid, with `margin` empty squares around and between them. */
export function pixelText(lines: string[], margin: number): boolean[][] {
  const drawn = lines.map(lineOfText);
  const width = Math.max(...drawn.map(([row]) => row.length)) + margin * 2;
  const blank = () => Array<boolean>(width).fill(false);

  const rows: boolean[][] = Array.from({ length: margin }, blank);
  drawn.forEach((line) => {
    line.forEach((letters) => {
      const row = blank();
      const start = Math.floor((width - letters.length) / 2);
      letters.forEach((isOn, column) => {
        row[start + column] = isOn;
      });
      rows.push(row);
    });
    rows.push(...Array.from({ length: margin }, blank));
  });
  return rows;
}
