import type { Page } from "@playwright/test";

/** A question with its answer, as the test reads it from the question bank. The browser never gets the answer. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Question = { id: string; element: string; setup: any; check: string; right: any; prompt: string; accept?: string };
/** How pieces are moved: dragged, tapped and tapped again, or with the keyboard. */
export type Way = "drag" | "tap" | "keys";

const quote = (id: string) => `"${id.replaceAll('"', '\\"')}"`;
const value = (text: string | number) => {
  const [n, d = 1] = String(text).split("/").map(Number);
  return n / d;
};

/** Builds the right answer on the board by touching the page the way a kid does. */
export async function solve(page: Page, q: Question, way: Way = "tap") {
  const right = q.check === "one of" ? q.right[0] : q.right;
  const { setup } = q;
  const piece = (id: string) => page.locator(`[data-piece=${quote(id)}]`).first();
  const place = (id: string) => page.locator(`[data-drop=${quote(id)}]`).first();
  const button = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" }).first();

  async function move(from: string, to: string) {
    if (way === "drag") {
      await piece(from).scrollIntoViewIfNeeded();
      const [a, b] = [(await piece(from).boundingBox())!, (await place(to).boundingBox())!];
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 + 4, { steps: 2 });
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
      await page.mouse.up();
      return;
    }
    if (way === "keys") {
      await piece(from).focus();
      await page.keyboard.press("Enter");
      const target = place(to);
      const isButton = await target.evaluate((element) => element.tagName === "BUTTON");
      await (isButton ? target : target.locator("button").last()).focus();
      await page.keyboard.press("Enter");
      return;
    }
    await piece(from).click();
    const target = place(to);
    // The middle of a filled bin can be a card, so tap its name.
    const name = target.locator(".px-bin-name");
    if (await name.count()) await name.click();
    else await target.click();
  }
  async function press(name: string | RegExp, times: number) {
    for (let count = 0; count < times; count++) await button(name).click();
  }
  /** A right answer that falls between two stops can't be reached, so it fails here. */
  const whole = (by: number) => {
    if (Math.abs(by - Math.round(by)) > 1e-6) throw new Error(`${q.id}: the board has no stop at ${JSON.stringify(right)}`);
    return Math.abs(Math.round(by));
  };
  /** − or + as many times as it takes. */
  const step = (label: string, by: number) => press(`${label}: ${by < 0 ? "less" : "more"}`, whole(by));
  async function slide(name: string, by: number) {
    await page.getByRole("slider", { name, exact: true }).focus();
    const key = by < 0 ? "ArrowLeft" : "ArrowRight";
    for (let count = 0; count < whole(by); count++) await page.keyboard.press(key);
  }
  const marks = (to: string | number, from: string | number, size: string | number) => (value(to) - value(from)) / value(size);

  switch (q.element) {
    case "match_pairs":
      for (const [left, mate] of Object.entries(right)) await move(`L:${left}`, `R:${mate}`);
      return;
    case "card_drop":
    case "number_sentence":
    case "table_fill":
    case "bar_model":
    case "pattern_row":
      for (const [index, card] of (right as string[]).entries()) await move(card, `@${index}`);
      return;
    case "sort_bins":
      for (const [card, bin] of Object.entries(right)) await move(card, `bin:${bin}`);
      return;
    case "put_in_order":
      for (const [index, card] of (right as string[]).entries()) {
        const now = await page.locator("[data-stop], .px-stop").evaluateAll((stops) => stops.map((stop) => (stop as HTMLElement).dataset.drop));
        if (now[index] !== card) await move(card, now[index]!);
      }
      return;
    case "place_it":
      return move("thing", right);
    case "tap_all":
      for (const id of right as string[]) await page.locator(".px-tap").nth(setup.cards.findIndex((card: { id: string }) => card.id === id)).click();
      return;
    case "tap_digit":
      for (const id of right as string[]) await page.getByRole("button", { name: new RegExp(`, place ${Number(id.slice(1)) + 1} in `) }).click();
      return;
    case "hundred_chart":
      for (const number of right as number[]) await page.locator(`[data-number="${number}"]`).click();
      return;
    case "number_tiles": {
      for (const [index, text] of (right as string[]).entries()) {
        const box = page.locator(".px-box").nth(index);
        await box.locator(".px-digits-in button").first().click();
        const written = q.accept === "decimal" ? String(Number(value(text).toFixed(4))) : text;
        const tile = (id: string) => page.locator(`.px-tiles [data-piece=${quote(id)}]`);
        const digits = async (part: string) => {
          for (const sign of part) await (sign === "." ? tile(".") : tile(sign)).click();
        };
        if (written.startsWith("-")) await tile("minus").click();
        const plain = written.replace("-", "");
        if (way === "keys") {
          await page.keyboard.type(plain);
          continue;
        }
        if (plain.includes("/")) {
          await tile("fraction").click();
          await digits(plain.split("/")[0]);
          await box.locator(".px-digits-in button").last().click();
          await digits(plain.split("/")[1]);
        } else await digits(plain);
      }
      return;
    }
    case "move_things": {
      const by = Number(right[0]) - setup.start;
      for (let count = 0; count < Math.abs(by); count++) {
        const side = page.locator(by > 0 ? '[data-drop="out"]' : '[data-drop="in"]');
        const next = side.locator("[data-piece]").first();
        if (way === "drag") await move((await next.getAttribute("data-piece"))!, by > 0 ? "in" : "out");
        else await next.click();
      }
      return;
    }
    case "one_each":
      for (const index of (right as number[]).keys()) await page.locator(".px-animal-face").nth(index).click();
      return;
    case "ten_frame": {
      const by = Number(right[0]) - setup.start;
      for (let count = 0; count < Math.abs(by); count++)
        await page.locator(`.px-frame button[aria-pressed="${by < 0}"]`)[by > 0 ? "first" : "last"]().click();
      return;
    }
    case "base_ten": {
      const want = Number(right[0]);
      const big = setup.pieces.includes("hundreds");
      const split = (number: number) => ({ hundred: big ? Math.floor(number / 100) : 0, ten: Math.floor((big ? number % 100 : number) / 10), one: number % 10 });
      const [from, to] = [split(setup.start), split(want)];
      for (const kind of ["hundred", "ten", "one"] as const) {
        const by = to[kind] - from[kind];
        for (let count = 0; count < Math.abs(by); count++)
          await (by > 0 ? button(`Add a ${kind}`) : page.getByRole("button", { name: `${kind} on the mat. Tap to take it off` }).first()).click();
      }
      return;
    }
    case "split": {
      const [first, second] = right as number[];
      const pile = page.locator('[data-drop="tray"] [data-piece]');
      for (let count = 0; count < first + second; count++) {
        const id = (await pile.first().getAttribute("data-piece"))!;
        await piece(id).click();
        if (count >= first) await piece(id).click();
      }
      return;
    }
    case "share":
      for (let index = 0; index < right.each.length; index++) {
        if (setup.canAdd) await button(`+ ${setup.holder}`).click();
        for (let count = 0; count < right.each[index]; count++)
          await page.getByRole("button", { name: new RegExp(`^Put one in ${setup.holder} ${index + 1}\\.`) }).click({ position: { x: 14, y: 40 } });
      }
      return;
    case "array":
      await step("Rows", right[0] - 1);
      await step("In each row", right[1] - 1);
      // One row of one is where it starts: go out and back.
      return right[0] === 1 && right[1] === 1 ? (await step("Rows", 1), step("Rows", -1)) : undefined;
    case "cube_box":
      for (const [index, side] of ["long", "wide", "tall"].entries()) await step(side, right[index] - 1);
      return;
    case "sticks":
      await press("Add a stick", right.sides);
      if (setup.balls) await press("Add a ball", right.corners);
      if (right.closed) await button("Join the ends").click();
      return;
    case "number_line": {
      const by = marks(right[0], setup.start, setup.step);
      return way === "keys" ? slide(setup.upright ? "The thermometer" : setup.hop ? "The frog" : "The dot", by) : step(setup.hop ? "Hop" : "Move", by);
    }
    case "cards_on_line":
      for (const [card, at] of Object.entries(right)) await move(card, `mark:${Math.round(marks(at as string, setup.from, setup.step))}`);
      return;
    case "clock": {
      const [hours, minutes] = right.split(":").map(Number);
      const [startHours, startMinutes] = setup.start.split(":").map(Number);
      await step("Hours", ((hours - startHours + 12) % 12) || 0);
      await step("Minutes", (minutes - startMinutes) / setup.minuteStep);
      return;
    }
    case "ruler":
      return way === "keys" ? slide(setup.unit === "cubes" ? "The cube train" : "The end of the ribbon", marks(right[0], 0, setup.step)) : step(setup.unit === "cubes" ? "Cubes" : "Length", marks(right[0], 0, setup.step));
    case "angle":
      return way === "keys" ? slide("The arm that opens", (Number(right[0]) - setup.start) / setup.step) : step("Arms", (Number(right[0]) - setup.start) / setup.step);
    case "fold_line":
      return step("Turn the line", (right - setup.start) / setup.step);
    case "coins": {
      let left = Number(right[0]);
      for (const coin of [...setup.coins].sort((a, b) => b.cents - a.cents)) {
        await press(`Add a ${coin.name}`, Math.floor(left / coin.cents));
        left %= coin.cents;
      }
      return;
    }
    case "fraction_bar": {
      const fraction = q.check === "number" ? value(right[0]) : null;
      const cuts: number = fraction === null ? right.cuts : setup.cuts.find((count: number) => Math.abs(fraction * count - Math.round(fraction * count)) < 1e-9);
      const colored = fraction === null ? right.colored : Math.round(fraction * cuts);
      if (cuts > 1) await button(`${cuts} equal parts`).click();
      for (let index = 0; index < colored; index++) await page.locator(".px-part").nth(index).click();
      return;
    }
    case "balance": {
      let left = value(right[0]);
      const order = [...(setup.weights as string[]).entries()].sort((a, b) => Number(b[1]) - Number(a[1]));
      // The biggest weights first, backing up when they don't come out even.
      const pick = (from: number, need: number): number[] | null => {
        if (need === 0) return [];
        for (let index = from; index < order.length; index++) {
          const rest = Number(order[index][1]) <= need ? pick(index + 1, need - Number(order[index][1])) : null;
          if (rest) return [order[index][0], ...rest];
        }
        return null;
      };
      for (const index of pick(0, left)!) {
        if (way === "drag") await move(String(index), "pan");
        else await piece(String(index)).click();
        left -= Number(setup.weights[index]);
      }
      return;
    }
    case "fill_to": {
      const by = marks(right[0], setup.start, setup.step);
      if (setup.look !== "hundred square") return step("Level", by);
      await step("Rows of 10", Math.trunc(by / 10));
      return step("Boxes", by % 10);
    }
    case "double_line": {
      // A question about a spot halfway between two marks has a stop there.
      const by = marks(right[0], 0, setup.bottom.step) * (marks(setup.ask, 0, setup.top.step) % 1 ? 2 : 1);
      return way === "keys" ? slide("The marker", by) : step("Marker", by);
    }
    case "bar_graph":
      for (const [name, high] of Object.entries(right)) await step(name, ((high as number) - setup.start[name]) / setup.step);
      return;
    case "dot_plot":
      for (const [key, count] of Object.entries(right)) {
        const add = page.getByRole("button", { name: new RegExp(`^Add a dot over ${key.replace(".", "\\.")}\\. `) });
        for (let dot = 0; dot < (count as number); dot++) await add.click({ position: { x: 6, y: 20 } });
      }
      return;
    case "grid_points": {
      const grid = page.getByRole("application");
      await grid.focus();
      let at = [Math.max(0, setup.from), Math.max(0, setup.from)];
      for (const [x, y] of right as [number, number][]) {
        for (const [by, more, less] of [[x - at[0], "ArrowRight", "ArrowLeft"], [y - at[1], "ArrowUp", "ArrowDown"]] as const)
          for (let count = 0; count < Math.abs(by); count++) await page.keyboard.press(by > 0 ? more : less);
        await page.keyboard.press("Enter");
        at = [x, y];
      }
      return;
    }
    case "inequality_line":
      await step("Dot", right.at - setup.start.at);
      if (right.dot !== setup.start.dot) await button(/the dot$/).click();
      if (right.side !== setup.start.side) await button(`Goes ${right.side}`).click();
      return;
    case "chance":
      if (setup.look === "bag") {
        for (const [color, count] of Object.entries(right)) await press(`Add a ${color} marble`, count as number);
        return;
      }
      {
        let index = 0;
        for (const [color, count] of Object.entries(right)) {
          if (!count) continue;
          await button(color).click();
          for (let part = 0; part < (count as number); part++) await page.locator(".px-part").nth(index++).click();
        }
      }
      return;
    default:
      throw new Error(`No way to solve ${q.element}`);
  }
}
