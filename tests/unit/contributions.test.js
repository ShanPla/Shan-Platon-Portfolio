import { describe, expect, it } from "vitest";
import { parseContributions } from "../../api/contributions.js";

// Cut down from what github.com/users/<name>/contributions serves.
const cell = (id, date, level) =>
  `<td tabindex="0" data-ix="0" style="width: 10px" data-date="${date}" id="${id}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (id, text) =>
  `<tool-tip id="tooltip-${id}" for="${id}" popover="manual" class="sr-only">${text}</tool-tip>`;

const PAGE = `
  <h2 id="js-contribution-activity-description" class="f4 text-normal mb-2">
    1,234
      contributions
        in the last year
  </h2>
  ${cell("day-b", "2026-11-02", 3)}${tip("day-b", "1,010 contributions on November 2nd.")}
  ${cell("day-a", "2026-11-01", 0)}${tip("day-a", "No contributions on November 1st.")}
  ${cell("day-c", "2026-11-03", 1)}${tip("day-c", "1 contribution on November 3rd.")}
`;

describe("parseContributions", () => {
  it("reads the total, with thousands separators", () => {
    expect(parseContributions(PAGE).total).toBe(1234);
  });

  it("lists the days oldest first, with their level and count", () => {
    expect(parseContributions(PAGE).days).toEqual([
      { date: "2026-11-01", level: 0, count: 0 },
      { date: "2026-11-02", level: 3, count: 1010 },
      { date: "2026-11-03", level: 1, count: 1 },
    ]);
  });

  it("throws if the page no longer looks as expected", () => {
    expect(() => parseContributions("<html>Something else</html>")).toThrow();
    expect(() => parseContributions(cell("day-a", "2026-11-01", 0))).toThrow();
  });
});
