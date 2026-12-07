(function (root, factory) {
  const gradeTools = factory();
  if (typeof module === 'object' && module.exports) module.exports = gradeTools;
  else root.GradeTools = gradeTools;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  function gradeFor(average) {
    return average >= 90 ? 'A' : average >= 80 ? 'B' :
      average >= 70 ? 'C' : average >= 60 ? 'D' : 'F';
  }
  function calculateGrades(students) {
    if (!Array.isArray(students) || students.length !== 5) {
      throw new Error('Enter exactly five students.');
    }
    return students.map((student, i) => {
      const {name, scores} = student || {};
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 60 ||
          !Array.isArray(scores) || scores.length !== 3 ||
          scores.some(score => typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100)) {
        throw new Error('Student ' + (i + 1) + ': enter a name and three scores between 0 and 100.');
      }
      const average = scores.reduce((total, score) => total + score, 0) / scores.length;
      return {name: name.trim(), scores: [...scores], average: Number(average.toFixed(2)), grade: gradeFor(average)};
    });
  }
  return {gradeFor, calculateGrades};
});
