import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { comboboxPath as url } from "../src/content/site";

const correct = [
  "In the text field",
  "The list closes and focus moves on, without picking the option",
  "So aria-controls always points to an element that exists",
  "One violation: the missing label",
  "A native select",
];

test("all correct answers give a full score, announced in a status region", async ({
  page,
}) => {
  await page.goto(url);
  const quiz = page.locator("#quiz");
  for (const answer of correct) await quiz.getByLabel(answer).check();
  await quiz.getByRole("button", { name: "Check answers" }).click();
  await expect(quiz.getByRole("status")).toContainText("You got 5 of 5");
  await expect(quiz.getByText("Correct.")).toHaveCount(5);
  // The feedback is the next tab stop after the answers of its question.
  await quiz.getByLabel("In the text field").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toContainText(
    "Correct. Focus stays in the text field",
  );
});

test("wrong and missing answers are named in text, and feedback clears on change", async ({
  page,
}) => {
  await page.goto(url);
  const quiz = page.locator("#quiz");
  await quiz.getByLabel("On the toggle button").check();
  await quiz.getByRole("button", { name: "Check answers" }).click();
  await expect(quiz.getByRole("status")).toContainText("You got 0 of 5");
  await expect(quiz.getByText("Not quite.")).toHaveCount(1);
  await expect(quiz.getByText("Not answered.")).toHaveCount(4);

  const results = await new AxeBuilder({ page }).include("#quiz").analyze();
  expect(results.violations).toEqual([]);

  await quiz.getByLabel("In the text field").check();
  await expect(quiz.getByText("Not quite.")).toHaveCount(0);
  await expect(quiz.getByRole("status")).toBeEmpty();
});

test("the quiz works with the keyboard alone", async ({ page }) => {
  await page.goto(url);
  const quiz = page.locator("#quiz");
  await quiz.getByLabel("On each option in turn").focus();
  await page.keyboard.press("ArrowDown");
  await expect(quiz.getByLabel("In the text field")).toBeChecked();
  await quiz.getByRole("button", { name: "Check answers" }).focus();
  await page.keyboard.press("Enter");
  await expect(quiz.getByRole("status")).toContainText("You got 1 of 5");
});
