const GRADE_POINTS = {
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'D': 1.0,
  'F': 0.0
};

let courses = [
  { id: 1, name: 'Object-Oriented Programming', credits: 4, grade: 'A-' },
  { id: 2, name: 'Digital Logic Design', credits: 3, grade: 'B+' },
  { id: 3, name: 'Discrete Structures', credits: 3, grade: 'A' },
  { id: 4, name: 'Linear Algebra', credits: 3, grade: 'B' }
];

const coursesBody = document.getElementById('coursesBody');
const prevCgpaEl = document.getElementById('prevCgpa');
const prevCreditsEl = document.getElementById('prevCredits');
const targetCgpaEl = document.getElementById('targetCgpa');
const futureCreditsEl = document.getElementById('futureCredits');
const targetResultBox = document.getElementById('targetResultBox');

function renderCourses() {
  coursesBody.innerHTML = '';

  courses.forEach(course => {
    const qp = (Number(course.credits) || 0) * (GRADE_POINTS[course.grade] ?? 0);
    const tr = document.createElement('tr');

    const gradeOptions = Object.keys(GRADE_POINTS)
      .map(g => `<option value="${g}" ${course.grade === g ? 'selected' : ''}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`)
      .join('');

    tr.innerHTML = `
      <td><input type="text" class="course-name-input" value="${course.name}" placeholder="Course title" data-id="${course.id}" data-field="name" /></td>
      <td><input type="number" class="credit-input" min="0.5" max="10" step="0.5" value="${course.credits}" data-id="${course.id}" data-field="credits" /></td>
      <td><select data-id="${course.id}" data-field="grade">${gradeOptions}</select></td>
      <td class="qp-cell">${qp.toFixed(2)}</td>
      <td><button class="delete-btn" data-del="${course.id}" title="Remove"><i class="fa-solid fa-trash"></i></button></td>
    `;
    coursesBody.appendChild(tr);
  });

  coursesBody.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('input', e => {
      const id = Number(e.target.dataset.id);
      const field = e.target.dataset.field;
      const item = courses.find(c => c.id === id);
      if (!item) return;

      if (field === 'name') item.name = e.target.value;
      if (field === 'credits') item.credits = Math.max(0, Number(e.target.value) || 0);
      if (field === 'grade') item.grade = e.target.value;

      updateAll();
    });
  });

  coursesBody.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.del);
      courses = courses.filter(c => c.id !== id);
      updateAll();
    });
  });
}

function updateAll() {
  // Update quality points text without rebuilding focused input
  const rows = coursesBody.querySelectorAll('tr');
  rows.forEach((tr, idx) => {
    const c = courses[idx];
    if (c) {
      const qp = (Number(c.credits) || 0) * (GRADE_POINTS[c.grade] ?? 0);
      tr.querySelector('.qp-cell').textContent = qp.toFixed(2);
    }
  });

  let semCredits = 0;
  let semPoints = 0;
  courses.forEach(c => {
    const cr = Number(c.credits) || 0;
    const gp = GRADE_POINTS[c.grade] ?? 0;
    semCredits += cr;
    semPoints += cr * gp;
  });

  const sgpa = semCredits > 0 ? semPoints / semCredits : 0;

  const prevCgpa = Math.min(4, Math.max(0, Number(prevCgpaEl.value) || 0));
  const prevCredits = Math.max(0, Number(prevCreditsEl.value) || 0);
  const prevPoints = prevCgpa * prevCredits;

  const totalCredits = prevCredits + semCredits;
  const currentCgpa = totalCredits > 0 ? (prevPoints + semPoints) / totalCredits : 0;

  document.getElementById('kpiCgpa').textContent = currentCgpa.toFixed(2);
  document.getElementById('kpiTotalCredits').textContent = `${totalCredits} Total Credits`;
  document.getElementById('kpiSgpa').textContent = sgpa.toFixed(2);
  document.getElementById('kpiSemCredits').textContent = `${semCredits} Semester Credits`;
  document.getElementById('kpiProjected').textContent = currentCgpa.toFixed(2);
  document.getElementById('kpiStatusBadge').textContent =
    currentCgpa >= 3.5 ? 'Dean / Distinction Pace' :
    currentCgpa >= 3.0 ? 'Solid Standing' :
    currentCgpa >= 2.0 ? 'Passing Standing' : 'Needs Improvement';

  // Target Simulator
  const targetCgpa = Math.min(4, Math.max(0, Number(targetCgpaEl.value) || 0));
  const futureCredits = Math.max(0.5, Number(futureCreditsEl.value) || 1);
  const totalFutureCredits = totalCredits + futureCredits;
  const requiredTotalPoints = targetCgpa * totalFutureCredits;
  const currentTotalPoints = currentCgpa * totalCredits;
  const neededFuturePoints = requiredTotalPoints - currentTotalPoints;
  const requiredGpa = neededFuturePoints / futureCredits;

  targetResultBox.className = 'target-box';

  if (requiredGpa <= 0) {
    targetResultBox.classList.add('achievable');
    targetResultBox.innerHTML = `<strong>Already Achieved!</strong> Even with a 0.00 GPA in the next ${futureCredits} credits, your CGPA stays at or above ${targetCgpa.toFixed(2)}.`;
  } else if (requiredGpa <= 3.7) {
    targetResultBox.classList.add('achievable');
    targetResultBox.innerHTML = `<strong>Required GPA: ${requiredGpa.toFixed(2)}</strong> across your next <strong>${futureCredits}</strong> credits to reach <strong>${targetCgpa.toFixed(2)}</strong> CGPA.`;
  } else if (requiredGpa <= 4.0) {
    targetResultBox.classList.add('stretch');
    targetResultBox.innerHTML = `<strong>High Stretch (${requiredGpa.toFixed(2)} GPA needed)</strong> across ${futureCredits} credits. Almost every course needs an A/A-.`;
  } else {
    targetResultBox.classList.add('impossible');
    const maxPossible = (currentTotalPoints + 4.0 * futureCredits) / totalFutureCredits;
    targetResultBox.innerHTML = `<strong>Not Possible in ${futureCredits} Credits</strong> (needs ${requiredGpa.toFixed(2)} GPA, max is 4.00). Max achievable CGPA is <strong>${maxPossible.toFixed(2)}</strong>.`;
  }
}

document.getElementById('addCourseBtn').addEventListener('click', () => {
  courses.push({
    id: Date.now(),
    name: `Course ${courses.length + 1}`,
    credits: 3,
    grade: 'B+'
  });
  renderCourses();
  updateAll();
});

document.getElementById('loadSampleBtn').addEventListener('click', () => {
  prevCgpaEl.value = '3.25';
  prevCreditsEl.value = '30';
  targetCgpaEl.value = '3.50';
  futureCreditsEl.value = '15';
  courses = [
    { id: 101, name: 'Data Structures', credits: 4, grade: 'A-' },
    { id: 102, name: 'Computer Organization', credits: 3, grade: 'A' },
    { id: 103, name: 'Probability & Statistics', credits: 3, grade: 'B+' },
    { id: 104, name: 'Software Engineering', credits: 3, grade: 'A-' }
  ];
  renderCourses();
  updateAll();
});

document.getElementById('printBtn').addEventListener('click', () => window.print());

[prevCgpaEl, prevCreditsEl, targetCgpaEl, futureCreditsEl].forEach(input => {
  input.addEventListener('input', updateAll);
});

renderCourses();
updateAll();