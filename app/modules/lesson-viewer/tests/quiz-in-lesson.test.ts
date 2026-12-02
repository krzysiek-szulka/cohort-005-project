import { beforeAll, describe, expect, it, vi } from "vitest";
import * as schema from "~/db/schema";
import { createTestDb, seedBaseData } from "~/test/setup";
import { getQuizInLesson } from "../quiz.server";

const testDb = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("~/db", () => ({
  get db() {
    return testDb.current;
  },
}));

let lessonIds: number[];
let quizId: number;

beforeAll(() => {
  const db = createTestDb();
  testDb.current = db;
  const base = seedBaseData(db);
  const module = db
    .insert(schema.modules)
    .values({ courseId: base.course.id, title: "Basics", position: 1 })
    .returning()
    .get();
  lessonIds = [1, 2].map(
    (position) =>
      db
        .insert(schema.lessons)
        .values({ moduleId: module.id, title: `Lesson ${position}`, position })
        .returning()
        .get().id
  );
  quizId = db
    .insert(schema.quizzes)
    .values({ lessonId: lessonIds[0], title: "Check", passingScore: 0.7 })
    .returning()
    .get().id;
});

describe("getQuizInLesson", () => {
  it("finds a Quiz on the Lesson it belongs to", () => {
    expect(getQuizInLesson(quizId, lessonIds[0])?.id).toBe(quizId);
  });

  it("refuses a Quiz posted to another Lesson", () => {
    expect(getQuizInLesson(quizId, lessonIds[1])).toBeUndefined();
  });

  it("refuses a Quiz that does not exist", () => {
    expect(getQuizInLesson(quizId + 1, lessonIds[0])).toBeUndefined();
  });
});
