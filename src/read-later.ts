import type { Article, ArticleSlug, ReadLaterItem } from "./article";
import { onReadLaterChanged, readReadLater, writeReadLater } from "./storage";

export type ItemsRenderer = (items: readonly ReadLaterItem[]) => void;

let pending: Promise<void> = Promise.resolve();

function enqueue(work: () => Promise<void>): Promise<void> {
  const run = pending.then(work, work);
  pending = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function addItem(article: Article): Promise<void> {
  await enqueue(async () => {
    const items = await readReadLater();
    await writeReadLater([
      { ...article, addedAt: Date.now() },
      ...items.filter((item) => item.slug !== article.slug),
    ]);
  });
}

export async function removeItem(slug: ArticleSlug): Promise<void> {
  await enqueue(async () => {
    const items = await readReadLater();
    await writeReadLater(items.filter((item) => item.slug !== slug));
  });
}

/** Calls `render` with the saved items now, then again after every change. */
export function watchItems(render: ItemsRenderer): void {
  let generation = 0;
  onReadLaterChanged((items) => {
    generation += 1;
    render(items);
  });
  const started = generation;
  void readReadLater()
    .then((items) => {
      // A change that landed while the first read was in flight is newer than that read.
      if (generation === started) render(items);
    })
    .catch(() => {
      if (generation === started) render([]);
    });
}
