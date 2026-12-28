import { prisma } from "./db";

// Each question: [text, correct answer, wrong, wrong]
const quizzes: Record<string, string[][]> = {
  "Maths Sprint": [
    ["What is 7 × 8?", "56", "54", "64"],
    ["What is 15% of 200?", "30", "15", "35"],
    ["Which number is prime?", "29", "27", "33"],
  ],
  "Computer Basics": [
    ["What does CPU stand for?", "Central Processing Unit", "Computer Power Unit", "Core Program Utility"],
    ["How many bits are in a byte?", "8", "4", "16"],
    ["Which is a database?", "PostgreSQL", "React", "Vite"],
  ],
};

for (const [name, description] of [["First Quiz", "Finished a quiz"], ["Perfect Score", "Got every answer right"]]) {
  await prisma.badge.upsert({ where: { name }, update: {}, create: { name, description } });
}
for (const [title, questions] of Object.entries(quizzes)) {
  if (await prisma.game.findFirst({ where: { title } })) continue;
  await prisma.game.create({
    data: {
      title,
      published: true,
      questions: {
        create: questions.map(([text, ...options], position) => ({
          text,
          position,
          options: { create: options.map((o, i) => ({ text: o, isCorrect: i === 0 })) },
        })),
      },
    },
  });
}
console.log("Seeded");
await prisma.$disconnect();
