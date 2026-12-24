import React, { useLayoutEffect, useRef } from 'react';

const STIFFNESS = 210; // How hard a letter is pulled back to its place.
const DAMPING = 11; // How quickly it stops wobbling.
const BRUSH = 0.55; // How much of the cursor's speed a letter picks up.
const HOP = 620;
const DROP_GAP_MS = 55;
const SPLASH_MS = 1250; // The splash screen covers the page this long on a fresh load.
const MAX_SPEED = 2600;

type Letter = {
  element: HTMLElement;
  x: number;
  y: number;
  angle: number;
  speedX: number;
  speedY: number;
  spin: number;
  wakeAt: number;
};

const limit = (value: number, most: number) => Math.min(most, Math.max(-most, value));

/**
 * The club's name in letters that act like real objects. They drop in when the page loads, wobble when
 * the cursor brushes past, and can be picked up and thrown. Each one is on a spring, so it always comes back.
 */
function HeroTitle({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  // Before the first paint, so the letters are never seen in place and then dropped.
  useLayoutEffect(() => {
    const title = ref.current;
    if (!title) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const start = performance.now() + (document.querySelector('.splash-screen') ? SPLASH_MS : 0);
    const above = -(title.offsetTop + title.offsetHeight + 40);
    const letters: Letter[] = Array.from(
      title.querySelectorAll<HTMLElement>('.home-hero-letter'),
      (element, index) => ({
        element,
        x: 0,
        y: above,
        angle: (index % 2 ? 1 : -1) * (8 + ((index * 7) % 14)),
        speedX: 0,
        speedY: 0,
        spin: 0,
        wakeAt: start + index * DROP_GAP_MS,
      }),
    );

    let frame = 0;
    let last = 0;
    let held: { letter: Letter; fromX: number; fromY: number } | null = null;
    let cursor = { x: 0, y: 0, time: 0 };

    const place = ({ element, x, y, angle }: Letter) => {
      element.style.transform = x || y || angle
        ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(2)}deg)`
        : '';
    };

    /** Moves a letter forward a little. Returns whether it still has somewhere to go. */
    const step = (letter: Letter, seconds: number, now: number) => {
      if (now < letter.wakeAt) return true;
      if (held?.letter === letter) {
        letter.x = cursor.x - held.fromX;
        letter.y = cursor.y - held.fromY;
        letter.angle += (limit(letter.speedX * 0.02, 25) - letter.angle) * Math.min(1, seconds * 10);
        letter.speedX *= 0.9;
        letter.speedY *= 0.9;
        return true;
      }

      letter.speedX += (-STIFFNESS * letter.x - DAMPING * letter.speedX) * seconds;
      letter.speedY += (-STIFFNESS * letter.y - DAMPING * letter.speedY) * seconds;
      letter.spin += (-STIFFNESS * letter.angle - DAMPING * letter.spin) * seconds;
      letter.x += letter.speedX * seconds;
      letter.y += letter.speedY * seconds;
      letter.angle += letter.spin * seconds;

      const isMoving = Math.abs(letter.x) + Math.abs(letter.y) + Math.abs(letter.angle) > 0.1
        || Math.abs(letter.speedX) + Math.abs(letter.speedY) + Math.abs(letter.spin) > 2;
      if (!isMoving) {
        letter.x = 0;
        letter.y = 0;
        letter.angle = 0;
        letter.speedX = 0;
        letter.speedY = 0;
        letter.spin = 0;
      }
      return isMoving;
    };

    const loop = (now: number) => {
      // Small fixed steps keep the springs steady when a frame takes long.
      const steps = Math.max(1, Math.ceil(Math.min(now - last, 48) / 8));
      const seconds = Math.min(now - last, 48) / steps / 1000;
      last = now;
      let isMoving = false;
      letters.forEach((letter) => {
        let moved = false;
        for (let i = 0; i < steps; i += 1) moved = step(letter, seconds, now);
        place(letter);
        isMoving = isMoving || moved;
      });
      frame = isMoving ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    /** The middle of a letter's usual spot, whatever it is doing now. */
    const home = ({ element, x, y }: Letter) => {
      const box = element.getBoundingClientRect();
      return { x: box.left + box.width / 2 - x, y: box.top + box.height / 2 - y };
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const now = performance.now();
      const seconds = (now - cursor.time) / 1000;
      const isFresh = seconds > 0 && seconds < 0.1;
      const speedX = isFresh ? limit((event.clientX - cursor.x) / seconds, MAX_SPEED) : 0;
      const speedY = isFresh ? limit((event.clientY - cursor.y) / seconds, MAX_SPEED) : 0;
      cursor = { x: event.clientX, y: event.clientY, time: now };

      if (held) {
        held.letter.speedX = speedX;
        held.letter.speedY = speedY;
        wake();
        return;
      }
      if (!speedX && !speedY) return;

      const reach = title.offsetHeight * 0.6;
      letters.forEach((letter) => {
        if (now < letter.wakeAt) return;
        const middle = home(letter);
        const offset = middle.x - event.clientX;
        const closeness = 1 - Math.hypot(offset, middle.y - event.clientY) / reach;
        if (closeness <= 0) return;
        const push = closeness * BRUSH * Math.min(1, seconds * 60);
        letter.speedX = limit(letter.speedX + speedX * push * 0.5, 900);
        letter.speedY = limit(letter.speedY + speedY * push * 0.5, 900);
        letter.spin = limit(letter.spin + speedX * push * 0.12, 260);
      });
      wake();
    };

    const onPress = (event: PointerEvent) => {
      const index = letters.findIndex(({ element }) => element === event.target);
      if (index < 0 || event.button) return;

      if (event.pointerType !== 'touch') {
        event.preventDefault();
        const letter = letters[index];
        cursor = { x: event.clientX, y: event.clientY, time: performance.now() };
        held = { letter, fromX: event.clientX - letter.x, fromY: event.clientY - letter.y };
        letter.element.classList.add('is-held');
        title.classList.add('is-holding');
        wake();
        return;
      }

      // A finger scrolls the page, so a tap makes the letters hop instead, spreading out from it.
      const now = performance.now();
      letters.forEach((letter, i) => {
        if (now < letter.wakeAt) return;
        const away = Math.abs(i - index);
        letter.speedY -= HOP / (1 + away * 0.45);
        letter.spin += Math.sign(i - index) * (120 / (1 + away));
      });
      wake();
    };

    const onRelease = () => {
      if (!held) return;
      // A hand that stopped before letting go drops the letter, a moving one throws it.
      if (performance.now() - cursor.time > 80) {
        held.letter.speedX = 0;
        held.letter.speedY = 0;
      }
      held.letter.spin = limit(held.letter.speedX * 0.25, 500);
      held.letter.element.classList.remove('is-held');
      title.classList.remove('is-holding');
      held = null;
      wake();
    };

    letters.forEach(place);
    wake();
    title.addEventListener('pointerdown', onPress);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    return () => {
      cancelAnimationFrame(frame);
      title.removeEventListener('pointerdown', onPress);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
    };
  }, [text]);

  return (
    <h1 ref={ref} aria-label={text}>
      {text.split(' ').map((word) => (
        <React.Fragment key={word}>
          <span className='home-hero-word' aria-hidden='true'>
            {Array.from(word, (letter, index) => (
              <span key={`${letter}-${index}`} className='home-hero-letter'>{letter}</span>
            ))}
          </span>
          {' '}
        </React.Fragment>
      ))}
    </h1>
  );
}

export default HeroTitle;
