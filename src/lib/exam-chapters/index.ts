import { terms, nth } from "./terms";
import { sums, sum } from "./sums";
import { median, medianTasks } from "./median";
import { frequency, frequencies } from "./frequency";
import { model, models } from "./models";
import { bound, bounds } from "./bounds";

export const chapterTopics = {
  "unt-profile": [nth.topic, sum.topic],
  "unt-literacy": [median.topic, frequency.topic],
  "sat-math": [model.topic, bound.topic],
};

export const chapterNotes = Object.fromEntries(
  [nth, sum, median, frequency, model, bound].map(({ topic, notes }) => [topic.id, notes]),
);

export const chapterFamilies = {
  [nth.topic.id]: terms,
  [sum.topic.id]: sums,
  [median.topic.id]: medianTasks,
  [frequency.topic.id]: frequencies,
  [model.topic.id]: models,
  [bound.topic.id]: bounds,
};
