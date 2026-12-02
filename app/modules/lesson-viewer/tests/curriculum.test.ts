import { describe, expect, it } from "vitest";
import { flattenCourseLessons } from "../course.server";

describe("flattenCourseLessons", () => {
  it("lists every Lesson in Module order, each with its Module", () => {
    const flat = flattenCourseLessons({
      modules: [
        {
          id: 10,
          title: "Basics",
          lessons: [
            { id: 1, title: "Hello", moduleId: 10 },
            { id: 2, title: "Types", moduleId: 10 },
          ],
        },
        { id: 20, title: "Empty", lessons: [] },
        {
          id: 30,
          title: "Generics",
          lessons: [{ id: 3, title: "Constraints", moduleId: 30 }],
        },
      ],
    });

    expect(flat).toEqual([
      { id: 1, title: "Hello", moduleId: 10, moduleTitle: "Basics" },
      { id: 2, title: "Types", moduleId: 10, moduleTitle: "Basics" },
      { id: 3, title: "Constraints", moduleId: 30, moduleTitle: "Generics" },
    ]);
  });

  it("returns nothing for a Course with no Modules", () => {
    expect(flattenCourseLessons({ modules: [] })).toEqual([]);
  });
});
