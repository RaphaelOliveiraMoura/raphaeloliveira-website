// Conta desde o começo do técnico (mar/2016), quando ele começou a programar, e não do primeiro emprego (2019).
export function calculateYearsOfProgramming(): number {
  const start = new Date(2016, 2, 1);
  return Math.floor(
    (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25),
  );
}
