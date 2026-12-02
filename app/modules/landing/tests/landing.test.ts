import { describe, it, expect, beforeEach } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { CourseStatus, UserRole } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createLanding } from "../index.server";

let db: TestDb;
let instructorId: number;
let categoryId: number;
let baseCourseId: number;

beforeEach(() => {
  db = createTestDb();
  const base = seedBaseData(db);
  instructorId = base.instructor.id;
  categoryId = base.category.id;
  baseCourseId = base.course.id;
});

// ─── Fixtures ───
// Nothing in a module writes courses, modules or lessons yet, so rows go in
// directly. Kept in one place so a schema change touches only this block.

let slugCounter = 0;

function addInstructor(name: string) {
  return db
    .insert(schema.users)
    .values({
      name,
      email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
      role: UserRole.Instructor,
    })
    .returning()
    .get().id;
}

function addCourse(
  title: string,
  createdAt: string,
  options: { status?: CourseStatus; instructor?: number } = {}
) {
  slugCounter += 1;
  return db
    .insert(schema.courses)
    .values({
      title,
      slug: `course-${slugCounter}`,
      description: `About ${title}`,
      salesCopy: markdown(title),
      instructorId: options.instructor ?? instructorId,
      categoryId,
      status: options.status ?? CourseStatus.Published,
      createdAt,
    })
    .returning()
    .get().id;
}

function addLessons(courseId: number, perModule: number[]) {
  perModule.forEach((lessonCount, position) => {
    const moduleId = db
      .insert(schema.modules)
      .values({ courseId, title: `Module ${position}`, position })
      .returning()
      .get().id;
    for (let i = 0; i < lessonCount; i++) {
      db.insert(schema.lessons)
        .values({ moduleId, title: `Lesson ${i}`, position: i })
        .run();
    }
  });
}

function landing() {
  return createLanding(db).get();
}

// ─── Featured courses ───

describe("featured courses", () => {
  it("are the three newest published courses, newest first", () => {
    addCourse("Oldest", "2020-01-01T00:00:00.000Z");
    addCourse("Middle", "2040-02-01T00:00:00.000Z");
    addCourse("Newest", "2040-03-01T00:00:00.000Z");
    addCourse("Second", "2040-02-15T00:00:00.000Z");

    expect(landing().featuredCourses.map((c) => c.title)).toEqual([
      "Newest",
      "Second",
      "Middle",
    ]);
  });

  it("leave out drafts and archived courses", () => {
    addCourse("Draft", "2030-01-01T00:00:00.000Z", {
      status: CourseStatus.Draft,
    });
    addCourse("Archived", "2030-01-01T00:00:00.000Z", {
      status: CourseStatus.Archived,
    });

    expect(landing().featuredCourses.map((c) => c.title)).toEqual([
      "Test Course",
    ]);
  });

  it("carry the instructor's name and what the card shows", () => {
    const olive = addInstructor("Olive Other");
    const id = addCourse("Olive's", "2030-01-01T00:00:00.000Z", {
      instructor: olive,
    });

    expect(landing().featuredCourses[0]).toEqual({
      id,
      title: "Olive's",
      slug: expect.stringMatching(/^course-/),
      description: "About Olive's",
      coverImageUrl: null,
      instructorName: "Olive Other",
      lessonCount: 0,
    });
  });

  it("count the lessons across every module of their own course", () => {
    const other = addCourse("Other", "2030-01-01T00:00:00.000Z");
    addLessons(baseCourseId, [2, 3]);
    addLessons(other, [4]);

    const counts = Object.fromEntries(
      landing().featuredCourses.map((c) => [c.title, c.lessonCount])
    );
    expect(counts).toEqual({ "Test Course": 5, Other: 4 });
  });

  it("are empty when nothing is published", () => {
    db.update(schema.courses).set({ status: CourseStatus.Draft }).run();

    expect(landing().featuredCourses).toEqual([]);
  });
});

// ─── Catalogue stats ───

describe("catalogue stats", () => {
  it("count published courses, their lessons and their instructors", () => {
    const olive = addInstructor("Olive Other");
    addInstructor("Idle Instructor");
    const second = addCourse("Second", "2026-01-01T00:00:00.000Z");
    const olives = addCourse("Olive's", "2026-01-02T00:00:00.000Z", {
      instructor: olive,
    });
    addCourse("Fourth", "2026-01-03T00:00:00.000Z");
    addCourse("Fifth", "2026-01-04T00:00:00.000Z");
    addLessons(baseCourseId, [1, 1]);
    addLessons(second, [3]);
    addLessons(olives, [2]);

    expect(landing().stats).toEqual({
      courses: 5,
      lessons: 7,
      instructors: 2,
    });
  });

  it("leave out drafts, archived courses and their lessons", () => {
    const draftAuthor = addInstructor("Draft Author");
    const draft = addCourse("Draft", "2026-01-01T00:00:00.000Z", {
      status: CourseStatus.Draft,
      instructor: draftAuthor,
    });
    const archived = addCourse("Archived", "2026-01-01T00:00:00.000Z", {
      status: CourseStatus.Archived,
      instructor: draftAuthor,
    });
    addLessons(draft, [5]);
    addLessons(archived, [6]);
    addLessons(baseCourseId, [1]);

    expect(landing().stats).toEqual({
      courses: 1,
      lessons: 1,
      instructors: 1,
    });
  });

  it("are zero when nothing is published", () => {
    db.update(schema.courses).set({ status: CourseStatus.Draft }).run();

    expect(landing().stats).toEqual({ courses: 0, lessons: 0, instructors: 0 });
  });
});
