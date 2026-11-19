// 1. DOM Element Selectors
const progress = document.getElementById('progress');
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const circles = document.querySelectorAll('.circle');

// 2. State Machine: 1-based index representing the current active step
let currentActive = 1;

// 3. Next Button Handler (Forward State Transition)
next.addEventListener('click', () => {
    currentActive++;

    // Clamp boundary: Cannot exceed total number of circles
    if (currentActive > circles.length) {
        currentActive = circles.length;
    }

    update();
});

// 4. Prev Button Handler (Backward State Transition)
prev.addEventListener('click', () => {
    currentActive--;

    // Clamp boundary: Cannot drop below step 1
    if (currentActive < 1) {
        currentActive = 1;
    }

    update();
});

// 5. Reactive DOM Reconciliation Function
function update() {
    // Step A: Update circles active classes based on currentActive index
    circles.forEach((circle, idx) => {
        if (idx < currentActive) {
            circle.classList.add('active');
        } else {
            circle.classList.remove('active');
        }
    });

    // Step B: Calculate progress line width percentage:
    // (activeCount - 1) / (totalCount - 1) * 100%
    const actives = document.querySelectorAll('.active');
    progress.style.width = ((actives.length - 1) / (circles.length - 1)) * 100 + '%';

    // Step C: Manage button disabled boundaries
    if (currentActive === 1) {
        prev.disabled = true;
    } else if (currentActive === circles.length) {
        next.disabled = true;
    } else {
        prev.disabled = false;
        next.disabled = false;
    }
}
